import {NextResponse} from 'next/server';import {adminDb,requireAdmin} from '@/lib/supabase';export async function POST(req:Request){const b=await req.json();
 if(!b.customer_name||!b.customer_phone||!b.service_id||!b.date||!b.time)return NextResponse.json({error:'Missing details'},{status:400});
 const db=adminDb();const {data:svc}=await db.from('services').select('*').eq('id',b.service_id).single();
 const {data,error}=await db.from('appointments').insert({customer_name:b.customer_name,customer_phone:b.customer_phone,customer_email:b.customer_email||null,notes:b.notes||null,service_id:b.service_id,date:b.date,time:b.time,status:'pending'}).select().single();
 if(error)return NextResponse.json({error:'That time is no longer available.'},{status:409});
 const a={...data,service_name:svc?.name||'Service'};
 return NextResponse.json({appointment:a,barberEmail:process.env.BARBER_EMAIL});}
export async function GET(req:Request){if(!await requireAdmin(req))return NextResponse.json({error:'Unauthorized'},{status:401});
 const {data}=await adminDb().from('appointments').select('*,services(name,price)').order('date').order('time');return NextResponse.json({appointments:data||[]});}
export async function PATCH(req:Request){if(!await requireAdmin(req))return NextResponse.json({error:'Unauthorized'},{status:401});
 const b=await req.json();const db=adminDb();const patch:any={};if(b.status)patch.status=b.status;if(b.date)patch.date=b.date;if(b.time)patch.time=b.time;
 const {data,error}=await db.from('appointments').update(patch).eq('id',b.id).select('*,services(name)').single();if(error)return NextResponse.json({error:error.message},{status:400});
 const a={...data,service_name:data.services?.name};
 return NextResponse.json({appointment:a});}
