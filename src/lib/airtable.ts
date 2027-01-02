import { cache } from "react";

type AirtableRecord = { id: string; fields?: Record<string, any> };

const value = (fields: Record<string, any>, key: string) => fields[key] ?? "";
const selectValue = (v: any) =>
  v && typeof v === "object" && "name" in v ? v.name : v ?? "";

/**
 * Shared server-side Airtable reader for the public catalog, property pages,
 * and sitemap. Keeps the same Grid view and field mapping as the existing API.
 */
export const getPublicProperties = cache(async () => {
  const token = process.env.AIRTABLE_PAT;
  const base = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_ID;

  if (!token || !base || !table) {
    throw new Error("تنظیمات اتصال به دیتابیس کامل نیست.");
  }

  const records: AirtableRecord[] = [];
  let offset: string | undefined;

  do {
    const url = new URL(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}`);
    url.searchParams.set("pageSize", "100");
    url.searchParams.set("view", "viwT9E1eAfflMtfeO");
    if (offset) url.searchParams.set("offset", offset);

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      throw new Error(`Airtable returned ${response.status}`);
    }

    const data = await response.json();
    records.push(...(data.records ?? []));
    offset = data.offset;
  } while (offset);

  return records.map(({ id, fields = {} }) => {
    const attachments = Array.isArray(fields.Attachments) ? fields.Attachments : [];

    return {
      id,
      fields: {
        title: value(fields, "Name"),
        type: selectValue(fields["مقصد"] ?? fields["برای"]),
        location: value(fields, "موقعیت"),
        price: value(fields, "قیمت (دالر)"),
        rooms: value(fields, "تعداد اتاق‌ها"),
        area: value(fields, "مساحت اپارتمان (متر مربع)") || value(fields, "مساحت(متر مربع)"),
        deed: value(fields, "نوع قباله"),
        floorPosition: value(fields, "منزل اپارتمان"),
        landArea: value(fields, "مساحت زمین (بسوه)"),
        builtArea: value(fields, "مساحت اعمار شده (بسوه)"),
        heating: selectValue(fields["مرکزگرمی"]),
        elevator: selectValue(fields["لفت"]),
        parking: selectValue(fields["پارکینگ"]),
        sweetWater: selectValue(fields["آب شیرین"]),
        direction: value(fields, "نمره"),
        status: value(fields, "وضعیت"),
        description: value(fields, "توضیحات"),
        specialFeatures: value(fields, "ویژگی‌های خاص"),
        image: attachments,
        gallery: [],
        videoURL: value(fields, "لینک ویدیو"),
        whatsappMessage: `سلام، درباره ${value(fields, "Name") || "این ملک"} موقعیت: ${value(fields, "موقعیت") || "ثبت‌نشده"} معلومات بیشتر می‌خواهم.`,
        featured: false,
      },
    };
  });
});
