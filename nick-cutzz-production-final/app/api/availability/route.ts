import {NextResponse} from 'next/server';import {adminDb} from '@/lib/supabase';
export async function GET(req:Request){const date=new URL(req.url).searchParams.get('date');if(!date)return NextResponse.json({error:'date required'},{status:400});
 const db=adminDb();const {data:settings}=await db.from('schedule_settings').select('*').eq('id',1).single();
 const s=settings||{open_time:'09:00',close_time:'18:00',slot_mins:45,closed_weekdays:[0]};
 const day=new Date(date+'T12:00:00').getDay();if((s.closed_weekdays||[]).includes(day))return NextResponse.json({times:[],closed:true});
 const {data:closures}=await db.from('closures').select('*').eq('date',date);if(closures?.some((c:any)=>!c.time))return NextResponse.json({times:[],closed:true});
 const blocked=new Set((closures||[]).map((c:any)=>c.time?.slice(0,5)));
 const {data:appts}=await db.from('appointments').select('time,status').eq('date',date).in('status',['pending','approved','rescheduled']);
 (appts||[]).forEach((a:any)=>blocked.add(a.time.slice(0,5)));
 const times=[];let [h,m]=s.open_time.split(':').map(Number);const [ch,cm]=s.close_time.split(':').map(Number);
 while(h*60+m<ch*60+cm){const t=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');if(!blocked.has(t))times.push(t);m+=s.slot_mins;h+=Math.floor(m/60);m%=60;}
 return NextResponse.json({times});}
