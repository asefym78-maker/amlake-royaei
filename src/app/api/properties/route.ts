export const dynamic = "force-dynamic";

type AirtableRecord = { id: string; fields?: Record<string, any> };

export async function GET() {
  const token = process.env.AIRTABLE_PAT;
  const base = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_ID;
  if (!token || !base || !table) {
    return Response.json({ properties: [], error: "تنظیمات اتصال به Airtable کامل نیست." }, { status: 503 });
  }

  try {
    const records: AirtableRecord[] = [];
    let offset: string | undefined;
    do {
      const url = new URL("https://api.airtable.com/v0/" + base + "/" + encodeURIComponent(table));
      url.searchParams.set("pageSize", "100");
      if (offset) url.searchParams.set("offset", offset);
      const res = await fetch(url.toString(), {
        headers: { Authorization: "Bearer " + token },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Airtable request failed: " + res.status);
      const data = await res.json();
      records.push(...(data.records || []));
      offset = data.offset;
    } while (offset);

    const properties = records.map(({ id, fields = {} }) => {
      const attachments = Array.isArray(fields["Attachments"]) ? fields["Attachments"] : [];
      return {
        id,
        name: fields["Name"] || "",
        location: fields["موقعیت"] || "",
        address: fields["موقعیت"] || "",
        price: fields["قیمت (دالر)"] || "",
        rooms: fields["تعداد اتاق‌ها"] ?? "",
        area: fields["مساحت اپارتمان (متر مربع)"] ?? "",
        status: fields["وضعیت"] || "",
        phone: fields["شماره تماس (واتساپ)"] || "",
        images: attachments.map((file: { url?: string }) => file.url).filter(Boolean),
        video: fields["لینک ویدیو"] || "",
        features: fields["ویژگی‌های خاص"] || "",
        deed: fields["نوع قباله"] || "",
        floor: fields["منزل اپارتمان"] || "",
        buildingUnits: fields["منازل مجموعی ساختمان"] ?? "",
        landArea: fields["مساحت زمین (بسوه)"] ?? "",
        builtArea: fields["مساحت اعمار شده (بسوه)"] ?? "",
        parking: fields["پارکینگ"]?.name || fields["پارکینگ"] || "",
        lift: fields["لفت"]?.name || fields["لفت"] || "",
        heating: fields["مرکزگرمی"]?.name || fields["مرکزگرمی"] || "",
        water: fields["آب شیرین"]?.name || fields["آب شیرین"] || "",
        number: fields["نمره"] || "",
        notes: fields["Notes"] || "",
      };
    });
    return Response.json({ properties }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ properties: [], error: "دریافت معلومات از Airtable ناموفق بود. تنظیمات دسترسی را بررسی کنید." }, { status: 502 });
  }
}
