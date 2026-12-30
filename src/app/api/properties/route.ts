export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type AirtableRecord = { id: string; fields?: Record<string, any> };
const value = (fields: Record<string, any>, key: string) => fields[key] ?? "";
const selectValue = (v: any) => v && typeof v === "object" && "name" in v ? v.name : v ?? "";

export async function GET() {
  const token = process.env.AIRTABLE_PAT;
  const base = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_ID;
  if (!token || !base || !table) {
    return Response.json({ error: "تنظیمات اتصال به دیتابیس کامل نیست." }, { status: 503 });
  }

  try {
    const records: AirtableRecord[] = [];
    let offset: string | undefined;
    do {
      const url = new URL(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}`);
      url.searchParams.set("pageSize", "100");
      // Use the Airtable Grid view so the catalog follows its manually arranged row order.
      url.searchParams.set("view", "viwT9E1eAfflMtfeO");
      if (offset) url.searchParams.set("offset", offset);
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(`Airtable returned ${response.status}`);
      const data = await response.json();
      records.push(...(data.records ?? []));
      offset = data.offset;
    } while (offset);

    const publicRecords = records.map(({ id, fields = {} }) => {
      const attachments = Array.isArray(fields.Attachments) ? fields.Attachments : [];
      return {
        id,
        fields: {
          title: value(fields, "Name"),
          type: selectValue(fields["مقصد"] ?? fields["برای"]),
          location: value(fields, "موقعیت"),
          price: value(fields, "قیمت (دالر)"),
          rooms: value(fields, "تعداد اتاق‌ها"),
          area: value(fields, "مساحت(متر مربع)"),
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
          whatsappMessage: `سلام، درباره ${value(fields, "Name") || "این ملک"} معلومات بیشتر می‌خواهم.`,
          featured: false,
        },
      };
    });

    return Response.json({ records: publicRecords }, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Airtable catalog error", error);
    return Response.json({ error: "ارتباط با دیتابیس املاک برقرار نشد." }, { status: 502 });
  }
}
