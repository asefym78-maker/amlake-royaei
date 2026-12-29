"use client";

import { useEffect, useMemo, useState } from "react";

type Property = {
  id: string; name: string; location: string; address: string; price: string;
  rooms: string; area: string; status: string; phone: string; images: string[];
  video: string; features: string; deed: string; floor: string; buildingUnits: string;
  landArea: string; builtArea: string; parking: string; lift: string;
  heating: string; water: string; number: string; notes: string;
};

const digits = (value: string) => value.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString());
const whatsapp = (phone: string, name: string) => {
  const number = digits(phone).replace(/[^0-9]/g, "").replace(/^0/, "93");
  return "https://wa.me/" + number + "?text=" + encodeURIComponent("سلام، درباره " + name + " معلومات بیشتر می‌خواهم.");
};

function PropertyCard({ p }: { p: Property }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const yes = (v: string) => v === "دارد" ? "دارد" : v === "ندارد" ? "ندارد" : v;
  const facts = [["تعداد اتاق", p.rooms], ["مساحت آپارتمان", p.area ? p.area + " متر مربع" : ""], ["منزل", p.floor], ["نوع قباله", p.deed], ["پارکینگ", yes(p.parking)], ["لفت", yes(p.lift)], ["مرکزگرمی", yes(p.heating)], ["آب شیرین", yes(p.water)]].filter(x => x[1]);
  return <article className="property-card">
    <div className="property-media">
      {p.images.length ? <img src={p.images[imageIndex]} alt={p.name} /> : <div className="property-placeholder"><span>⌂</span><small>املاک رویایی</small></div>}
      <span className={"status-pill " + (p.status === "موجود" ? "is-available" : "")}>{p.status || "برای معلومات تماس بگیرید"}</span>
      {p.images.length > 1 && <div className="gallery-controls"><button onClick={() => setImageIndex((imageIndex + 1) % p.images.length)} aria-label="عکس بعدی">‹</button><span>{imageIndex + 1} / {p.images.length}</span><button onClick={() => setImageIndex((imageIndex + p.images.length - 1) % p.images.length)} aria-label="عکس قبلی">›</button></div>}
    </div>
    <div className="property-content">
      <div className="property-kicker">فرصت ملکی</div><h3>{p.name || "ملک مسکونی"}</h3>
      <p className="property-location"><span>⌖</span>{p.location || p.address || "موقعیت با تماس قابل دریافت است"}</p>
      <div className="price-row"><span>قیمت پیشنهادی</span><strong>{p.price || "قیمت توافقی"}</strong></div>
      <div className="quick-facts"><span>▦ {p.rooms || "—"} اتاق</span><span>▱ {p.area || "—"} متر مربع</span></div>
      <button className="details-toggle" onClick={() => setExpanded(!expanded)}>{expanded ? "بستن جزئیات −" : "مشاهده جزئیات ملک +"}</button>
      {expanded && <div className="details-panel">
        <div className="detail-grid">{facts.map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
        {p.features && <p className="feature-copy"><b>ویژگی‌های خاص:</b> {p.features}</p>}
        {p.notes && <p className="feature-copy">{p.notes}</p>}
        {p.number && <p className="feature-copy"><b>نمره:</b> {p.number}</p>}
        {p.video && <a className="video-link" href={p.video} target="_blank" rel="noreferrer">▶ مشاهده ویدیوی ملک</a>}
      </div>}
      <div className="contact-actions">{p.phone && <a className="whatsapp-button" href={whatsapp(p.phone,p.name)} target="_blank" rel="noreferrer">☏ واتساپ و درخواست بازدید</a>}{p.phone && <a className="phone-link" href={"tel:" + p.phone}>تماس مستقیم</a>}</div>
    </div>
  </article>;
}

export default function Home() {
  const [items,setItems] = useState<Property[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [query,setQuery] = useState("");
  const [roomFilter,setRoomFilter] = useState("همه");
  const [page,setPage] = useState(1);
  const perPage = 6;
  useEffect(() => {
    fetch("/api/properties",{cache:"no-store"}).then(async r => { const d = await r.json(); if(!r.ok) throw new Error(d.error || "خطا در دریافت اطلاعات"); return d; })
      .then(d => setItems(Array.isArray(d.properties) ? d.properties : []))
      .catch(e => setError(e.message || "ارتباط با سرور برقرار نشد.")).finally(() => setLoading(false));
  },[]);
  const filtered = useMemo(() => items.filter(p => {
    const text = [p.name,p.location,p.address,p.features,p.price,p.notes].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) && (roomFilter === "همه" || String(p.rooms) === roomFilter);
  }),[items,query,roomFilter]);
  const pages = Math.max(1,Math.ceil(filtered.length/perPage));
  const visible = filtered.slice((page-1)*perPage,page*perPage);
  useEffect(()=>setPage(1),[query,roomFilter]);
  return <main>
    <header className="site-header"><a className="brand" href="#"><img className="brand-logo" src="/logo.webp" alt="لوگوی املاک رویایی" /><span><b>املاک رویایی</b><small>خانهٔ مناسب، انتخاب مطمئن</small></span></a><nav><a href="#listings">فهرست املاک</a><a href="#about">درباره ما</a></nav><a className="header-cta" href="#listings">جستجوی ملک <span>←</span></a></header>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><i/> همراه مطمئن شما در انتخاب خانه</span><h1>خانه‌ای برای<br/><em>فصل تازهٔ زندگی.</em></h1><p>با املاک رویایی، ملک مناسب خود را با معلومات روشن، جزئیات کامل و ارتباط مستقیم پیدا کنید.</p><a className="hero-cta" href="#listings">دیدن املاک موجود <span>←</span></a><div className="hero-proof"><span>✦</span><div><b>انتخاب آگاهانه، معامله مطمئن</b><small>جزئیات هر ملک در دسترس شماست</small></div></div></div>
      <div className="hero-visual"><div className="hero-image-frame"><div className="hero-architecture"><div className="arch-sun"/><div className="arch-building"><div className="arch-roof"/><div className="arch-windows">{Array.from({length:9},(_,i)=><i key={i}/>)}</div><div className="arch-door"/></div><div className="arch-plant p1"/><div className="arch-plant p2"/></div><div className="image-caption"><span>⌂</span><div><b>خانهٔ رؤیایی شما</b><small>از جستجو تا انتخاب</small></div></div></div><div className="hero-stamp">املاک<br/>رویایی</div></div>
    </section>
    <section className="trust-strip"><div><b>معلومات شفاف</b><small>جزئیات و مشخصات ملک</small></div><div><b>ارتباط مستقیم</b><small>تماس و واتساپ با مشاور</small></div><div><b>انتخاب آسان</b><small>جستجو و مقایسه املاک</small></div></section>
    <section className="listings-section" id="listings"><div className="section-top"><div><span className="eyebrow">فهرست به‌روز املاک</span><h2>ملک مناسب خود را پیدا کنید</h2><p>مشخصات و تصاویر املاک ثبت‌شده را بررسی کنید.</p></div><div className="listing-count"><strong>{items.length.toLocaleString("fa-AF")}</strong><span>ملک ثبت‌شده</span></div></div>
      <div className="search-bar"><label className="search-input"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجو بر اساس نام، موقعیت یا ویژگی ملک..." /></label><label className="room-select"><span>اتاق‌ها</span><select value={roomFilter} onChange={e=>setRoomFilter(e.target.value)}><option>همه</option>{["1","2","3","4","5","6"].map(n=><option key={n} value={n}>{n} اتاق</option>)}</select></label></div>
      {loading ? <div className="state-panel"><span className="loader"/>در حال دریافت اطلاعات املاک…</div> : error ? <div className="state-panel error-panel"><b>مشکلی در دریافت معلومات رخ داد.</b><p>{error}</p><button onClick={()=>location.reload()}>تلاش دوباره</button></div> : visible.length ? <><div className="property-grid">{visible.map(p=><PropertyCard key={p.id} p={p}/>)}</div>{pages>1&&<div className="pagination"><button disabled={page===1} onClick={()=>setPage(page-1)}>قبلی</button><span>صفحه {page.toLocaleString("fa-AF")} از {pages.toLocaleString("fa-AF")}</span><button disabled={page===pages} onClick={()=>setPage(page+1)}>بعدی</button></div>}</> : <div className="state-panel"><b>{items.length ? "ملکی با این مشخصات پیدا نشد." : "در حال حاضر ملکی برای نمایش ثبت نشده است."}</b><p>{items.length ? "عبارت جستجو یا فیلتر اتاق‌ها را تغییر دهید." : "به‌زودی املاک جدید در این بخش قرار می‌گیرد."}</p></div>}
    </section>
    <section className="about-section" id="about"><div className="about-mark"><img src="/logo.webp" alt="لوگوی املاک رویایی" /></div><div><span className="eyebrow">املاک رویایی</span><h2>انتخاب خانه، با اطمینان بیشتر</h2><p>هدف ما فراهم‌کردن معلومات روشن و راه ارتباط آسان برای کسانی است که به دنبال خرید یا انتخاب ملک مناسب هستند.</p></div><a href="#listings">مشاهده املاک <span>←</span></a></section>
    <footer className="site-footer"><a className="footer-brand" href="#">املاک رویایی</a><span>خانهٔ مناسب، انتخاب مطمئن</span><small>© {new Date().getFullYear()} املاک رویایی. تمامی حقوق محفوظ است.</small></footer>
  </main>;
}
