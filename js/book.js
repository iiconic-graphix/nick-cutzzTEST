
let step=1,services=[],service=null,month=new Date(),date='',time='',times=[],fmt='12h';
const form={customer_name:'',customer_phone:'',customer_email:'',notes:''};
const app=document.getElementById('book-app');
const dispTime=t=>fmt==='24h'?t:fmtTime(t);
async function availability(){if(!date)return;let st={open_time:'09:00',close_time:'18:00',slot_mins:45,closed_weekdays:[0]},closures=[],booked=[];
 if(db){const r=await Promise.all([db.from('schedule_settings').select('*').eq('id',1).single(),db.from('closures').select('*').eq('date',date),db.from('booked_slots').select('*').eq('date',date)]);if(r[0].data)st=r[0].data;closures=r[1].data||[];booked=r[2].data||[];}
 if((st.closed_weekdays||[]).includes(new Date(date+'T12:00:00').getDay())||closures.some(c=>!c.time)){times=[];render();return;}
 const blocked=new Set([...closures.map(c=>c.time&&c.time.slice(0,5)),...booked.map(a=>a.time&&a.time.slice(0,5))]);
 times=[];let[h,m]=st.open_time.split(':').map(Number);const[ch,cm]=st.close_time.split(':').map(Number);
 while(h*60+m<ch*60+cm){const t=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');if(!blocked.has(t))times.push(t);m+=st.slot_mins;h+=Math.floor(m/60);m%=60;}
 render();}
function render(){
 if(step===4){app.innerHTML=`<div style="text-align:center"><h1>Request Sent</h1><p>Your appointment request is pending approval. It is not confirmed yet.</p><p>Tap below to send your booking details to Nick on WhatsApp so he sees your request right away.</p><p><a class="btn wa" target="_blank" rel="noreferrer" href="${customerBookingLink({...form,service_name:service.name,date,time})}">Send booking to Nick on WhatsApp</a></p></div>`;return;}
 let h=`<h1>Book Your Next Cut!</h1><p>Step ${step} of 3</p>`;
 if(step===1){h+='<h2>Select a Service</h2>'+services.map(s=>`<button class="card ${service&&service.id===s.id?'sel':''}" style="display:block;width:100%;text-align:left;min-height:0;margin-bottom:12px;color:inherit" onclick="pickService(${s.id})"><b>${esc(s.name)}</b><p>${esc(s.description||'')}</p><span>JMD $${Number(s.price).toLocaleString()}</span></button>`).join('')+'<button class="btn" onclick="go(2)">Continue</button>';}
 if(step===2){const y=month.getFullYear(),mo=month.getMonth(),first=new Date(y,mo,1).getDay(),count=new Date(y,mo+1,0).getDate(),today=new Date().toISOString().slice(0,10);
  h+=`<h2>Select Date & Time</h2><div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" onclick="moveMonth(-1)">‹</button><h3>${month.toLocaleString('en',{month:'long',year:'numeric'})}</h3><button class="btn ghost" onclick="moveMonth(1)">›</button></div><div class="cal">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<b>${d}</b>`).join('')}${Array(first).fill('<span></span>').join('')}`;
  for(let d=1;d<=count;d++){const ds=`${y}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;h+=`<button class="day ${date===ds?'sel':''}" ${ds<today?'disabled':''} onclick="pickDate('${ds}')">${d}</button>`;}
  h+='</div>';
  if(date){h+=`<h3>${fmtDate(date)} <button class="btn ghost" onclick="toggleFmt()">${fmt}</button></h3><div class="times">${times.map(t=>`<button class="time ${time===t?'sel':''}" onclick="pickTime('${t}')">${dispTime(t)}</button>`).join('')}</div>${times.length?'':'<p>No available times this day.</p>'}`;}
  h+=`<p><button class="btn ghost" onclick="go(1)">Back</button> <button class="btn" ${date&&time?'':'disabled'} onclick="go(3)">Continue</button></p>`;}
 if(step===3){h+=`<h2>Your Details</h2>
  <label>Full name<input id="f-name" value="${esc(form.customer_name)}"></label>
  <label>Phone / WhatsApp<input id="f-phone" value="${esc(form.customer_phone)}"></label>
  <label>Email (optional)<input id="f-email" value="${esc(form.customer_email)}"></label>
  <label>Additional details (optional)<textarea id="f-notes" placeholder="Anything Nick needs to know?">${esc(form.notes)}</textarea></label>
  <div class="card" style="min-height:0"><p><b>${esc(service.name)}</b> — JMD $${Number(service.price).toLocaleString()}</p><p>${fmtDate(date)} at ${dispTime(time)}</p></div>
  <p class="err" id="book-err"></p><button class="btn ghost" onclick="go(2)">Back</button> <button class="btn" onclick="submitBooking()">Submit Appointment Request</button>`;}
 app.innerHTML=h;}
window.go=n=>{step=n;render();};
window.pickService=id=>{service=services.find(s=>s.id===id);render();};
window.moveMonth=n=>{month=new Date(month.getFullYear(),month.getMonth()+n,1);render();};
window.pickDate=ds=>{date=ds;time='';availability();};
window.pickTime=t=>{time=t;render();};
window.toggleFmt=()=>{fmt=fmt==='12h'?'24h':'12h';render();};
window.submitBooking=async()=>{form.customer_name=document.getElementById('f-name').value.trim();form.customer_phone=document.getElementById('f-phone').value.trim();form.customer_email=document.getElementById('f-email').value.trim();form.notes=document.getElementById('f-notes').value;
 const err=document.getElementById('book-err');
 if(!form.customer_name||!form.customer_phone){err.textContent='Please enter your name and phone number.';return;}
 if(!db){err.textContent='Booking is not connected yet. Add your Supabase details in js/config.js.';return;}
 const{error}=await db.from('appointments').insert({customer_name:form.customer_name,customer_phone:form.customer_phone,customer_email:form.customer_email||null,notes:form.notes||null,service_id:service.id,date,time,status:'pending'});
 if(error){err.textContent='That time is no longer available.';return;}
 await sendEmail(CFG.EMAILJS_TEMPLATE_ID,{to_email:CFG.BARBER_EMAIL||SITE.email,customer_name:form.customer_name,customer_phone:form.customer_phone,customer_email:form.customer_email,service_name:service.name,appointment_date:date,appointment_time:time,additional_details:form.notes,message:'New appointment pending approval.'});
 step=4;render();};
(async()=>{services=await loadServices();const q=new URLSearchParams(location.search).get('service');service=services.find(s=>s.id==q)||services[0];render();})();
