"use client";

import { useEffect, useState } from "react";

type Property = { id:string; name:string; location:string; price:string; rooms:string; area:string; status:string; phone:string; image:string };

export default function Home() {
  const [items,setItems] = useState<Property[]>([]);
  const [loading,setLoading] = useState(true);
  useEffect(()=>{ fetch("/api/properties").then(r=>r.ok?r.json():Promise.reject()).then(d=>setItems(Array.isArray(d)?d:(d.properties||[]))).catch(()=>setItems([])).finally(()=>setLoading(false)); },[]);
  return <main>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">⌂</span><span>املاک <b>رویایی</b><small>خانهٔ مناسب، انتخاب مطمئن</small></span></a><a className="top-contact" href="#listings">مشاهده املاک ←</a></header>
    <section className="hero"><div className="hero-content"><div className="eyebrow">کاتالوگ آنلاین املاک</div><h1>خانه‌ای که دنبالش هستید،<br/><em>اینجا پیدا کنید.</em></h1><p>آپارتمان‌ها و املاک موجود را بررسی کنید، جزئیات را ببینید و برای بازدید تماس بگیرید.</p><a className="cta" href="#listings">مشاهده فهرست املاک</a></div><div className="hero-art" aria-hidden="true"><div className="sun"/><div className="building"><div className="roof"/><div className="windows">{Array.from({length:12},(_,i)=><i key={i}/>)}</div><div className="door"/></div><div className="plant plant-a"/><div className="plant plant-b"/></div></section>
    <section className="listings" id="listings"><div className="section-heading"><div><span className="eyebrow">فرصت‌های موجود</span><h2>املاک پیشنهادی</h2></div><span className="count">{items.length} ملک</span></div>
    {loading?<p className="notice">در حال دریافت اطلاعات املاک…</p>:items.length===0?<p className="notice">در حال حاضر اطلاعاتی برای نمایش موجود نیست. لطفاً بعداً دوباره مراجعه کنید.</p>:<div className="cards">{items.map(p=><article className="property" key={p.id}>{p.image?<img src={p.image} alt={p.name}/>:<div className="property-placeholder">⌂</div>}<div className="property-body"><span className="available">{p.status||"موجود"}</span><h3>{p.name||"ملک مسکونی"}</h3><p className="location">{p.location}</p><div className="facts"><span>{p.rooms} اتاق</span><span>{p.area} متر مربع</span></div><strong className="price">{p.price}</strong>{p.phone&&<a className="call" href={"tel:"+p.phone}>تماس برای بازدید</a>}</div></article>)}</div>}</section>
    <footer>املاک رویایی <span>خانهٔ مناسب، انتخاب مطمئن</span></footer>
  </main>;
}