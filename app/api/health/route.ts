import {NextResponse} from "next/server";import {db,logError} from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(){const t=Date.now();try{const d=await db();await d.command({ping:1});
const[students,attendance,users]=await Promise.all([d.collection("students").countDocuments(),d.collection("attendance").countDocuments(),d.collection("users").countDocuments()]);
return NextResponse.json({status:"ok",version:"6.0.0",db:"connected",counts:{students,attendance,users},uptimeSec:Math.round(process.uptime()),responseMs:Date.now()-t,time:new Date().toISOString()})}
catch(e:any){await logError("health",e);return NextResponse.json({status:"error",db:"unreachable",error:e.message,time:new Date().toISOString()},{status:503})}}
