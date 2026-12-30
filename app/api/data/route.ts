import {NextResponse} from "next/server";import {ObjectId} from "mongodb";import bcrypt from "bcryptjs";import {db,audit,logError} from "@/lib/db";import {user} from "@/lib/auth";import {validPhone,isFuture,validEmail} from "@/lib/logic";
const err=(m:string,s=400)=>NextResponse.json({error:m},{status:s});
export async function GET(){const me=await user();if(!me)return err("login",401);
try{const d=await db();const admin=me.role==="admin";
const[students,attendance,announcements,settings,users,auditLogs,errors]=await Promise.all([
d.collection("students").find().sort({roll:1}).toArray(),
d.collection("attendance").find().sort({date:-1}).limit(5000).toArray(),
d.collection("announcements").find().sort({pinned:-1,createdAt:-1}).toArray(),
d.collection("settings").findOne({_id:"main" as any}),
admin?d.collection("users").find({},{projection:{passwordHash:0}}).sort({createdAt:1}).toArray():Promise.resolve([]),
admin?d.collection("audit_logs").find().sort({createdAt:-1}).limit(200).toArray():Promise.resolve([]),
admin?d.collection("error_logs").find().sort({createdAt:-1}).limit(50).toArray():Promise.resolve([])]);
return NextResponse.json({me,students,attendance,announcements,settings:settings||{schoolName:"Scholarly",holidays:[],academicYear:""},users,audit:auditLogs,errors})}
catch(e:any){await logError("data_get",e);return err("Server error",500)}}
export async function POST(r:Request){const me=await user();if(!me)return err("login",401);
const b=await r.json();const d=await db();const adminOnly=["settings","createUser","deleteUser","toggleUser"];
if(adminOnly.includes(b.type)&&me.role!=="admin")return err("Admin only",403);
try{
if(b.type==="student"){if(!b.name?.trim()||!b.roll?.trim())return err("নাম ও roll আবশ্যক");if(b.guardianPhone&&!validPhone(b.guardianPhone))return err("সঠিক 11-digit mobile number দিন");await d.collection("students").insertOne({name:b.name.trim(),roll:b.roll.trim(),className:b.className||"",guardianPhone:b.guardianPhone||"",createdAt:new Date()});await audit(me.email,"student_add",b.roll+" "+b.name)}
else if(b.type==="deleteStudent"){await d.collection("students").deleteOne({_id:new ObjectId(b.id)});await d.collection("attendance").deleteMany({studentId:b.id});await audit(me.email,"student_delete",b.id)}
else if(b.type==="attendance"){if(isFuture(b.date))return err("Future date-এ attendance দেওয়া যাবে না");const s=await d.collection("settings").findOne({_id:"main" as any});if(s?.holidays?.includes(b.date))return err("এই দিন holiday");if(!["present","late","absent"].includes(b.status))return err("Status ভুল");await d.collection("attendance").updateOne({studentId:b.studentId,date:b.date},{$set:{studentId:b.studentId,date:b.date,status:b.status,reason:b.reason?.trim()||"",markedBy:me.email}},{upsert:true});await audit(me.email,"attendance",b.date+" "+b.status)}
else if(b.type==="announcement"){if(!b.title?.trim())return err("Title আবশ্যক");await d.collection("announcements").insertOne({title:b.title,body:b.body||"",pinned:!!b.pinned,createdAt:new Date(),by:me.email});await audit(me.email,"announcement_add",b.title)}
else if(b.type==="deleteAnnouncement"){await d.collection("announcements").deleteOne({_id:new ObjectId(b.id)});await audit(me.email,"announcement_delete",b.id)}
else if(b.type==="settings"){if(!b.schoolName?.trim())return err("School name আবশ্যক");await d.collection("settings").updateOne({_id:"main" as any},{$set:{schoolName:b.schoolName,holidays:Array.isArray(b.holidays)?b.holidays:[],academicYear:b.academicYear||""}},{upsert:true});await audit(me.email,"settings_update",b.schoolName)}
else if(b.type==="import"){let n=0;for(const s of b.students||[]){if(s.name&&s.roll&&(!s.guardianPhone||validPhone(s.guardianPhone))){await d.collection("students").updateOne({roll:String(s.roll)},{$set:{name:s.name,roll:String(s.roll),className:s.className||"",guardianPhone:s.guardianPhone||""}},{upsert:true});n++}}await audit(me.email,"students_import",n+" students");return NextResponse.json({ok:true,imported:n})}
else if(b.type==="createUser"){const em=String(b.email||"").trim().toLowerCase();if(!validEmail(em))return err("সঠিক email দিন");if(!b.name?.trim())return err("Name আবশ্যক");if(!b.password||b.password.length<8)return err("Password কমপক্ষে 8 character");const role=b.role==="admin"?"admin":"teacher";await d.collection("users").insertOne({email:em,name:b.name.trim(),role,passwordHash:await bcrypt.hash(b.password,12),active:true,createdAt:new Date(),createdBy:me.email});await audit(me.email,"user_create",em+" ("+role+")")}
else if(b.type==="deleteUser"){const target=await d.collection("users").findOne({_id:new ObjectId(b.id)});if(!target)return err("User নেই");if(target.email===me.email)return err("নিজেকে delete করা যাবে না");await d.collection("users").deleteOne({_id:target._id});await audit(me.email,"user_delete",target.email)}
else if(b.type==="toggleUser"){const target=await d.collection("users").findOne({_id:new ObjectId(b.id)});if(!target)return err("User নেই");if(target.email===me.email)return err("নিজেকে disable করা যাবে না");await d.collection("users").updateOne({_id:target._id},{$set:{active:target.active===false}});await audit(me.email,"user_toggle",target.email)}
else if(b.type==="changePassword"){if(!b.newPassword||b.newPassword.length<8)return err("নতুন password কমপক্ষে 8 character");const u=await d.collection("users").findOne({email:me.email});const hash=u?.passwordHash||process.env.TEACHER_PASSWORD_HASH;if(!hash||!await bcrypt.compare(b.currentPassword||"",hash))return err("বর্তমান password ভুল");const newHash=await bcrypt.hash(b.newPassword,12);if(u)await d.collection("users").updateOne({_id:u._id},{$set:{passwordHash:newHash}});else await d.collection("users").insertOne({email:me.email,name:process.env.TEACHER_NAME||"Admin",role:"admin",passwordHash:newHash,active:true,createdAt:new Date()});await audit(me.email,"password_change")}
else return err("Unknown action");
return NextResponse.json({ok:true})}catch(e:any){await logError("data_post:"+b.type,e);return err(e.code===11000?"আগেই আছে (duplicate roll/email)":e.message)}}
