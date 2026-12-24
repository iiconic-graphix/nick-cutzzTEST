'use client';import {useState} from 'react';
const VIDEOS=['/media/hero-1.mp4','/media/hero-2.mp4','/media/hero-3.mp4','/media/hero-4.mp4'];
export default function HeroVideo(){const [i,setI]=useState(0);const next=()=>setI(v=>(v+1)%VIDEOS.length);
return <video key={VIDEOS[i]} src={VIDEOS[i]} autoPlay muted playsInline onEnded={next} onError={next}/>}
