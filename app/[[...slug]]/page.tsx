"use client";import {useEffect,useState} from "react";import {usePathname} from "next/navigation";

/* ---------- SVG icons (stroke, lucide-style) ---------- */
const P:Record<string,string> = {
cap:"M2 9l10-5 10 5-10 5L2 9z M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5 M22 9v5",
home:"M3 10.5L12 3l9 7.5 M5 9.5V21h14V9.5 M9.5 21v-6h5v6",
grid:"M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8",
cal:"M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M3 10h18 M8 3v4 M16 3v4 M9 16l2 2 4-4",
mega:"M3 11l14-6v14L3 13v-2z M11.6 16.8a3 3 0 1 1-5.8-1.6",
chart:"M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
shield:"M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6l8-3z M9 12l2 2 4-4",
list:"M8 6h13 M8 12h13 M8 18h13 M3.5 6h.01 M3.5 12h.01 M3.5 18h.01",
monitor:"M3 4h18v12H3z M8 20h8 M12 16v4",
gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.07-.4.1-.8.1-1.2z",
help:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3 M12 17h.01",
search:"M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
bell:"M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M10.3 21a2 2 0 0 0 3.4 0",
moon:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
plus:"M12 5v14 M5 12h14",
down:"M12 3v12 M6 11l6 6 6-6 M4 21h16",
chev:"M9 6l6 6-6 6",
eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
mail:"M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M3 7l9 6 9-6",
check:"M4 12.5l5 5L20 6.5",
x:"M6 6l12 12 M18 6L6 18",
alert:"M12 4L2 20h20L12 4z M12 10v4 M12 17.5h.01",
dots:"M5 12h.01 M12 12h.01 M19 12h.01",
filter:"M4 5h16 M7 12h10 M10 19h4",
refresh:"M21 12a9 9 0 1 1-2.6-6.4 M21 3v6h-6",
out:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
db:"M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3z M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
folder:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z",
clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
trend:"M3 17l6-6 4 4 8-8 M15 7h6v6",
};
const Ic=({n,s=19,w=1.8}:{n:string,s?:number,w?:number})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}>{P[n].split(" M").map((d,i)=><path key={i} d={(i?"M":"")+d}/>)}</svg>;

const groups:[string,[string,string,string][]][]=[
["OVERVIEW",[["/","grid","Dashboard"]]],
["ACADEMICS",[["/students","users","Students"],["/attendance","cal","Attendance"],["/announcements","mega","Announcements"],["/reports","chart","Reports"]]],
["ADMINISTRATION",[["/users","users","Users"],["/audit","list","Audit Log"],["/system","monitor","System"]]],
["SUPPORT",[["/settings","gear","Settings"],["/help","help","Help & Support"]]]];
const nav=groups.flatMap(g=>g[1]);
const ini=(n:string)=>(n||"?").trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase();
const AVC=[["#e6f4ea","#1e7d4f"],["#fdeeda","#b26a00"],["#e3ecfd","#2b5cb8"],["#fde8e8","#c0392b"],["#efe6fb","#7d3fc9"],["#e0f2f1","#00796b"],["#f3e8ee","#ad3a6b"],["#e8eef3","#456"]];
const avc=(n:string)=>AVC[[...(n||"x")].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length];
const Av=({n,s=40}:{n:string,s?:number})=>{const[bg,fg]=avc(n);return <span className="avatar" style={{width:s,height:s,background:bg,color:fg,fontSize:s*0.36}}>{ini(n)}</span>};

