import {NextResponse} from "next/server";import {ObjectId} from "mongodb";import {db,audit,logError} from "@/lib/db";import {user} from "@/lib/auth";import {validBackup} from "@/lib/logic";
async function admin(){const u=await user();return u?.role==="admin"?u:null}
export async function GET(){const u=await admin();if(!u)return NextResponse.json({error:"Admin only"},{status:403});
try{const d=await db();const[students,attendance,announcements,settings]=await Promise.all([d.collection("students").find().toArray(),d.collection("attendance").find().toArray(),d.collection("announcements").find().toArray(),d.collection("settings").findOne({_id:"main" as any})]);
await audit(u.email,"backup_export",students.length+" students");
return new NextResponse(JSON.stringify({app:"k1-academy",version:3,exportedAt:new Date().toISOString(),students,attendance,announcements,settings:settings||null},null,2),{headers:{"Content-Type":"application/json","Content-Disposition":'attachment; filename="k1-academy-backup-'+new Date().toISOString().slice(0,10)+'.json"'}})}
catch(e:any){await logError("backup_export",e);return NextResponse.json({error:e.message},{status:500})}}
export async function POST(r:Request){const u=await admin();if(!u)return NextResponse.json({error:"Admin only"},{status:403});
try{const b=await r.json();const bad=validBackup(b);if(bad)return NextResponse.json({error:bad},{status:400});
const d=await db();
// Replace mode: wipe + insert, sanitized fields only. Users/audit/errors are never restored (security).
await Promise.all(["students","attendance","announcements"].map(c=>d.collection(c).deleteMany({})));
if(b.students.length)await d.collection("students").insertMany(b.students.map((s:any)=>({name:String(s.name),roll:String(s.roll),className:s.className||"",guardianPhone:s.guardianPhone||"",createdAt:s.createdAt?new Date(s.createdAt):new Date()})));
// attendance studentId references old _ids; remap by matching exported student _id -> new roll lookup is impossible after wipe, so keep ids as strings only if student exists by exported id map
const idMap:Record<string,string>={};const fresh=await d.collection("students").find().toArray();const byRoll:Record<string,string>={};fresh.forEach((s:any)=>byRoll[s.roll]=String(s._id));(b.students||[]).forEach((s:any)=>{if(s._id&&byRoll[String(s.roll)])idMap[String(s._id)]=byRoll[String(s.roll)]});
const att=b.attendance.map((a:any)=>({studentId:idMap[String(a.studentId)]||String(a.studentId),date:a.date,status:a.status,reason:a.reason||""})).filter((a:any)=>Object.values(idMap).includes(a.studentId));
if(att.length)await d.collection("attendance").insertMany(att);
if(b.announcements.length)await d.collection("announcements").insertMany(b.announcements.map((a:any)=>({title:String(a.title||""),body:a.body||"",pinned:!!a.pinned,createdAt:a.createdAt?new Date(a.createdAt):new Date()})));
if(b.settings)await d.collection("settings").updateOne({_id:"main" as any},{$set:{schoolName:b.settings.schoolName||"K1 Academy",holidays:b.settings.holidays||[],academicYear:b.settings.academicYear||""}},{upsert:true});
await audit(u.email,"backup_restore",b.students.length+" students, "+att.length+" attendance");
return NextResponse.json({ok:true,students:b.students.length,attendance:att.length,announcements:b.announcements.length})}
catch(e:any){await logError("backup_restore",e);return NextResponse.json({error:e.code===11000?"Duplicate roll/date in backup":e.message},{status:400})}}
