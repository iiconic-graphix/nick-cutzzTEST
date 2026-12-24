import {NextResponse} from 'next/server';import {adminDb,requireAdmin} from '@/lib/supabase';
export async function GET(){const db=adminDb();const [{data:settings},{data:closures},{data:notifications},{data:services}]=await Promise.all([db.from('schedule_settings').select('*').eq('id',1).single(),db.from('closures').select('*').order('date'),db.from('notifications').select('*').order('created_at',{ascending:false}).limit(50),db.from('services').select('*').order('id')]);return NextResponse.json({settings,closures,notifications,services});}
export async function POST(req:Request){if(!await requireAdmin(req))return NextResponse.json({error:'Unauthorized'},{status:401});const b=await req.json();const db=adminDb();
 if(b.action==='settings')await db.from('schedule_settings').upsert({id:1,...b.settings});
 if(b.action==='closure')await db.from('closures').insert(b.closure);
 if(b.action==='deleteClosure')await db.from('closures').delete().eq('id',b.id);
 if(b.action==='service')await db.from('services').update({name:b.service.name,description:b.service.description,price:b.service.price,active:b.service.active}).eq('id',b.service.id);
 return NextResponse.json({ok:true});}
