import {MongoClient,Db} from "mongodb";let c:MongoClient|undefined;let indexed=false;
export async function db():Promise<Db>{if(!process.env.MONGODB_URI)throw new Error("MONGODB_URI missing");c??=new MongoClient(process.env.MONGODB_URI);await c.connect();const d=c.db("scholarly");
if(!indexed){indexed=true;await Promise.all([d.collection("students").createIndex({roll:1},{unique:true}),d.collection("attendance").createIndex({studentId:1,date:1},{unique:true}),d.collection("announcements").createIndex({createdAt:-1}),d.collection("users").createIndex({email:1},{unique:true}),d.collection("audit_logs").createIndex({createdAt:-1}),d.collection("error_logs").createIndex({createdAt:-1})]).catch(()=>{indexed=false})}
return d}
export async function audit(actor:string,action:string,detail=""){try{const d=await db();await d.collection("audit_logs").insertOne({actor,action,detail,createdAt:new Date()})}catch(e){console.error("audit failed",e)}}
export async function logError(where:string,e:any){console.error(where,e);try{const d=await db();await d.collection("error_logs").insertOne({where,message:String(e?.message||e),stack:String(e?.stack||"").slice(0,2000),createdAt:new Date()})}catch{}}
