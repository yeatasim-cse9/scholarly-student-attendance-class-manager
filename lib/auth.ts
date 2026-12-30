import {SignJWT,jwtVerify} from "jose";import {cookies} from "next/headers";
const s=()=>new TextEncoder().encode(process.env.AUTH_SECRET||"dev-only-change-me");
export type Role="admin"|"teacher";
export async function login(email:string,role:Role="admin",name=""){const t=await new SignJWT({email,role,name}).setProtectedHeader({alg:"HS256"}).setExpirationTime("30d").sign(s());(await cookies()).set("session",t,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:2592000})}
export async function user():Promise<{email:string,role:Role,name:string}|null>{try{const t=(await cookies()).get("session")?.value;if(!t)return null;const {payload}=await jwtVerify(t,s());return{email:String(payload.email),role:(payload.role==="teacher"?"teacher":"admin"),name:String(payload.name||"")}}catch{return null}}
