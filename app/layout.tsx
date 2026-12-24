import './globals.css';import Link from 'next/link';import {SITE} from '@/lib/site';
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>
<header><Link href="/"><img className="logo" src={(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/media/logo.png'} alt="Nick CUTZZ"/></Link><nav><Link href="/">Home</Link><Link href="/services">Services</Link><Link href="/contact">Contact</Link><Link className="btn" href="/book">Book Now</Link></nav></header>
{children}
<footer><img className="logo" src={(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/media/logo.png'} alt="Nick CUTZZ"/><p>📍 <a href="https://www.google.com/maps/search/?api=1&query=Three+Mile+Tavares+Gardens+Kingston+Jamaica" target="_blank">{SITE.location}</a></p><p><a href={SITE.instagram}>Instagram @nick_cutzz_official</a> · <a href={SITE.tiktok}>TikTok @1nick_cutzz</a></p><p className="gold"><i>“If God be for us, who can be against us?”</i><br/><b>Romans 8:31 (KJV)</b></p><p>© {new Date().getFullYear()} Nick CUTZZ</p></footer>
</body></html>}
