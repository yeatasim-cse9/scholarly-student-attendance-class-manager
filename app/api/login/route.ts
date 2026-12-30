import {NextResponse} from "next/server";import bcrypt from "bcryptjs";import {login} from "@/lib/auth";import {db,audit,logError} from "@/lib/db";import {validEmail} from "@/lib/logic";
export async function POST(r:Request){try{const{email,password}=await r.json();const em=String(email||"").trim().toLowerCase();
if(!validEmail(em))return NextResponse.json({error:"সঠিক email দিন"},{status:400});
const d=await db();let u:any=await d.collection("users").findOne({email:em});
// First run: seed admin from env so existing deployment keeps working
if(!u&&em===String(process.env.TEACHER_EMAIL||"").toLowerCase()&&process.env.TEACHER_PASSWORD_HASH){await d.collection("users").insertOne({email:em,name:process.env.TEACHER_NAME||"Admin",role:"admin",passwordHash:process.env.TEACHER_PASSWORD_HASH,active:true,createdAt:new Date()});u=await d.collection("users").findOne({email:em})}
const ok=u&&u.active!==false&&await bcrypt.compare(password||"",u.passwordHash);
if(!ok){await audit(em,"login_failed");return NextResponse.json({error:"Email বা password ভুল"},{status:401})}
await login(em,u.role==="teacher"?"teacher":"admin",u.name||"");await audit(em,"login");
return NextResponse.json({ok:true,role:u.role})}catch(e:any){await logError("login",e);return NextResponse.json({error:"Server error"},{status:500})}}
