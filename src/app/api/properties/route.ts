export const dynamic = "force-dynamic";
type Field = Record<string, any>;
export async function GET() {
  const token=process.env.AIRTABLE_PAT;
  const base=process.env.AIRTABLE_BASE_ID;
  const table=process.env.AIRTABLE_TABLE_ID;
  if(!token||!base||!table) return Response.json({properties:[],error:"Airtable configuration missing"},{status:200});
  try {
    const url="https://api.airtable.com/v0/"+base+"/"+encodeURIComponent(table);
    const res=await fetch(url,{headers:{Authorization:"Bearer "+token},cache:"no-store"});
    if(!res.ok) throw new Error("Airtable request failed: "+res.status);
    const data=await res.json();
    const properties=(data.records||[]).map((r:any)=>{
      const f:Field=r.fields||{};
      const pick=(...keys:string[])=>{for(const k of keys){if(f[k]!==undefined&&f[k]!==null)return f[k]}return ""};
      const attachments=pick("تصویر","عکس","Images","Image","تصاویر");
      const image=Array.isArray(attachments)&&attachments[0]?.url?attachments[0].url:"";
      return {id:r.id,name:pick("نام ملک","عنوان","Name","Property Name","نام"),location:pick("موقعیت","آدرس","Location"),price:pick("قیمت","Price"),rooms:pick("اتاق","تعداد اتاق","Rooms"),area:pick("مساحت","متراژ","Area"),status:pick("وضعیت","Status"),phone:pick("شماره تماس","تلفن","Phone"),image};
    });
    return Response.json({properties});
  } catch(e) { return Response.json({properties:[],error:"Unable to load properties"},{status:200}); }
}