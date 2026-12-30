import { getPublicProperties } from "../../../lib/airtable";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const records = await getPublicProperties();

    return Response.json({ records }, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Airtable catalog error", error);
    const message = error instanceof Error ? error.message : "Unknown Airtable error";
    const status = message.includes("تنظیمات اتصال") ? 503 : 502;

    return Response.json(
      { error: status === 503 ? message : "ارتباط با دیتابیس املاک برقرار نشد." },
      { status },
    );
  }
}
