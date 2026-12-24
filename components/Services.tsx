'use client';import {useEffect,useState} from 'react';import Link from 'next/link';import {FALLBACK_SERVICES} from '@/lib/site';import {supabase} from '@/lib/supabase';
export default function Services(){const [services,setServices]=useState<any[]>(FALLBACK_SERVICES);
useEffect(()=>{supabase.from('services').select('*').eq('active',true).order('id').then(({data})=>{if(data?.length)setServices(data.map((s:any,i:number)=>({...s,video:FALLBACK_SERVICES[i]?.video})))});},[]);
return <div className="grid">{services.map(s=><article className="card" key={s.id}><video src={s.video} autoPlay muted loop playsInline/><h3>{s.name}</h3><p>{s.description}</p><h2 className="gold">JMD ${Number(s.price).toLocaleString()}</h2><Link className="btn" href={'/book?service='+s.id}>Book</Link></article>)}</div>}
