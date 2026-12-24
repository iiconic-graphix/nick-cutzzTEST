
let user=null,appts=[],data={},view='list',bellOpen=false,loginErr='';
const app=document.getElementById('admin-app');
const jamaicaDate=(add=0)=>{const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Jamaica'}));d.setDate(d.getDate()+add);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
async function load(){const r=await Promise.all([db.from('appointments').select('*,services(name,price)').order('date').order('time'),db.from('schedule_settings').select('*').eq('id',1).single(),db.from('closures').select('*').order('date'),db.from('notifications').select('*').order('created_at',{ascending:false}).limit(50),db.from('services').select('*').order('id')]);
 appts=r[0].data||[];data={settings:r[1].data,closures:r[2].data||[],notifications:r[3].data||[],services:r[4].data||[]};render();}
function shown(){const today=jamaicaDate(0);
 if(view==='day')return appts.filter(a=>a.date===today);
 if(view==='week')return appts.filter(a=>a.date>=today&&a.date<=jamaicaDate(6));
 if(view==='month')return appts.filter(a=>a.date.slice(0,7)===today.slice(0,7));
 return appts;}
function render(){
 if(!db){app.innerHTML='<h1>Admin</h1><p>Add your Supabase URL and anon key in <b>js/config.js</b> first.</p>';return;}
 if(!user){app.innerHTML=`<div style="max-width:480px;margin:auto"><img class="logo" src="media/logo.png"><h1>Admin Login</h1><label>Email<input id="login-email"></label><label>Password<input id="login-password" type="password"></label>${loginErr?`<p class="err">${loginErr}</p>`:''}<button class="btn" onclick="login()">Login</button></div>`;return;}
 const pending=appts.filter(a=>a.status==='pending');
 const reminders=appts.filter(a=>['approved','rescheduled'].includes(a.status)&&[jamaicaDate(0),jamaicaDate(1)].includes(a.date));
 const bellCount=pending.length+reminders.length;
 let h=`<div class="admin-head"><h1>Admin Dashboard</h1><span><button class="bell" aria-label="Notifications" onclick="toggleBell()">🔔${bellCount?`<span class="badge">${bellCount}</span>`:''}</button> <button class="btn ghost" onclick="logout()">Logout</button></span></div>`;
 if(bellOpen){h+=`<div class="card" style="min-height:0;margin-bottom:18px"><h2>Notifications</h2>${bellCount?'':'<p>No pending requests or due reminders.</p>'}
  ${pending.map(a=>`<p>⏳ Pending: <b>${esc(a.customer_name)}</b> — ${esc(a.services?.name||'')}, ${fmtDate(a.date)} at ${fmtTime(a.time)}</p>`).join('')}
  ${reminders.map(a=>`<p>⏰ Reminder (${a.date===jamaicaDate(0)?'today':'tomorrow'}): <b>${esc(a.customer_name)}</b> — ${esc(a.services?.name||'')}, ${fmtDate(a.date)} at ${fmtTime(a.time)} <a class="btn wa" target="_blank" rel="noreferrer" href="${adminReminderLink(a)}">Send WhatsApp reminder</a></p>`).join('')}</div>`;}
 h+=`<p>${['day','week','month','list'].map(v=>`<button class="btn ${view===v?'':'ghost'}" onclick="setView('${v}')">${v}</button>`).join(' ')}</p>
 <p>Pending: ${pending.length} · Approved: ${appts.filter(a=>a.status==='approved').length} · Total: ${appts.length}</p>
 <table><thead><tr><th>Date</th><th>Time</th><th>Customer</th><th>Phone</th><th>Service</th><th>Status</th><th>Actions</th></tr></thead><tbody>
 ${shown().map(a=>`<tr><td>${a.date}</td><td>${fmtTime(a.time)}</td><td>${esc(a.customer_name)}</td><td>${esc(a.customer_phone)}</td><td>${esc(a.services?.name||'')}</td><td>${a.status}</td><td class="actions">
  <button onclick="act(${a.id},'approved')">Approve</button><button onclick="act(${a.id},'denied')">Reject</button><button onclick="act(${a.id},'completed')">Complete</button><button onclick="act(${a.id},'cancelled')">Cancel</button>
  <button onclick="reschedule(${a.id})">Reschedule</button>
  ${['approved','rescheduled'].includes(a.status)?`<a class="btn wa-dark" target="_blank" rel="noreferrer" href="${adminReminderLink(a)}">Send WhatsApp reminder</a>`:''}
  ${['approved','denied','rescheduled'].includes(a.status)?`<a class="btn wa" target="_blank" rel="noreferrer" href="${adminCustomerLink(a.status,a)}">Message customer on WhatsApp</a>`:''}
  ${a.notes?`<div>Additional details: ${esc(a.notes)}</div>`:''}</td></tr>`).join('')}
 </tbody></table>`;
 const s=data.settings||{open_time:'09:00',close_time:'18:00',slot_mins:45,closed_weekdays:[0]};
 h+=`<h2>Schedule Settings</h2><label>Open<input id="set-open" type="time" value="${(s.open_time||'09:00').slice(0,5)}"></label><label>Close<input id="set-close" type="time" value="${(s.close_time||'18:00').slice(0,5)}"></label>
 <label>Slot minutes<select id="set-slot">${[15,30,45,60].map(n=>`<option ${s.slot_mins===n?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>Closed weekdays (0=Sun, comma separated)<input id="set-closed" value="${(s.closed_weekdays||[]).join(',')}"></label><button class="btn" onclick="saveSettings()">Save Hours</button>
 <h2>Block Date / Time</h2><input id="cl-date" type="date"><input id="cl-time" type="time"><input id="cl-reason" placeholder="Reason / holiday"><button class="btn" onclick="addClosure()">Block</button>
 <ul>${(data.closures||[]).map(c=>`<li>${c.date} ${c.time?fmtTime(c.time):'All day'} — ${esc(c.reason||'')} <button onclick="deleteClosure(${c.id})">Remove</button></li>`).join('')}</ul>
 <h2>Services & Prices</h2>${(data.services||[]).map(sv=>`<div><input id="svc-name-${sv.id}" value="${esc(sv.name)}"><input id="svc-desc-${sv.id}" value="${esc(sv.description||'')}"><input id="svc-price-${sv.id}" type="number" value="${sv.price}"><button class="btn" onclick="saveService(${sv.id})">Save</button></div>`).join('')}
 <h2>Notification Log</h2><ul>${(data.notifications||[]).map(n=>`<li>${esc(n.channel||'')} · ${esc(n.type||'')} · ${esc(n.recipient||'')} · ${esc(n.status||'')}</li>`).join('')}</ul>`;
 app.innerHTML=h;}
window.toggleBell=()=>{bellOpen=!bellOpen;render();};
window.setView=v=>{view=v;render();};
window.login=async()=>{const email=document.getElementById('login-email').value,password=document.getElementById('login-password').value;
 const{data:d,error}=await db.auth.signInWithPassword({email,password});if(error){loginErr='Wrong email or password.';render();}else{user=d.user;load();}};
window.logout=async()=>{await db.auth.signOut();user=null;render();};
window.act=async(id,status,date,time)=>{const a=appts.find(x=>x.id===id);const patch={status};if(date)patch.date=date;if(time)patch.time=time;
 await db.from('appointments').update(patch).eq('id',id);
 if(a.customer_email&&['approved','denied','rescheduled'].includes(status)){const approved=status==='approved',d=date||a.date,t=time||a.time;
  await sendEmail(approved?CFG.EMAILJS_TEMPLATE_ID:CFG.EMAILJS_REMINDER_TEMPLATE_ID,{to_email:a.customer_email,to_name:a.customer_name,
   subject:approved?`Your Nick CUTZZ appointment is approved — ${fmtDate(d)} at ${fmtTime(t)}`:status==='denied'?'Your Nick CUTZZ appointment request':'Your Nick CUTZZ appointment has been rescheduled',
   message:approved?'Your appointment at Nick CUTZZ is approved.':status==='denied'?'Sorry, your appointment request could not be approved. Please contact Nick CUTZZ at 876 205 6390 to arrange another time.':'Your appointment at Nick CUTZZ has been rescheduled.',
   details:`Service: ${a.services?.name||''}\nDate: ${fmtDate(d)}\nTime: ${fmtTime(t)}${a.notes?`\nAdditional details: ${a.notes}`:''}`,
   customer_name:a.customer_name,customer_phone:a.customer_phone,customer_email:a.customer_email,service_name:a.services?.name,appointment_date:d,appointment_time:t,additional_details:a.notes||''});}
 load();};
window.reschedule=id=>{const a=appts.find(x=>x.id===id);const date=prompt('New date YYYY-MM-DD',a.date);const time=prompt('New time HH:MM',String(a.time).slice(0,5));if(date&&time)act(id,'rescheduled',date,time);};
window.saveSettings=async()=>{await db.from('schedule_settings').upsert({id:1,open_time:document.getElementById('set-open').value,close_time:document.getElementById('set-close').value,slot_mins:Number(document.getElementById('set-slot').value),closed_weekdays:document.getElementById('set-closed').value.split(',').filter(Boolean).map(Number)});load();};
window.addClosure=async()=>{await db.from('closures').insert({date:document.getElementById('cl-date').value,time:document.getElementById('cl-time').value||null,reason:document.getElementById('cl-reason').value});load();};
window.deleteClosure=async id=>{await db.from('closures').delete().eq('id',id);load();};
window.saveService=async id=>{await db.from('services').update({name:document.getElementById('svc-name-'+id).value,description:document.getElementById('svc-desc-'+id).value,price:Number(document.getElementById('svc-price-'+id).value)}).eq('id',id);load();};
(async()=>{if(!db){render();return;}const{data:d}=await db.auth.getUser();user=d.user;if(user)load();else render();})();
