'use client';import {useState} from 'react';
const B=process.env.NEXT_PUBLIC_BASE_PATH||'';const VIDEOS=[B+'/media/hero-1.mp4',B+'/media/hero-2.mp4',B+'/media/hero-3.mp4',B+'/media/hero-4.mp4'];
export default function HeroVideo(){const [i,setI]=useState(0);const next=()=>setI(v=>(v+1)%VIDEOS.length);
return <video key={VIDEOS[i]} src={VIDEOS[i]} autoPlay muted playsInline onEnded={next} onError={next}/>}