const css=`
:root{--canvas:#f4f7f5;--card:#fff;--ink:#15211d;--ink2:#3d4f48;--muted:#71837c;--border:#e2eae6;--border2:#d7e3de;--green:#059669;--green2:#0aa06f;--greenD:#047857;--mint:#e7f6ee;--side:#062a25;--side2:#073a33}
[data-theme=dark]{--canvas:#0b1512;--card:#12211c;--ink:#e8f2ee;--ink2:#c3d5cd;--muted:#8fa69d;--border:#1e332b;--border2:#27443a;--mint:#123528}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:Inter,'Noto Sans Bengali',system-ui,-apple-system,sans-serif;background:var(--canvas);color:var(--ink);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}button{cursor:pointer;border:0;border-radius:9px;padding:10px 16px;font-weight:600;font-size:14px;background:linear-gradient(180deg,var(--green2),var(--green));color:#fff;font-family:inherit;display:inline-flex;align-items:center;gap:7px;justify-content:center;transition:.18s;box-shadow:0 1px 2px #063a3522}
button:hover{filter:brightness(1.06);transform:translateY(-1px)}button:active{transform:scale(.98)}
button.ghost{background:var(--card);color:var(--ink2);border:1px solid var(--border2);box-shadow:none}button.ghost:hover{background:var(--mint)}
button.danger{background:#fff1f2;color:#be123c;border:1px solid #fecdd3;box-shadow:none}button.small{padding:7px 12px;font-size:13px;border-radius:8px}
input,select,textarea{display:block;width:100%;padding:10px 13px;border:1px solid var(--border2);border-radius:9px;font-size:14px;background:var(--card);color:var(--ink);font-family:inherit;transition:.18s}
input::placeholder,textarea::placeholder{color:#9db0a8}
input:focus,select:focus,textarea:focus{outline:none;border-color:#10b981;box-shadow:0 0 0 3px #a7f3d055}
label{font-weight:600;font-size:13px;color:var(--ink2);display:block}
label input,label select,label textarea{margin-top:6px;font-weight:400}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pulse{0%{box-shadow:0 0 0 0 #10b98166}70%{box-shadow:0 0 0 7px transparent}100%{box-shadow:0 0 0 0 transparent}}
@keyframes grow{from{width:0}}@keyframes draw{from{stroke-dashoffset:1400}to{stroke-dashoffset:0}}
@keyframes sheetUp{from{transform:translateY(100%)}to{transform:none}}
.anim{animation:rise .5s cubic-bezier(.22,1,.36,1) both}.d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.15s}.d4{animation-delay:.2s}
.shell{display:flex;min-height:100dvh;background:var(--canvas)}
/* sidebar */
aside{width:234px;flex-shrink:0;background:linear-gradient(180deg,var(--side),var(--side2) 70%,#074036);color:#c9e2d9;padding:18px 14px 14px;position:sticky;top:0;height:100dvh;overflow:auto;display:flex;flex-direction:column;scrollbar-width:none}
aside::-webkit-scrollbar{display:none}
.brand{display:flex;gap:10px;align-items:center;padding:2px 6px 16px}
.brand .ic{width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,#12b981,#059669);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 6px 14px #0005}
.brand b{color:#fff;font-size:16.5px;display:block;line-height:1.15}.brand span{font-size:11px;opacity:.7}
.glabel{font-size:10px;letter-spacing:.15em;opacity:.5;margin:16px 10px 5px;font-weight:700}
aside nav a{display:flex;gap:11px;align-items:center;padding:9px 11px;border-radius:9px;margin:1px 0;font-weight:500;font-size:14px;opacity:.9;transition:.18s}
aside nav a:hover{background:#ffffff12;opacity:1}
aside nav a.on{background:linear-gradient(90deg,#059669,#0aa06f);color:#fff;opacity:1;font-weight:600;box-shadow:0 6px 16px #0006}
aside nav a.on::after{content:"";margin-left:auto;width:7px;height:7px;border-radius:50%;background:#a7f3d0;animation:pulse 2s infinite}
.me{min-width:0;margin-top:auto;background:#ffffff10;border:1px solid #ffffff1f;border-radius:13px;padding:11px 12px;display:flex;gap:10px;align-items:center;font-size:11.5px;overflow:hidden}
.me b{color:#fff;font-size:13px}.me>div{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.me button{background:none;box-shadow:none;padding:5px;color:#c9e2d9;margin-left:auto}
.avatar{border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}
.me .avatar{background:linear-gradient(135deg,#34d399,#059669);color:#fff}
/* main */
main{flex:1;min-width:0;width:100%}
.wrap{padding:0 28px 44px;max-width:1340px;margin:0 auto}
.top{display:flex;align-items:center;gap:14px;padding:13px 28px;background:var(--card);border-bottom:1px solid var(--border);font-size:13px;color:var(--muted);position:sticky;top:0;z-index:20}
.top b{color:var(--ink);font-weight:600}.top .sp{flex:1}
.search{width:300px;position:relative;color:var(--muted)}.search input{padding:9px 13px 9px 37px;background:var(--canvas)}
.search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%)}
.datechip{display:inline-flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--border2);border-radius:9px;padding:9px 13px;font-weight:600;color:var(--ink2);white-space:nowrap}
.iconbtn{position:relative;background:none;border:0;box-shadow:none;color:var(--ink2);padding:8px;border-radius:9px}
.iconbtn:hover{background:var(--mint);transform:none;filter:none}
.iconbtn .bdg{position:absolute;top:6px;right:7px;width:8px;height:8px;border-radius:50%;background:#10b981;border:2px solid var(--card)}
h1{font-size:26px;margin:0;letter-spacing:-.02em;font-weight:800}h2{font-size:16.5px;margin:0;font-weight:700}
.sub{color:var(--muted);font-size:13px;margin:4px 0 0}
.head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin:24px 0 18px}.head .sp{flex:1}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px;margin:14px 0;box-shadow:0 1px 3px #063a350a;transition:.22s}
.card:hover{box-shadow:0 8px 24px #063a3512}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.grid2{display:grid;grid-template-columns:1.72fr 1fr;gap:16px;align-items:start}.gridA{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
.stat{background:var(--card);border:1px solid var(--border);border-top:3px solid #10b981;border-radius:13px;padding:17px 18px;position:relative;transition:.22s;box-shadow:0 1px 3px #063a350a}
.stat:hover{transform:translateY(-2px);box-shadow:0 12px 26px #063a3514}
.stat .lab{font-size:13px;color:var(--ink2);font-weight:500}.stat b{font-size:30px;display:block;margin:5px 0 3px;letter-spacing:-.02em;font-weight:800}
.stat small{color:var(--muted);font-size:12px}.stat .up{color:var(--greenD);font-weight:600;background:var(--mint);padding:2px 8px;border-radius:99px;font-size:11.5px}
.stat .ic{position:absolute;right:16px;top:18px;width:42px;height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center}
.pill{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-weight:600;font-size:12px;white-space:nowrap}
.present{background:#dcfce7;color:#15803d}.late{background:#fef3c7;color:#b45309}.absent{background:#ffe4e6;color:#be123c}
.unmarked{background:#eef2f1;color:#64756f}.blue{background:#e0f2fe;color:#0369a1}.purple{background:#f3e8ff;color:#7e22ce}
[data-theme=dark] .present{background:#14532d;color:#86efac}[data-theme=dark] .late{background:#451a03;color:#fcd34d}[data-theme=dark] .absent{background:#4c0519;color:#fda4af}[data-theme=dark] .unmarked{background:#1e332b;color:#a7bcb2}[data-theme=dark] .blue{background:#082f49;color:#7dd3fc}[data-theme=dark] .purple{background:#3b0764;color:#d8b4fe}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);padding:11px 14px;border-bottom:1px solid var(--border);font-weight:600;white-space:nowrap}
td{padding:12px 14px;border-bottom:1px solid var(--border);vertical-align:middle}
tbody tr{transition:.15s}tbody tr:hover{background:var(--mint)}tbody tr:last-child td{border-bottom:0}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.grow{flex:1;min-width:140px}
.muted{color:var(--muted);font-size:13px}.err{background:#fff1f2;color:#be123c;padding:12px 16px;border-radius:12px;font-weight:600;border:1px solid #fecdd3;margin:14px 0}
.seg{display:inline-flex;background:#eef2f0;border:1px solid var(--border);border-radius:10px;padding:3px;gap:2px}
[data-theme=dark] .seg{background:#0b1512}
.seg button{background:transparent;color:var(--ink2);padding:7px 15px;border-radius:8px;box-shadow:none;font-weight:600}
.seg button:hover{transform:none;filter:none;background:#ffffff88}
.seg button.sel-present{background:linear-gradient(180deg,#0aa06f,#059669);color:#fff}
.seg button.sel-late{background:linear-gradient(180deg,#e08a00,#d97706);color:#fff}
.seg button.sel-absent{background:linear-gradient(180deg,#f43f5e,#e11d48);color:#fff}
.bar{height:9px;background:var(--border);border-radius:99px;overflow:hidden}.bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#059669,#34d399);animation:grow 1s cubic-bezier(.22,1,.36,1)}
.empty{text-align:center;padding:40px 20px;color:var(--muted)}.empty .big{color:var(--green);display:flex;justify-content:center;margin-bottom:10px}
.chips{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:14px 0}
.chipbtn{background:var(--card);border:1px solid var(--border2);color:var(--ink2);border-radius:9px;padding:8px 15px;font-weight:600;box-shadow:none}
.chipbtn:hover{background:var(--mint);transform:none;filter:none}
.chipbtn.on{background:var(--mint);border-color:#a7d8c2;color:var(--greenD)}
.tabs{display:flex;background:#e9f0ec;border-radius:11px;padding:4px;gap:2px}
[data-theme=dark] .tabs{background:#0b1512}
.tabs button{flex:1;background:transparent;color:var(--ink2);box-shadow:none;padding:9px 14px;border-radius:8px}
.tabs button:hover{transform:none;filter:none}
.tabs button.on{background:#0a2e28;color:#fff}
.switch{position:relative;width:46px;height:26px;flex-shrink:0;cursor:pointer}
.switch input{opacity:0;width:0;height:0;position:absolute}
.switch i{position:absolute;inset:0;background:#cfdcd6;border-radius:99px;transition:.2s}
.switch i::after{content:"";position:absolute;width:20px;height:20px;border-radius:50%;background:#fff;top:3px;left:3px;transition:.2s;box-shadow:0 1px 4px #0003}
.switch input:checked+i{background:var(--green)}.switch input:checked+i::after{left:23px}
details{border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin:10px 0;background:var(--card)}
summary{font-weight:600;cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px}
summary::-webkit-details-marker{display:none}summary .chev{margin-left:auto;color:var(--muted);transition:.2s}details[open ] summary .chev{transform:rotate(90deg)}
/* login */
.loginWrap{min-height:100dvh;display:flex;flex-direction:column;color:#d7ece6;position:relative;overflow:hidden;background:radial-gradient(720px 440px at 80% 30%,#0d94884d,transparent 65%),radial-gradient(580px 400px at 15% 75%,#05966940,transparent 65%),linear-gradient(160deg,#04211f,#063a35 55%,#04211f)}
.loginWrap::before{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff07 1px,transparent 1px),linear-gradient(90deg,#ffffff07 1px,transparent 1px);background-size:54px 54px}
.ltop{position:relative;display:flex;justify-content:space-between;align-items:center;padding:16px 26px;border-bottom:1px solid #ffffff1a;font-size:13px}
.lchip{border:1px solid #ffffff33;border-radius:8px;padding:6px 12px;font-weight:700;letter-spacing:.09em;color:#fff;font-size:12px;display:inline-flex;align-items:center;gap:8px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34d399;animation:pulse 2s infinite}
.lmid{position:relative;flex:1;display:flex;align-items:center;justify-content:center;padding:28px 18px}
.login{background:linear-gradient(180deg,#fff,#f4f9f6);color:#15211d;border-radius:22px;padding:34px 36px 26px;width:100%;max-width:432px;box-shadow:0 30px 70px #000a,0 0 0 7px #ffffff12;text-align:center}
.login .badge{width:80px;height:80px;border-radius:50%;border:2px solid #b9e8d2;background:#ecfdf5;color:var(--greenD);display:flex;align-items:center;justify-content:center;margin:0 auto 15px;animation:float 4s ease-in-out infinite}
.login h1{font-size:30px}.login .tag{display:inline-block;background:#d9f2e4;color:var(--greenD);font-size:10px;font-weight:700;letter-spacing:.13em;padding:4px 13px;border-radius:999px;margin:10px 0 20px}
.login h2{font-size:17px}.login form{text-align:left;margin-top:18px}
.login label{margin-bottom:14px}.login input{padding:12px 13px 12px 40px;margin-top:6px}
.field{display:block;position:relative}.field>svg{position:absolute;left:13px;top:calc(50% + 3px);transform:translateY(-50%);color:#8aa39a;pointer-events:none}
.field .eye{position:absolute;right:6px;top:calc(50% + 3px);transform:translateY(-50%);background:none;box-shadow:none;color:#8aa39a;padding:7px}
.field .eye:hover{transform:translateY(-50%);filter:none}
.login .go{width:100%;padding:14px;font-size:15px;border-radius:11px;position:relative}
.login .go svg{position:absolute;right:16px}
.lfoot{position:relative;text-align:center;padding:15px;font-size:12px;opacity:.65;border-top:1px solid #ffffff1a}
.check{display:inline-flex;gap:8px;align-items:center;font-weight:500;cursor:pointer}
.check input{width:18px;height:18px;accent-color:var(--green);margin:0;padding:0}
/* mobile chrome */
.mtop,.mtitle,.bottomnav,.mOnly,.mInline{display:none!important}
.sheetWrap{display:none}
@media(max-width:1023px){
aside,.top .search,.top .datechip,.top .crumb,.dOnly{display:none!important}
.mOnly{display:block!important}
.wrap{padding:0 16px 104px}
.top{padding:10px 16px}
.mtop{display:flex!important;align-items:center;gap:9px}
.mtop .cap{color:var(--greenD);display:flex}.mtop b{font-size:16px}
.mtop .pill{background:var(--mint);color:var(--greenD)}
.mtitle{display:block!important;text-align:center;font-weight:600;font-size:15px;padding:11px;background:var(--card);border-bottom:1px solid var(--border)}
h1{font-size:23px}.head{margin:18px 0 14px}
.grid{grid-template-columns:1fr 1fr;gap:12px}.grid3{grid-template-columns:repeat(3,1fr);gap:10px}
.grid2,.gridA{grid-template-columns:1fr}
.stat{padding:15px 16px;border-top:1px solid var(--border);border-top-color:var(--border)!important}
.mInline{display:inline!important}
.mHead{flex-wrap:nowrap;align-items:center}.mHead .sub{display:none}.mHead h1{font-size:21px;white-space:nowrap}.mHead button{white-space:nowrap}.stat b{font-size:25px}.stat .ic{display:none}
.card{border-radius:16px;padding:17px}
table.tbl{display:none}
.mcard{background:var(--card);border:1px solid var(--border);border-radius:15px;padding:15px 16px;margin:11px 0;box-shadow:0 1px 3px #063a350a}
.bottomnav{display:flex!important;position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--border);z-index:60;padding:7px 6px calc(7px + env(safe-area-inset-bottom));box-shadow:0 -6px 24px #063a3512}
.bottomnav a,.bottomnav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--muted);font-size:11px;font-weight:500;padding:5px 2px;border-radius:10px;background:none;box-shadow:none;position:relative}
.bottomnav a.on,.bottomnav button.on{color:var(--greenD);font-weight:700}
.bottomnav a.on::after,.bottomnav button.on::after{content:"";width:5px;height:5px;border-radius:50%;background:var(--green);position:absolute;bottom:-1px}
.bottomnav .moreIc{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.bottomnav button.on .moreIc{background:var(--green);color:#fff}
.sheetWrap{display:block;position:fixed;inset:0;background:#04211f88;z-index:70}
.sheet{position:absolute;left:0;right:0;bottom:0;background:var(--card);border-radius:22px 22px 0 0;padding:14px 18px calc(20px + env(safe-area-inset-bottom));animation:sheetUp .32s cubic-bezier(.22,1,.36,1)}
.sheet .grab{width:42px;height:5px;border-radius:99px;background:var(--border2);margin:0 auto 14px}
.sheet a,.sheet button.link{display:flex;gap:13px;align-items:center;width:100%;padding:13px 10px;font-size:15px;font-weight:600;color:var(--ink);background:none;box-shadow:none;border-radius:11px;text-align:left}
.sheet a:hover,.sheet button.link:hover{background:var(--mint);transform:none;filter:none}
.seg.full{display:flex;width:100%}.seg.full button{flex:1;padding:10px 6px}
.login{padding:30px 24px 22px;border-radius:20px}.ltop{display:none}
}
@media(max-width:400px){.stat b{font-size:22px}.grid3 .stat b{font-size:19px}h1{font-size:21px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export default function Page(){
const path=usePathname();
const[data,setData]=useState<any>(null);const[err,setErr]=useState("");const[q,setQ]=useState("");
const[form,setForm]=useState<any>({});const[date,setDate]=useState(new Date().toISOString().slice(0,10));
const[health,setHealth]=useState<any>(null);const[showPw,setShowPw]=useState(false);
const[dark,setDark]=useState(false);const[more,setMore]=useState(false);
const[annTab,setAnnTab]=useState("All");const[auditTab,setAuditTab]=useState("All");
const[cls,setCls]=useState("All");const[forgot,setForgot]=useState(false);
useEffect(()=>{const t=localStorage.getItem("scholarly-theme");if(t==="dark")setDark(true)},[]);
useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";localStorage.setItem("scholarly-theme",dark?"dark":"light")},[dark]);
useEffect(()=>{if(path==="/system")fetch("/api/health").then(r=>r.json()).then(setHealth).catch(()=>setHealth({status:"error"}))},[path]);
async function load(){const r=await fetch("/api/data");if(r.status===401){setData({login:true});return}setData(await r.json())}
useEffect(()=>{load()},[]);
async function post(b:any){const r=await fetch("/api/data",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});const j=await r.json();if(!r.ok)setErr(j.error||"Error");else{setErr("");load()}return r.ok}
async function logout(){await fetch("/api/logout",{method:"POST"});setMore(false);setData({login:true})}
const dl=(name:string,text:string)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/csv"}));a.download=name;a.click()};

if(!data)return <div style={{minHeight:"100dvh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,background:"#063a35",color:"#d7ece6",fontFamily:"Inter,sans-serif"}}><style>{css}</style><span style={{color:"#34d399",animation:"float 1.6s ease-in-out infinite"}}><Ic n="cap" s={52} w={1.4}/></span><b>K1 Academy — Scholarly</b><span style={{opacity:.7,fontSize:13}}>Loading…</span></div>;

if(data.login)return <div className="loginWrap"><style>{css}</style>
<div className="ltop"><span className="lchip"><span className="dot"/>SCHOLARLY</span>
<span><b style={{color:"#fff"}}>EN</b> &nbsp;|&nbsp; বাংলা &nbsp;&nbsp;&nbsp;<span className="dot"/> Operational</span></div>
<div className="lmid"><div className="login anim"><div className="badge"><Ic n="cap" s={40} w={1.5}/></div>
<h1>K1 Academy</h1><span className="tag">SCHOLARLY ATTENDANCE PORTAL</span>
<h2>Teacher sign in</h2><p className="sub">Access your classroom attendance &amp; analytics</p>
{err&&<p role="alert" className="err">{err}</p>}
<form onSubmit={async e=>{e.preventDefault();const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});if(r.ok){setErr("");load()}else setErr((await r.json()).error)}}>
<label>Email Address<span className="field"><Ic n="mail" s={17}/><input required type="email" placeholder="teacher@k1academy.edu" autoComplete="email" onChange={e=>setForm({...form,email:e.target.value})}/></span></label>
<label><span className="row" style={{justifyContent:"space-between"}}>Password<a href="#" onClick={e=>{e.preventDefault();setForgot(!forgot)}} style={{color:"#059669",fontWeight:600,fontSize:13}}>Forgot password?</a></span>
<span className="field"><input required type={showPw?"text":"password"} placeholder="••••••••••" autoComplete="current-password" style={{paddingLeft:13,paddingRight:44}} onChange={e=>setForm({...form,password:e.target.value})}/>
<button type="button" className="eye" aria-label="Show password" onClick={()=>setShowPw(!showPw)}><Ic n="eye" s={18}/></button></span></label>
{forgot&&<p className="muted" style={{margin:"-6px 0 12px"}}>Password reset-এর জন্য Admin-এর সাথে যোগাযোগ করুন।</p>}
<div style={{margin:"2px 0 16px"}}><label className="check"><input type="checkbox" defaultChecked/> Remember me</label></div>
<button className="go">Login to Dashboard<Ic n="chev" s={18}/></button></form>
<p className="muted" style={{marginTop:20,borderTop:"1px solid #e6efec",paddingTop:16}}>Academic Year 2026–2027 &nbsp;•&nbsp; K1 Academy &nbsp;•&nbsp; স্বাগতম</p>
</div></div>
<div className="lfoot">© {new Date().getFullYear()} Scholarly. All rights reserved. Secure SSL Encryption</div></div>;

const admin=data.me?.role==="admin";
const rec=data.attendance;
const pct=(n:number,d:number)=>d?Math.round(n/d*1000)/10+"%":"—";
const present=rec.filter((r:any)=>r.status==="present").length,late=rec.filter((r:any)=>r.status==="late").length,absent=rec.filter((r:any)=>r.status==="absent").length;
const title=nav.find(([h])=>h===path)?.[2]||"404";
const crumb=path==="/"?"Dashboard / Overview":path==="/attendance"?"Academics / Daily Attendance":path==="/users"||path==="/audit"||path==="/system"?"Administration / "+title:"Dashboard / "+title;
const today=new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const classes=[...new Set(data.students.map((s:any)=>s.className||"No class"))] as string[];
const students=data.students.filter((s:any)=>(cls==="All"||(s.className||"No class")===cls)&&(s.name+s.roll+(s.className||"")+(s.guardianPhone||"")).toLowerCase().includes(q.toLowerCase()));
const rateOf=(id:string)=>{const r=rec.filter((x:any)=>x.studentId===id);return{r,p:r.length?Math.round(r.filter((x:any)=>x.status!=="absent").length/r.length*1000)/10:null}};
const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const iso=d.toISOString().slice(0,10);const r=rec.filter((x:any)=>x.date===iso);return{label:d.toLocaleDateString("en-US",{weekday:"short"}),p:r.length?r.filter((x:any)=>x.status!=="absent").length/r.length*100:null}});
const pts=days.map((d,i)=>`${46+i*84},${d.p==null?148:168-d.p*1.42}`).join(" ");
const highPri=data.announcements.filter((a:any)=>a.pinned).length;
const visibleNav=nav.filter(([h])=>admin||!["/users","/audit","/system"].includes(h));
const stat=(lab:string,val:any,small:any,ic:string,bg:string,fg:string,col:string,clsN="")=>
<div className={"stat anim "+clsN} style={{borderTopColor:col}}><span className="lab">{lab}</span><b>{val}</b><small>{small}</small><span className="ic" style={{background:bg,color:fg}}><Ic n={ic} s={21}/></span></div>;
const empty=(ic:string,t:string)=><div className="card empty anim"><div className="big"><Ic n={ic} s={42} w={1.4}/></div>{t}</div>;
const welcome=<div className="card anim" style={{background:"linear-gradient(135deg,#ecfdf5,#f2fbf6)",borderColor:"#cdeede"}}>
<span className="pill present">K1 Academy · স্বাগতম</span>
<h2 style={{marginTop:12,fontSize:18,lineHeight:1.35}}>স্বাগতম K1 Academy-তে — Scholarly ক্লাস ও উপস্থিতি ব্যবস্থাপনা</h2>
<p className="muted" style={{lineHeight:1.6}}>Welcome to K1 Academy — Scholarly Class &amp; Attendance Manager. Manage daily attendance, student rosters, announcements, and reports seamlessly.</p>
<div className="row" style={{marginTop:14}}><a href="/attendance"><button className="ghost small"><Ic n="cal" s={15}/>Take Attendance</button></a><a href="/reports"><button className="ghost small"><Ic n="chart" s={15}/>View Reports</button></a></div></div>;
const trend=<div className="card anim d1"><div className="row"><div className="grow"><h2>7-Day Attendance Trend</h2><p className="sub">Average daily attendance percentage (last 7 days)</p></div>
<a href="/reports" className="dOnly"><button className="ghost small"><Ic n="down" s={15}/>Export Report</button></a></div>
{rec.length===0?<div className="empty"><div className="big"><Ic n="trend" s={42} w={1.4}/></div>Attendance data এলে এখানে trend chart দেখাবে।</div>:
<svg viewBox="0 0 600 212" style={{width:"100%",marginTop:8}} role="img" aria-label="7 day attendance trend">
<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity=".32"/><stop offset="1" stopColor="#10b981" stopOpacity="0"/></linearGradient></defs>
{[36,76,116,156].map(y=><line key={y} x1="40" x2="560" y1={y} y2={y} stroke="#e2eae6" strokeDasharray="4 5"/>)}
<polygon points={`46,186 ${pts} 550,186`} fill="url(#ag)"/>
<polyline points={pts} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1400" style={{animation:"draw 1.4s ease both"}}/>
{days.map((d,i)=><g key={i}><circle cx={46+i*84} cy={d.p==null?148:168-d.p*1.42} r="5" fill="#fff" stroke="#059669" strokeWidth="3"/>
<text x={46+i*84} y="204" textAnchor="middle" fontSize="12" fill="#71837c">{d.label}</text>
<text x={46+i*84} y={(d.p==null?148:168-d.p*1.42)-14} textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">{d.p==null?"—":Math.round(d.p)+"%"}</text></g>)}</svg>}</div>;

return <div className="shell"><style>{css}</style>
<aside><div className="brand"><span className="ic"><Ic n="cap" s={22}/></span><div><b>K1 Academy</b><span>Scholarly</span></div></div>
{groups.map(([g,items])=><div key={g}><div className="glabel">{g}</div><nav>
{items.filter(([h])=>admin||!["/users","/audit","/system"].includes(h)).map(([h,i,l])=>
<a key={h} href={h} className={path===h?"on":""}><Ic n={i} s={18}/>{l}</a>)}</nav></div>)}
<div className="me"><span className="avatar" style={{width:38,height:38,fontSize:14}}>{ini(data.me?.name||data.me?.email)}</span>
<div><b>{admin?"K1 Admin":"Teacher"}</b><br/>{data.me?.email}</div>
<button aria-label="Sign out" title="Sign out" onClick={logout}><Ic n="out" s={17}/></button></div></aside>

<main>
<div className="top">
<span className="crumb">{crumb.split(" / ")[0]} &nbsp;/&nbsp; <b>{crumb.split(" / ")[1]||title}</b></span>
<span className="mtop"><span className="cap"><Ic n="cap" s={24}/></span><b>K1 Academy</b><span className="pill">Scholarly</span></span>
<span className="sp"/>
<span className="search"><Ic n="search" s={16}/><input aria-label="Search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search students, classes…"/></span>
<span className="datechip"><Ic n="cal" s={15}/>Today: {today}</span>
<button className="iconbtn" aria-label="Toggle dark mode" onClick={()=>setDark(!dark)}><Ic n="moon" s={19}/></button>
<a href="/announcements" className="iconbtn" aria-label="Announcements" style={{display:"inline-flex"}}><Ic n="bell" s={19}/>{highPri>0&&<span className="bdg"/>}</a>
</div>
{path==="/"&&<div className="mtitle">Dashboard</div>}
<div className="wrap">
{err&&<p role="alert" className="err">{err}</p>}

{path==="/"&&<>
<div className="head anim dOnly"><div><h1>Dashboard</h1><p className="sub">K1 Academy daily overview and quick attendance actions</p></div><span className="sp"/>
<a href="/students"><button className="ghost"><Ic n="plus" s={16}/>Add Student</button></a>
<a href="/attendance"><button><Ic n="cal" s={16}/>Mark Attendance</button></a></div>
<div className="mOnly" style={{marginTop:16}}>{welcome}</div>
<div className="grid" style={{marginTop:16}}>
{stat("Total Students",data.students.length,<span>Active enrolled roster</span>,"users","#dcfce7","#15803d","#10b981")}
{stat("Attendance Records",rec.length,<span>Logged term total</span>,"cal","#e0f2fe","#0284c7","#0284c7","d1")}
{stat("Average Attendance",pct(present+late,rec.length),<span>{rec.length?"Across all records":"No records yet"}</span>,"trend","#f3e8ff","#9333ea","#9333ea","d2")}
{stat("Announcements",data.announcements.length,highPri?<span className="pill late" style={{fontSize:11}}>{highPri} High Priority</span>:<span>Published notices</span>,"mega","#fef3c7","#d97706","#f59e0b","d3")}
</div>
<div className="grid2" style={{marginTop:2}}><div>{trend}</div>
<div><div className="dOnly">{welcome}</div>
<div className="card anim d2"><div className="row"><h2 className="grow">Recent Announcements</h2>
<a href="/announcements" style={{color:"#059669",fontWeight:600,fontSize:13}}>View all</a></div>
{data.announcements.length===0?<p className="muted" style={{marginTop:12}}>No announcements yet.</p>:
data.announcements.slice(0,3).map((a:any)=><div key={a._id} style={{padding:"12px 0",borderBottom:"1px solid var(--border)"}}>
<div className="row" style={{alignItems:"flex-start"}}><b style={{fontSize:14,flex:1}}>{a.title}</b>
{a.pinned&&<span className="pill absent">Priority High</span>}
<span className="muted" style={{fontSize:12}}>{new Date(a.createdAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</span></div>
{a.body&&<div className="muted" style={{marginTop:3,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{a.body}</div>}</div>)}</div>
</div></div></>}

{path==="/students"&&<>
<div className="head anim mHead"><div><h1>Students <span className="pill unmarked" style={{verticalAlign:"middle"}}>{data.students.length} Enrolled</span></h1>
<p className="sub">Academic student records, enrollment directory, and attendance history.</p></div><span className="sp"/>
<button className="ghost dOnly" onClick={()=>dl("students.csv","name,roll,className,guardianPhone\n"+data.students.map((s:any)=>[s.name,s.roll,s.className,s.guardianPhone].join(",")).join("\n"))}><Ic n="down" s={15}/>Export CSV</button>
<a href="#add-student"><button><Ic n="plus" s={16}/>Add Student</button></a></div>
<div className="grid dOnly">
{stat("Total Students",data.students.length,<span>Enrolled roster</span>,"users","#dcfce7","#15803d","#10b981")}
{stat("Active Attendance",pct(present+late,rec.length),<span>All records</span>,"cal","#e0f2fe","#0284c7","#0284c7","d1")}
{stat("Present Today",rec.filter((r:any)=>r.date===new Date().toISOString().slice(0,10)&&r.status!=="absent").length+" / "+data.students.length,<span>Today</span>,"check","#dcfce7","#15803d","#10b981","d2")}
{stat("Classes",classes.length,<span>{classes.join(", ")||"—"}</span>,"cap","#fef3c7","#d97706","#f59e0b","d3")}
</div>
<div className="mOnly" style={{marginTop:16}}><span className="search" style={{width:"100%",display:"block"}}><Ic n="search" s={16}/>
<input aria-label="Search students" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, roll number, or ID…" style={{padding:"12px 13px 12px 40px",background:"var(--card)"}}/></span></div>
<div className="chips">
<button className={"chipbtn"+(cls==="All"?" on":"")} onClick={()=>setCls("All")}>All Students ({data.students.length})</button>
{classes.map(c=><button key={c} className={"chipbtn"+(cls===c?" on":"")} onClick={()=>setCls(c)}>{c} ({data.students.filter((s:any)=>(s.className||"No class")===c).length})</button>)}
</div>
{students.length===0?empty("users",q||cls!=="All"?"No students match.":"No students yet — add first student below."): <>
<div className="card anim dOnly" style={{padding:6}}><table className="tbl"><thead><tr><th>Student</th><th>Roll No</th><th>Class &amp; Batch</th><th>Contact</th><th>Attendance Rate</th><th>Status</th><th>Actions</th></tr></thead><tbody>
{students.map((s:any)=>{const{p}=rateOf(s._id);return <tr key={s._id}>
<td><div className="row"><Av n={s.name}/><b>{s.name}</b></div></td>
<td><span className="pill unmarked" style={{fontFamily:"ui-monospace,monospace"}}>ROLL-{s.roll}</span></td>
<td>{s.className||"—"}</td><td>{s.guardianPhone||"—"}</td>
<td><b style={{color:"#059669"}}>{p==null?"—":p+"%"}</b></td>
<td><span className="pill present">● Active</span></td>
<td><button className="danger small" aria-label={"Delete "+s.name} onClick={()=>confirm("Delete "+s.name+"?")&&post({type:"deleteStudent",id:s._id})}>Delete</button></td></tr>})}
</tbody></table>
<div className="muted" style={{padding:"12px 14px"}}>Showing {students.length} of {data.students.length} students</div></div>
<div className="mOnly">{students.map((s:any)=>{const{p}=rateOf(s._id);return <div key={s._id} className="mcard anim">
<div className="row" style={{alignItems:"flex-start"}}><Av n={s.name} s={48}/>
<div className="grow"><b style={{fontSize:15.5}}>{s.name}</b>
<div className="muted">Roll&nbsp; #{s.roll}</div>
<div className="muted">{s.className||"—"}{s.guardianPhone?" • "+s.guardianPhone:""}</div></div>
<div style={{textAlign:"right"}}><span className="pill present">● Active</span>
<div className="muted" style={{marginTop:6}}>{p==null?"No data":p+"% Attd"}</div></div>
<span style={{color:"var(--muted)",marginTop:12}}><Ic n="chev" s={17}/></span></div>
<div className="row" style={{justifyContent:"flex-end",marginTop:8}}>
<button className="danger small" aria-label={"Delete "+s.name} onClick={()=>confirm("Delete "+s.name+"?")&&post({type:"deleteStudent",id:s._id})}>Delete</button></div>
</div>})}</div></>}
<div className="card anim" id="add-student"><h2>+ Add Student</h2><p className="sub">নতুন student যোগ করুন</p>
<form onSubmit={e=>{e.preventDefault();post({type:"student",...form})}} style={{marginTop:14}}>
<div className="gridA" style={{gap:12}}>
<label>Full name<input required placeholder="Student name" onChange={e=>setForm({...form,name:e.target.value})}/></label>
<label>Roll<input required placeholder="01" onChange={e=>setForm({...form,roll:e.target.value})}/></label>
<label>Class &amp; Batch<input placeholder="Class 8 · A" onChange={e=>setForm({...form,className:e.target.value})}/></label>
<label>Guardian phone<input placeholder="01XXXXXXXXX" inputMode="tel" onChange={e=>setForm({...form,guardianPhone:e.target.value})}/></label></div>
<button style={{marginTop:14}}><Ic n="plus" s={16}/>Add Student</button></form>
<h2 style={{marginTop:24}}>Import CSV</h2><p className="sub">Columns: name, roll, className, guardianPhone</p>
<input type="file" accept=".csv" aria-label="Import CSV" style={{marginTop:10}} onChange={async e=>{const t=await e.target.files?.[0]?.text();const rows=t?.trim().split("\n").slice(1).map(l=>{const[name,roll,className,guardianPhone]=l.split(",");return{name,roll,className,guardianPhone}});post({type:"import",students:rows})}}/>
</div></>}

{path==="/attendance"&&<>
<div className="head anim mHead"><div><h1><span className="dOnly">Class Roll Call</span><span className="mInline">Attendance</span> <span className="pill present" style={{verticalAlign:"middle"}}>● Recording live</span></h1>
<p className="sub">Daily Attendance — present / late / absent mark করুন</p></div><span className="sp"/>
<button onClick={async()=>{for(const s of data.students)await post({type:"attendance",studentId:s._id,date,status:"present",reason:""})}}><Ic n="check" s={16}/>Mark All Present</button></div>
<div className="card anim" style={{padding:"16px 20px"}}><div className="row">
<label style={{minWidth:200}}>Date<input type="date" value={date} max={new Date().toISOString().slice(0,10)} onChange={e=>setDate(e.target.value)}/></label>
<span className="sp" style={{flex:1}}/>
<span className="pill present" style={{fontSize:13,padding:"7px 14px"}}>● {rec.filter((r:any)=>r.date===date&&r.status==="present").length} Present</span>
<span className="pill late" style={{fontSize:13,padding:"7px 14px"}}>◐ {rec.filter((r:any)=>r.date===date&&r.status==="late").length} Late</span>
<span className="pill absent" style={{fontSize:13,padding:"7px 14px"}}>✕ {rec.filter((r:any)=>r.date===date&&r.status==="absent").length} Absent</span>
</div></div>
{data.students.length===0?empty("cal","আগে Students page থেকে student add করুন।"): <>
<div className="card anim d1 dOnly" style={{padding:6}}><table className="tbl"><thead><tr><th>Roll</th><th>Student</th><th>Guardian Contact</th><th>Batch</th><th>Attendance Toggle</th><th>Status / Activity</th></tr></thead><tbody>
{students.map((s:any)=>{const r=rec.find((x:any)=>x.studentId===s._id&&x.date===date);return <tr key={s._id}>
<td style={{fontWeight:600}}>{s.roll}</td>
<td><div className="row"><Av n={s.name} s={36}/><b>{s.name}</b></div></td>
<td>{s.guardianPhone||"—"}</td><td>{s.className||"—"}</td>
<td><span className="seg">{["present","late","absent"].map(st=>
<button key={st} className={r?.status===st?"sel-"+st:""} aria-label={st+" "+s.name}
onClick={()=>post({type:"attendance",studentId:s._id,date,status:st,reason:st==="present"?"":prompt("Reason (optional)")||""})}>
{st==="present"?<><Ic n="check" s={14}/>Present</>:st==="late"?<><Ic n="alert" s={14}/>Late</>:<><Ic n="x" s={14}/>Absent</>}</button>)}</span></td>
<td>{r?<span className={"pill "+r.status}>{r.status}{r.reason?" · "+r.reason:""}</span>:<span className="pill unmarked">unmarked</span>}</td></tr>})}
</tbody></table><p className="muted" style={{padding:"12px 14px"}}>Showing {students.length} of {data.students.length} students · Auto-saved to MongoDB</p></div>
<div className="mOnly">{students.map((s:any)=>{const r=rec.find((x:any)=>x.studentId===s._id&&x.date===date);return <div key={s._id} className="mcard anim">
<div className="row"><span className="muted" style={{fontWeight:600}}>{String(s.roll).padStart(2,"0")}</span><Av n={s.name} s={42}/>
<div className="grow"><b>{s.name}</b><div className="muted">Roll #{s.roll}{s.className?" · "+s.className:""}{s.guardianPhone?" · "+s.guardianPhone:""}</div></div></div>
<div className="seg full" style={{marginTop:13}}>{["present","late","absent"].map(st=>
<button key={st} className={r?.status===st?"sel-"+st:""} aria-label={st+" "+s.name}
onClick={()=>post({type:"attendance",studentId:s._id,date,status:st,reason:st==="present"?"":prompt("Reason (optional)")||""})}>
{st==="present"?<><Ic n="check" s={14}/>Present</>:st==="late"?<><Ic n="alert" s={14}/>Late</>:<><Ic n="x" s={14}/>Absent</>}</button>)}</div>
{r?.reason&&<div className="muted" style={{marginTop:9}}>{r.reason}</div>}
</div>})}</div></>}</>}

{path==="/announcements"&&<>
<div className="head anim mHead"><div><h1><span className="dOnly">Announcements Board</span><span className="mInline">Announcements</span> <span className="pill unmarked" style={{verticalAlign:"middle"}}>{data.announcements.length} total</span></h1>
<p className="sub">Broadcast academic notices, schedules, and urgent updates across K1 Academy</p></div><span className="sp"/>
<a href="#new-ann"><button><Ic n="plus" s={16}/><span className="dOnly">New Announcement</span><span className="mInline">New</span></button></a></div>
<div className="tabs anim" style={{maxWidth:640}}>{["All","Urgent","Academic","Events"].map(t=>
<button key={t} className={annTab===t?"on":""} onClick={()=>setAnnTab(t)}>
{t==="Urgent"&&<span style={{color:"#f43f5e"}}>● </span>}{t}{t==="All"?" ("+data.announcements.length+")":""}</button>)}</div>
{(()=>{const list=data.announcements.filter((a:any)=>annTab==="All"||(annTab==="Urgent"?a.pinned:(a.category||"Academic")===annTab));
return list.length===0?empty("mega","No announcements here yet — publish first notice below."):
<div className="gridA" style={{marginTop:6}}>{list.map((a:any,i:number)=>
<div key={a._id} className={"card anim d"+(i%4)}>
<div className="row"><span className={"pill "+(a.pinned?"absent":"blue")}>{a.pinned?"HIGH PRIORITY":"NOTICE"}</span>
<span style={{flex:1}}/><span className="muted" style={{fontSize:12.5}}>{new Date(a.createdAt).toLocaleString("en-US",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})}</span></div>
<h2 style={{marginTop:13,lineHeight:1.4}}>{a.title}</h2>
{a.body&&<p className="muted" style={{lineHeight:1.65}}>{a.body}</p>}
<div className="row" style={{marginTop:14,borderTop:"1px solid var(--border)",paddingTop:13}}>
<Av n={a.by||"Admin"} s={26}/><span className="muted" style={{fontWeight:600}}>{a.by||"Admin"}</span>
<span className="pill unmarked">{a.category||"Academic"}</span><span style={{flex:1}}/>
<button className="danger small" aria-label={"Delete announcement "+a.title} onClick={()=>confirm("Delete this announcement?")&&post({type:"deleteAnnouncement",id:a._id})}>Delete</button>
</div></div>)}</div>})()}
<div className="card anim" id="new-ann"><h2>+ New Announcement</h2>
<form onSubmit={e=>{e.preventDefault();post({type:"announcement",...form})}} style={{marginTop:14,display:"grid",gap:12}}>
<label>Title<input required placeholder="Notice title" onChange={e=>setForm({...form,title:e.target.value})}/></label>
<label>Body<textarea placeholder="Details…" rows={3} onChange={e=>setForm({...form,body:e.target.value})}/></label>
<div className="row"><label style={{minWidth:180}}>Category<select onChange={e=>setForm({...form,category:e.target.value})}>
<option>Academic</option><option>Events</option><option>Administrative</option></select></label>
<label className="check" style={{marginTop:22}}><input type="checkbox" onChange={e=>setForm({...form,pinned:e.target.checked})}/> High priority / pinned</label></div>
<div><button><Ic n="mega" s={15}/>Publish Announcement</button></div></form></div></>}

{path==="/reports"&&<>
<div className="head anim mHead"><div><h1><span className="dOnly">Attendance Reports &amp; Analytics</span><span className="mInline">Reports</span></h1>
<p className="sub">Comprehensive attendance trends, class-wise breakdown &amp; exportable records</p></div><span className="sp"/>
<button onClick={()=>dl("attendance.csv","student,roll,date,status,reason\n"+rec.map((r:any)=>{const s=data.students.find((x:any)=>x._id===r.studentId);return[s?.name||"",s?.roll||"",r.date,r.status,r.reason||""].join(",")}).join("\n"))}><Ic n="down" s={15}/>Export CSV</button></div>
<div className="grid3">
{stat("Present Attendance",pct(present,rec.length),<span>{present} records present</span>,"check","#dcfce7","#15803d","#10b981")}
{stat("Late Arrivals",pct(late,rec.length),<span>{late} late records</span>,"clock","#fef3c7","#d97706","#f59e0b","d1")}
{stat("Absent Rate",pct(absent,rec.length),<span>{absent} absent records</span>,"alert","#ffe4e6","#e11d48","#f43f5e","d2")}
</div>
<div className="card anim"><div className="row"><div className="grow"><h2>Class-Wise Attendance Breakdown</h2>
<p className="sub">Present rate per class</p></div><span className="pill present">● Attendance Rate</span></div>
{classes.length===0?<p className="muted" style={{marginTop:14}}>No class data yet.</p>:
<div style={{display:"flex",alignItems:"flex-end",gap:20,height:205,paddingTop:18,overflowX:"auto"}}>
{classes.map(c=>{const ids=data.students.filter((s:any)=>(s.className||"No class")===c).map((s:any)=>s._id);
const r=rec.filter((x:any)=>ids.includes(x.studentId));
const p=r.length?r.filter((x:any)=>x.status!=="absent").length/r.length*100:0;
return <div key={c} style={{textAlign:"center",minWidth:66,flex:1}}>
<b style={{color:"#047857",fontSize:13}}>{r.length?Math.round(p*10)/10+"%":"—"}</b>
<div style={{height:138,display:"flex",alignItems:"flex-end",justifyContent:"center",borderBottom:"1px solid var(--border)"}}>
<div style={{width:40,height:Math.max(4,p*1.3),background:"linear-gradient(180deg,#10b981,#059669)",borderRadius:"7px 7px 0 0",transition:"height 1s cubic-bezier(.22,1,.36,1)"}}/></div>
<div className="muted" style={{marginTop:8}}>{c}</div></div>})}</div>}</div>
<div className="card anim d1" style={{padding:6}}><div className="row" style={{padding:"14px 14px 4px"}}>
<h2 className="grow">Attendance Ledger <span className="pill unmarked">{rec.length}</span></h2></div>
{rec.length===0?<p className="muted" style={{padding:14}}>No attendance records yet.</p>:<>
<table className="tbl"><thead><tr><th>Student Name</th><th>Roll / ID</th><th>Class &amp; Batch</th><th>Date</th><th>Status</th><th>Reason</th></tr></thead><tbody>
{rec.slice(0,25).map((r:any)=>{const s=data.students.find((x:any)=>x._id===r.studentId);return <tr key={r._id}>
<td><div className="row"><Av n={s?.name||"?"} s={34}/><b>{s?.name||"Deleted student"}</b></div></td>
<td>#{s?.roll||"—"}</td><td>{s?.className||"—"}</td><td>{r.date}</td>
<td><span className={"pill "+r.status}>● {r.status}</span></td><td className="muted">{r.reason||"—"}</td></tr>})}
</tbody></table>
<div className="mOnly" style={{padding:"4px 12px 10px"}}>{rec.slice(0,25).map((r:any)=>{const s=data.students.find((x:any)=>x._id===r.studentId);return <div key={r._id} className="row" style={{padding:"11px 2px",borderBottom:"1px solid var(--border)"}}>
<Av n={s?.name||"?"} s={40}/><div className="grow"><b>{s?.name||"Deleted student"}</b>
<div className="muted">Roll #{s?.roll||"—"}{s?.className?" · "+s.className:""}</div></div>
<span className="muted" style={{fontSize:12.5}}>{r.date}</span>
<span className={"pill "+r.status}>● {r.status}</span></div>})}</div></>}
</div>
<div className="card anim"><h2>Top Reasons</h2>
{Object.entries(rec.reduce((m:any,r:any)=>{if(r.reason)m[r.reason]=(m[r.reason]||0)+1;return m},{})).sort((a:any,b:any)=>b[1]-a[1]).map(([k,v]:any)=>
<div key={k} className="row" style={{padding:"9px 0",borderBottom:"1px solid var(--border)"}}><span className="grow">{k}</span><b>{v}</b></div>)}
{!rec.some((r:any)=>r.reason)&&<p className="muted" style={{marginTop:10}}>No reasons recorded.</p>}</div></>}

{path==="/users"&&<>
<div className="head anim mHead"><div><h1><span className="dOnly">Users &amp; Staff Directory</span><span className="mInline">Users</span></h1>
<p className="sub">Manage teacher, administrator, and coordinator access across K1 Academy</p></div><span className="sp"/>
{admin&&<a href="#add-user"><button><Ic n="plus" s={16}/>Add User</button></a>}</div>
{!admin?empty("shield","Admin only."): <>
<div className="grid">
{stat("Total Staff",(data.users||[]).length,<span>All accounts</span>,"users","#dcfce7","#15803d","#10b981")}
{stat("Teachers",(data.users||[]).filter((u:any)=>u.role==="teacher").length,<span className="up">{(data.users||[]).length?Math.round((data.users||[]).filter((u:any)=>u.role==="teacher").length/(data.users||[]).length*100):0}% of staff</span>,"cap","#e0f2fe","#0284c7","#0284c7","d1")}
{stat("Administrators",(data.users||[]).filter((u:any)=>u.role==="admin").length,<span className="pill purple" style={{fontSize:11}}>System Admins</span>,"shield","#f3e8ff","#9333ea","#9333ea","d2")}
{stat("Active Now",(data.users||[]).filter((u:any)=>u.active!==false).length,<span>Enabled accounts</span>,"check","#fef3c7","#d97706","#f59e0b","d3")}
</div>
<div className="card anim dOnly" style={{padding:6}}><table className="tbl"><thead><tr><th>Staff Member</th><th>Role</th><th>Email Address</th><th>Status</th><th>Actions</th></tr></thead><tbody>
{(data.users||[]).map((u:any)=><tr key={u._id}>
<td><div className="row"><Av n={u.name}/><b>{u.name}</b></div></td>
<td><span className={"pill "+(u.role==="admin"?"purple":"present")}>{u.role==="admin"?"Admin":"Teacher"}</span></td>
<td style={{fontFamily:"ui-monospace,monospace",fontSize:13}}>{u.email}</td>
<td><span className={"pill "+(u.active===false?"absent":"present")}>● {u.active===false?"Disabled":"Active"}</span></td>
<td><div className="row"><button className="ghost small" aria-label={"Toggle "+u.email} onClick={()=>post({type:"toggleUser",id:u._id})}>{u.active===false?"Enable":"Disable"}</button>
<button className="danger small" aria-label={"Delete user "+u.email} onClick={()=>confirm("Delete user "+u.email+"?")&&post({type:"deleteUser",id:u._id})}>Delete</button></div></td></tr>)}
</tbody></table><div className="muted" style={{padding:"12px 14px"}}>Showing {(data.users||[]).length} staff members</div></div>
<div className="mOnly">{(data.users||[]).map((u:any)=><div key={u._id} className="mcard anim">
<div className="row"><Av n={u.name} s={46}/><div className="grow">
<b>{u.name}</b> <span className={"pill "+(u.role==="admin"?"purple":"present")}>{u.role==="admin"?"Admin":"Teacher"}</span>
<div className="muted" style={{fontFamily:"ui-monospace,monospace",fontSize:12.5}}>{u.email}</div>
<div className="muted">{u.active===false?"Disabled":"Active"}</div></div>
<span style={{color:"var(--muted)"}}><Ic n="chev" s={17}/></span></div>
<div className="row" style={{justifyContent:"flex-end",marginTop:10}}>
<button className="ghost small" onClick={()=>post({type:"toggleUser",id:u._id})}>{u.active===false?"Enable":"Disable"}</button>
<button className="danger small" onClick={()=>confirm("Delete user "+u.email+"?")&&post({type:"deleteUser",id:u._id})}>Delete</button></div>
</div>)}</div>
<div className="card anim" id="add-user"><h2>+ Add User</h2>
<form onSubmit={e=>{e.preventDefault();post({type:"createUser",...form})}} style={{marginTop:14}}>
<div className="gridA" style={{gap:12}}>
<label>Name<input required placeholder="Full name" onChange={e=>setForm({...form,name:e.target.value})}/></label>
<label>Email<input required type="email" placeholder="teacher@k1academy.edu" onChange={e=>setForm({...form,email:e.target.value})}/></label>
<label>Password<input required type="password" placeholder="8+ characters" onChange={e=>setForm({...form,password:e.target.value})}/></label>
<label>Role<select onChange={e=>setForm({...form,role:e.target.value})}><option value="teacher">Teacher</option><option value="admin">Admin</option></select></label></div>
<button style={{marginTop:14}}><Ic n="plus" s={16}/>Create User</button></form></div></>}</>}

{path==="/audit"&&<>
<div className="head anim mHead"><div><h1>Audit Log <span className="pill present" style={{verticalAlign:"middle"}}>● Live Activity Feed</span></h1>
<p className="sub">Chronological security &amp; administrative activity trail across K1 Academy</p></div><span className="sp"/>
{admin&&<button className="ghost" onClick={()=>dl("audit-log.csv","time,actor,action,detail\n"+(data.audit||[]).map((a:any)=>[a.createdAt,a.actor,a.action,JSON.stringify(a.detail||"")].join(",")).join("\n"))}><Ic n="down" s={15}/>Export CSV</button>}</div>
{!admin?empty("list","Admin only."): <>
<div className="grid">
{stat("Total Logged Events",(data.audit||[]).length,<span>Recent 200 shown</span>,"trend","#dcfce7","#15803d","#10b981")}
{stat("Attendance Edits",(data.audit||[]).filter((a:any)=>a.action.includes("attendance")).length,<span>Attendance actions</span>,"cal","#e0f2fe","#0284c7","#0284c7","d1")}
{stat("Login Events",(data.audit||[]).filter((a:any)=>a.action.includes("login")).length,<span>Sign-ins</span>,"out","#f3e8ff","#9333ea","#9333ea","d2")}
{stat("Admin Changes",(data.audit||[]).filter((a:any)=>/user|settings|password|backup/.test(a.action)).length,<span>System updates</span>,"users","#fef3c7","#d97706","#f59e0b","d3")}
</div>
<div className="chips">{["All","Attendance","Logins","Admin"].map(t=>
<button key={t} className={"chipbtn"+(auditTab===t?" on":"")} onClick={()=>setAuditTab(t)}>{t}</button>)}</div>
{(()=>{const list=(data.audit||[]).filter((a:any)=>
(auditTab==="All"||(auditTab==="Attendance"&&a.action.includes("attendance"))||(auditTab==="Logins"&&a.action.includes("login"))||(auditTab==="Admin"&&/user|settings|password|backup|student|announcement/.test(a.action)))
&&(a.actor+a.action+(a.detail||"")).toLowerCase().includes(q.toLowerCase()));
return list.length===0?empty("list","No audit events here yet."): <>
<div className="card anim dOnly" style={{padding:6}}><table className="tbl"><thead><tr><th>Timestamp</th><th>Actor</th><th>Event Type</th><th>Details</th><th>Status</th></tr></thead><tbody>
{list.map((a:any)=><tr key={a._id}>
<td className="muted" style={{fontFamily:"ui-monospace,monospace",fontSize:12.5,whiteSpace:"nowrap"}}>{new Date(a.createdAt).toLocaleString()}</td>
<td><div className="row"><Av n={a.actor} s={32}/><b style={{fontSize:13}}>{a.actor}</b></div></td>
<td><span className="pill blue" style={{fontFamily:"ui-monospace,monospace",fontSize:11}}>{a.action.toUpperCase()}</span></td>
<td>{a.detail||"—"}</td><td><span className="pill present">✓ Success</span></td></tr>)}
</tbody></table><div className="muted" style={{padding:"12px 14px"}}>Showing {list.length} logs</div></div>
<div className="mOnly">{list.map((a:any)=><div key={a._id} className="mcard anim">
<div className="row"><span className="pill blue" style={{fontFamily:"ui-monospace,monospace",fontSize:11}}>{a.action.toUpperCase()}</span>
<span style={{flex:1}}/><span className="muted" style={{fontSize:12,fontFamily:"ui-monospace,monospace"}}>{new Date(a.createdAt).toLocaleString()}</span></div>
<div className="row" style={{marginTop:10}}><Av n={a.actor} s={28}/><b style={{fontSize:13.5}}>{a.actor}</b></div>
{a.detail&&<div style={{marginTop:7,fontSize:14}}>{a.detail}</div>}
<div style={{marginTop:8}}><span className="pill present">✓ Success</span></div>
</div>)}</div></>})()}</>}</>}

{path==="/system"&&<>
<div className="head anim mHead"><div><h1><span className="dOnly">System Health &amp; Diagnostics</span><span className="mInline">System Health</span></h1>
<p className="sub">Real-time infrastructure, MongoDB Atlas metrics, and API cluster status</p></div><span className="sp"/>
<span className={"pill "+(health?.status==="ok"?"present":"absent")} style={{fontSize:13,padding:"7px 14px"}}>● {health?health.status==="ok"?"All systems operational":health.status:"Checking…"}</span>
<button onClick={()=>fetch("/api/health").then(r=>r.json()).then(setHealth)}><Ic n="refresh" s={15}/>Refresh Diagnostics</button></div>
{!admin?empty("monitor","Admin only."): <>
<div className="grid3">
{stat("API Response",health?.responseMs!=null?health.responseMs+"ms":"—",<span>Health endpoint latency</span>,"trend","#dcfce7","#15803d","#10b981")}
{stat("Database",health?.db||"—",<span>MongoDB Atlas</span>,"db","#e0f2fe","#0284c7","#0284c7","d1")}
{stat("Uptime",health?.uptimeSec!=null?Math.floor(health.uptimeSec/60)+" min":"—",<span>Server process uptime</span>,"clock","#f3e8ff","#9333ea","#9333ea","d2")}
</div>
<div className="grid3">
<div className="card anim"><h2>Database &amp; API Connection</h2>
<p style={{marginTop:12}}><span className={"pill "+(health?.db==="connected"?"present":"absent")}>● {health?.db||"checking"}</span></p>
<p className="muted" style={{lineHeight:1.7}}>Endpoint <code>/api/health</code><br/>Version {health?.version||"—"}<br/>
Last checked {health?.time?new Date(health.time).toLocaleTimeString():"—"}</p></div>
<div className="card anim d1"><h2>Active Collections &amp; Storage</h2>
{[["Students",health?.counts?.students],["Attendance Logs",health?.counts?.attendance],["Users & Staff",health?.counts?.users]].map(([k,v]:any)=>
<div key={k} style={{margin:"14px 0"}}><div className="row"><span className="grow" style={{fontSize:14}}>{k}</span><b>{v??"—"} records</b></div>
<div className="bar" style={{marginTop:7}}><i style={{width:Math.min(100,v||0)+"%"}}/></div></div>)}</div>
<div className="card anim d2"><h2>Runtime Environment &amp; Health</h2>
<p className="muted" style={{lineHeight:1.8,marginTop:10}}>Next.js App Router on Vercel<br/>MongoDB Atlas free tier<br/>
Errors logged: <b style={{color:"var(--ink)"}}>{(data.errors||[]).length}</b></p></div>
</div>
<div className="card anim"><h2>Live System Activity &amp; Health Log</h2>
{(data.errors||[]).length===0?<p className="muted" style={{marginTop:12}}>No errors logged. System healthy.</p>:
(data.errors||[]).map((e:any)=><div key={e._id} className="row" style={{padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
<span className="pill absent">Error</span><span className="muted">{new Date(e.createdAt).toLocaleString()}</span>
<span className="grow">{e.where}: {e.message}</span></div>)}</div></>}</>}

{(path==="/settings"||path==="/help")&&<>
<div className="head anim"><div><h1>Settings &amp; Support</h1>
<p className="sub">Manage academy policies, defaults, and access documentation</p></div></div>
<div className="gridA"><div>
{path==="/settings"&&<>
<div className="card anim"><h2>Academy Settings</h2><p className="sub">Configure institution defaults and attendance thresholds</p>
<form onSubmit={e=>{e.preventDefault();post({type:"settings",
schoolName:form.schoolName??data.settings.schoolName,
academicYear:form.academicYear??data.settings.academicYear??"",
lateThreshold:Number(form.lateThreshold??data.settings.lateThreshold??15),
notifySms:form.notifySms??data.settings.notifySms??true,
autoReminder:form.autoReminder??data.settings.autoReminder??true,
absenceFlag:form.absenceFlag??data.settings.absenceFlag??false,
holidays:(form.holidays??(data.settings.holidays||[]).join(",")).split(",").map((x:string)=>x.trim()).filter(Boolean)})}}
style={{marginTop:16,display:"grid",gap:14}}>
<label>Academy Name<input aria-label="School name" defaultValue={data.settings.schoolName} onChange={e=>setForm({...form,schoolName:e.target.value})}/>
<span className="muted" style={{fontWeight:400}}>Official institution name used on reports.</span></label>
<label>Academic Year<input aria-label="Academic year" defaultValue={data.settings.academicYear||""} placeholder="2026 - 2027" onChange={e=>setForm({...form,academicYear:e.target.value})}/></label>
<label>Late Threshold (Minutes)<input aria-label="Late threshold" type="number" min="0" max="240" defaultValue={data.settings.lateThreshold??15} onChange={e=>setForm({...form,lateThreshold:e.target.value})}/>
<span className="muted" style={{fontWeight:400}}>Students marked late after this threshold.</span></label>
<label>Holidays<input aria-label="Holidays" defaultValue={(data.settings.holidays||[]).join(", ")} placeholder="YYYY-MM-DD, comma separated" onChange={e=>setForm({...form,holidays:e.target.value})}/></label>
<div><h2 style={{fontSize:15,marginBottom:6}}>Attendance &amp; Notification Rules</h2>
{([["notifySms","Notify Absences via SMS","Send automated SMS alerts to parents on unexcused absence."],
["autoReminder","Auto-Attendance Reminders","Alert teachers if attendance is not submitted by 10:00 AM."],
["absenceFlag","Consecutive Absence Flag","Highlight students absent for 3+ consecutive days."]] as const).map(([k,t,d])=>
<div key={k} className="row" style={{padding:"11px 0",borderBottom:"1px solid var(--border)"}}>
<div className="grow"><b style={{fontSize:14}}>{t}</b><div className="muted">{d}</div></div>
<label className="switch"><input type="checkbox" aria-label={t}
defaultChecked={form[k]??data.settings[k]??(k!=="absenceFlag")}
onChange={e=>setForm({...form,[k]:e.target.checked})}/><i/></label></div>)}
</div>
<div className="row" style={{justifyContent:"flex-end"}}><button><Ic n="check" s={15}/>Save Changes</button></div>
</form></div>
<div className="card anim d1"><h2>Change Password</h2>
<form onSubmit={e=>{e.preventDefault();post({type:"changePassword",currentPassword:form.currentPassword,newPassword:form.newPassword})}}
style={{marginTop:14,display:"grid",gap:12}}>
<label>Current password<input type="password" autoComplete="current-password" onChange={e=>setForm({...form,currentPassword:e.target.value})}/></label>
<label>New password<input type="password" autoComplete="new-password" placeholder="8+ characters" onChange={e=>setForm({...form,newPassword:e.target.value})}/></label>
<div><button>Change Password</button></div></form></div>
{admin&&<div className="card anim d2"><h2>Backup / Restore</h2>
<p className="sub">সব student, attendance ও announcement-এর JSON backup</p>
<p style={{marginTop:14}}><a href="/api/backup"><button type="button"><Ic n="down" s={15}/>Download backup (JSON)</button></a></p>
<label style={{marginTop:14}}>Restore (বর্তমান data replace হবে)
<input type="file" accept=".json" aria-label="Restore backup" onChange={async e=>{const f=e.target.files?.[0];
if(!f||!confirm("Restore করলে বর্তমান data replace হবে। নিশ্চিত?"))return;
const j=JSON.parse(await f.text());
const r=await fetch("/api/backup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(j)});
const res=await r.json();if(!r.ok)setErr(res.error);else{setErr("");alert("Restored: "+res.students+" students, "+res.attendance+" attendance");load()}}}/></label></div>}
</>}
{path==="/help"&&<div className="card anim"><h2>Quick Guide</h2>
<p className="muted" style={{lineHeight:1.9,marginTop:12}}>
<b style={{color:"var(--ink)"}}>Students</b> — student add / CSV import করুন।<br/>
<b style={{color:"var(--ink)"}}>Attendance</b> — আজ বা আগের date বেছে present / late / absent দিন; future ও holiday blocked।<br/>
<b style={{color:"var(--ink)"}}>Reports</b> — percentage, class breakdown ও CSV export।<br/>
<b style={{color:"var(--ink)"}}>Data</b> — সব MongoDB Atlas-এ থাকে, browser-এ নয়। Browser data clear হলেও data থাকবে।</p></div>}
</div>
<div className="card anim d1"><h2>Help &amp; Support</h2><p className="sub">Quick answers, video guides, and support resources</p>
<div style={{marginTop:8}}>
{([["How do I take daily attendance?","Go to Attendance, select today's date, and tap Present, Late, or Absent next to each student.","Quick Guide"],
["Can I export monthly attendance?","Visit Reports and click Export CSV to download session logs.","CSV"],
["How do I switch to Dark Mode?","Tap the moon icon in the top bar.","Theme"],
["Where is my data saved?","All data is stored in MongoDB Atlas — safe even if browser data is cleared.","Database"],
["Need technical assistance?","Contact administration or view System Diagnostics.","Support"]] as const).map(([t,b,tag])=>
<details key={t}><summary>{t}<span className="pill present">{tag}</span><span className="chev"><Ic n="chev" s={16}/></span></summary>
<p className="muted" style={{lineHeight:1.65}}>{b}</p></details>)}
</div>
<div className="row" style={{background:"var(--mint)",borderRadius:12,padding:15,marginTop:14}}>
<div className="grow"><b>Still need assistance?</b>
<div className="muted"><span className="dot"/> System Status: Fully Operational</div></div>
<a href="/system"><button className="ghost small">Contact Support</button></a></div>
</div></div></>}

{!nav.some(([h])=>h===path)&&<><div className="head"><h1>404</h1></div>
{empty("search","Page not found.")}
<div style={{textAlign:"center"}}><a href="/"><button><Ic n="home" s={15}/>Back to Dashboard</button></a></div></>}
</div></main>

<nav className="bottomnav" aria-label="Mobile">
<a href="/" className={path==="/"?"on":""}><Ic n="home" s={22}/>Home</a>
<a href="/students" className={path==="/students"?"on":""}><Ic n="users" s={22}/>Students</a>
<a href="/attendance" className={path==="/attendance"?"on":""}><Ic n="cal" s={22}/>Attend</a>
<a href="/announcements" className={path==="/announcements"?"on":""}><Ic n="mega" s={22}/>Notices</a>
<button className={["/reports","/users","/audit","/system","/settings","/help"].includes(path)?"on":""}
onClick={()=>setMore(true)} aria-label="More pages"><span className="moreIc"><Ic n="dots" s={22}/></span>More</button>
</nav>
{more&&<div className="sheetWrap" onClick={()=>setMore(false)}>
<div className="sheet" onClick={e=>e.stopPropagation()} role="dialog" aria-label="More pages">
<div className="grab"/>
<div className="row" style={{padding:"0 10px 12px"}}><Av n={data.me?.name||data.me?.email} s={42}/>
<div className="grow"><b>{admin?"K1 Admin":"Teacher"}</b><div className="muted">{data.me?.email}</div></div>
<button className="iconbtn" aria-label="Close" onClick={()=>setMore(false)}><Ic n="x" s={19}/></button></div>
{visibleNav.filter(([h])=>!["/","/students","/attendance","/announcements"].includes(h)).map(([h,i,l])=>
<a key={h} href={h} style={path===h?{color:"#047857"}:{}}><Ic n={i} s={20}/>{l}</a>)}
<button className="link" onClick={logout}><Ic n="out" s={20}/>Sign out</button>
</div></div>}
</div>}
