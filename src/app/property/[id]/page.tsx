import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProperties } from "../../../lib/airtable";
import styles from "./page.module.css";

const SITE_URL = "https://amlakeroyaei.com";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function findProperty(id: string) {
  const properties = await getPublicProperties();
  return properties.find((property) => property.id === id) ?? null;
}

function propertyDescription(fields: Record<string, any>) {
  const description = String(fields.description || "").trim();
  if (description) return description.slice(0, 300);

  const details = [
    fields.type,
    fields.location,
    fields.rooms ? `${fields.rooms} اتاق` : "",
    fields.area ? `مساحت ${fields.area} متر مربع` : "",
    fields.price ? `قیمت ${fields.price} دالر` : "",
  ].filter(Boolean);

  return details.length
    ? `مشخصات ${fields.title || "این ملک"} در املاک رویایی: ${details.join("، ")}.`
    : "مشاهده مشخصات و معلومات این ملک در املاک رویایی، فهرست املاک کابل.";
}

function imageUrls(fields: Record<string, any>) {
  const attachments = Array.isArray(fields.image) ? fields.image : [];
  return attachments
    .map((item: any) => item?.thumbnails?.large?.url || item?.url)
    .filter((url: unknown): url is string => typeof url === "string" && url.length > 0);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const property = await findProperty(id);
    if (!property) {
      return { title: "ملک پیدا نشد | املاک رویایی", robots: { index: false, follow: true } };
    }

    const title = String(property.fields.title || "ملک");
    const description = propertyDescription(property.fields);
    const canonical = `${SITE_URL}/property/${encodeURIComponent(id)}`;
    const images = imageUrls(property.fields);

    return {
      title: `${title} | املاک رویایی`,
      description,
      alternates: { canonical },
      openGraph: {
        type: "article",
        url: canonical,
        siteName: "املاک رویایی",
        title: `${title} | املاک رویایی`,
        description,
        locale: "fa_AF",
        ...(images[0] ? { images: [images[0]] } : {}),
      },
      twitter: {
        card: images[0] ? "summary_large_image" : "summary",
        title: `${title} | املاک رویایی`,
        description,
        ...(images[0] ? { images: [images[0]] } : {}),
      },
    };
  } catch {
    return { title: "املاک رویایی | فهرست املاک کابل" };
  }
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PropertyPage({ params }: PageProps) {
  const { id } = await params;

  let property;
  try {
    property = await findProperty(id);
  } catch {
    notFound();
  }

  if (!property) notFound();

  const fields = property.fields;
  const title = String(fields.title || "ملک بدون عنوان");
  const description = propertyDescription(fields);
  const images = imageUrls(fields);
  const price = Number(String(fields.price ?? "").replace(/[^0-9.]/g, ""));
  const rooms = Number(fields.rooms);
  const area = Number(fields.area);
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Apartment",
    name: title,
    description,
    url: `${SITE_URL}/property/${encodeURIComponent(id)}`,
    ...(images.length ? { image: images } : {}),
    ...(fields.location ? {
      address: {
        "@type": "PostalAddress",
        addressLocality: String(fields.location),
        addressCountry: "AF",
      },
    } : {}),
    ...(Number.isFinite(rooms) && rooms > 0 ? { numberOfRooms: rooms } : {}),
    ...(Number.isFinite(area) && area > 0 ? {
      floorSize: { "@type": "QuantitativeValue", value: area, unitCode: "MTK" },
    } : {}),
    ...(Number.isFinite(price) && price > 0 ? {
      offers: {
        "@type": "Offer",
        price,
        priceCurrency: "USD",
        url: `${SITE_URL}/property/${encodeURIComponent(id)}`,
      },
    } : {}),
  };

  const specs = [
    ["نوع معامله", fields.type],
    ["موقعیت", fields.location],
    ["قیمت", fields.price ? `${fields.price} دالر` : ""],
    ["تعداد اتاق‌ها", fields.rooms],
    ["مساحت", fields.area ? `${fields.area} متر مربع` : ""],
    ["نوع قباله", fields.deed],
    ["منزل آپارتمان", fields.floorPosition],
    ["مساحت زمین", fields.landArea ? `${fields.landArea} بسوه` : ""],
    ["مساحت اعمارشده", fields.builtArea ? `${fields.builtArea} بسوه` : ""],
    ["مرکزگرمی", fields.heating],
    ["لفت", fields.elevator],
    ["پارکینگ", fields.parking],
    ["آب شیرین", fields.sweetWater],
    ["نمره / جهت", fields.direction],
    ["وضعیت", fields.status],
  ].filter((item) => item[1] !== undefined && item[1] !== null && item[1] !== "");

  const whatsappText = encodeURIComponent(
    fields.whatsappMessage || `سلام، درباره ${title} معلومات بیشتر می‌خواهم.`,
  );

  return (
    <main className={styles.page} dir="rtl" lang="fa">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <Link href="/">صفحه اصلی</Link>
          <span aria-hidden="true">/</span>
          <span>جزئیات ملک</span>
        </nav>

        <header className={styles.header}>
          <p className={styles.brand}>املاک رویایی</p>
          <h1>{title}</h1>
          {fields.location ? <p className={styles.location}>{String(fields.location)}</p> : null}
        </header>

        {images.length ? (
          <section className={styles.gallery} aria-label="تصاویر ملک">
            {images.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`${title} - تصویر ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
              />
            ))}
          </section>
        ) : null}

        <section className={styles.panel}>
          <h2>مشخصات ملک</h2>
          {specs.length ? (
            <dl className={styles.specs}>
              {specs.map(([label, value]) => (
                <div key={String(label)} className={styles.spec}>
                  <dt>{label}</dt>
                  <dd>{String(value)}</dd>
                </div>
              ))}
            </dl>
          ) : <p>مشخصات این ملک هنوز ثبت نشده است.</p>}
        </section>

        {fields.description ? (
          <section className={styles.panel}>
            <h2>توضیحات</h2>
            <p className={styles.description}>{String(fields.description)}</p>
          </section>
        ) : null}

        {fields.specialFeatures ? (
          <section className={styles.panel}>
            <h2>ویژگی‌های خاص</h2>
            <p className={styles.description}>{String(fields.specialFeatures)}</p>
          </section>
        ) : null}

        <div className={styles.actions}>
          <a href={`https://wa.me/93790938703?text=${whatsappText}`} target="_blank" rel="noopener noreferrer">
            تماس از طریق واتساپ
          </a>
          <Link href="/">بازگشت به فهرست املاک</Link>
        </div>

        <footer className={styles.footer}>املاک رویایی | فهرست املاک کابل</footer>
      </div>
    </main>
  );
}
