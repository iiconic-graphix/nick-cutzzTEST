import {NextResponse} from 'next/server';import {adminDb} from '@/lib/supabase';
// Vercel Cron (free Hobby: once/day per job). Two jobs in vercel.json:
// 14:00 UTC = 9:00 AM Jamaica -> remind TODAY's appointments (morning-of)
// 00:00 UTC = 7:00 PM Jamaica previous evening -> remind TOMORROW's appointments (day-before)
export async function GET(req:Request){
 if(req.headers.get('authorization')!=='Bearer '+process.env.CRON_SECRET)return NextResponse.json({error:'Unauthorized'},{status:401});
 const jamaicaNow=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Jamaica'}));
 const morning=jamaicaNow.getHours()<12;
 const target=new Date(jamaicaNow); if(!morning)target.setDate(target.getDate()+1);
 const date=target.toISOString().slice(0,10);
 const flag=morning?'reminder_day_of_sent_at':'reminder_day_before_sent_at';
 const db=adminDb();
 const {data}=await db.from('appointments').select('*,services(name)').eq('date',date).in('status',['approved','rescheduled']).not('customer_email','is',null).is(flag,null);
 let sent=0,failed=0;
 for(const a of data||[]){
  const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
   service_id:process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
   template_id:process.env.NEXT_PUBLIC_EMAILJS_REMINDER_TEMPLATE_ID,
   user_id:process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
   accessToken:process.env.EMAILJS_PRIVATE_KEY,
   template_params:{to_email:a.customer_email,to_name:a.customer_name,subject:`Reminder: your Nick CUTZZ appointment ${morning?'today':'tomorrow'}`,message:`This is a reminder about your appointment at Nick CUTZZ ${morning?'today':'tomorrow'}.`,details:`Service: ${a.services?.name||''}\nDate: ${a.date}\nTime: ${a.time}`,customer_name:a.customer_name,customer_phone:a.customer_phone,customer_email:a.customer_email,service_name:a.services?.name,appointment_date:a.date,appointment_time:a.time,additional_details:a.notes||'',reminder_timing:morning?'today':'tomorrow'}
  })});
  if(r.ok){sent++;await db.from('appointments').update({[flag]:new Date().toISOString()}).eq('id',a.id);
   await db.from('notifications').insert({appointment_id:a.id,channel:'email',recipient:a.customer_email,type:morning?'reminder_day_of':'reminder_day_before',status:'sent'});}
  else{failed++;await db.from('notifications').insert({appointment_id:a.id,channel:'email',recipient:a.customer_email,type:morning?'reminder_day_of':'reminder_day_before',status:'failed',detail:await r.text()});}
 }

 let digest='not_due';
 if(!morning){
  const {data:all}=await db.from('appointments').select('*,services(name)').eq('date',date).in('status',['approved','rescheduled']).order('time');
  const {data:already}=await db.from('notifications').select('id').eq('type','barber_digest_day_before').eq('detail',date).eq('status','sent').limit(1);
  if(already?.length)digest='already_sent';
  else{
   const lines=(all||[]).map((a:any)=>`${a.time?.slice(0,5)} — ${a.customer_name} — ${a.services?.name||''} — ${a.customer_phone}${a.notes?` — ${a.notes}`:''}`);
   const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    service_id:process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
    template_id:process.env.NEXT_PUBLIC_EMAILJS_REMINDER_TEMPLATE_ID,
    user_id:process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
    accessToken:process.env.EMAILJS_PRIVATE_KEY,
    template_params:{to_email:process.env.BARBER_EMAIL||'iiconicauto@gmail.com',to_name:'Nick',subject:`Tomorrow's appointments at Nick CUTZZ (${date})`,message:lines.length?`Here are tomorrow's approved appointments (${lines.length}):`:'You have no approved appointments tomorrow.',details:lines.join('\n')||'No appointments booked.'}
   })});
   digest=r.ok?'sent':'failed';
   await db.from('notifications').insert({channel:'email',recipient:process.env.BARBER_EMAIL||'iiconicauto@gmail.com',type:'barber_digest_day_before',status:digest,detail:date});
  }
 }
 return NextResponse.json({date,mode:morning?'day_of':'day_before',sent,failed,digest});
}
