import {SITE} from '@/lib/site';export default function Page(){return <main className="section"><h1>Contact</h1><div className="grid">
<a className="card" href={'tel:'+SITE.phoneIntl}><h3>Phone / WhatsApp</h3><p>{SITE.phone}</p></a>
<a className="card" href={'mailto:'+SITE.email}><h3>Email</h3><p>{SITE.email}</p></a>
<a className="card" target="_blank" href="https://www.google.com/maps/search/?api=1&query=Three+Mile+Tavares+Gardens+Kingston+Jamaica"><h3>📍 Visit</h3><p>{SITE.location}</p><p className="gold">Tap for directions</p></a>
<div className="card"><h3>Social</h3><p><a href={SITE.instagram}>Instagram @nick_cutzz_official</a></p><p><a href={SITE.tiktok}>TikTok @1nick_cutzz</a></p></div>
</div></main>}
