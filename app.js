"use strict";
/* SkillPassport — demo MVP. All data stays in this browser (localStorage).
   No server, no real verification service yet. Demo data is labelled DEMO.
   Verification labels are never for sale and never faked. */
var KEYS={users:"sp_users",session:"sp_session",passports:"sp_passports",checks:"sp_checks",settings:"sp_settings",waitlist:"sp_waitlist"};
function load(key,fallback){try{var v=localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}}
function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true;}catch(e){toast("Storage full or blocked — could not save.");return false;}}
var state={
  users:load(KEYS.users,[]),
  session:load(KEYS.session,null),
  passports:load(KEYS.passports,[]),
  checks:load(KEYS.checks,[]),
  settings:load(KEYS.settings,{name:"",role:"",company:""})
};
function persist(){save(KEYS.users,state.users);save(KEYS.session,state.session);save(KEYS.passports,state.passports);save(KEYS.checks,state.checks);save(KEYS.settings,state.settings);}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function genCode(){var chars="ABCDEFGHJKMNPQRSTUVWXYZ23456789",code,tries=0;
  do{code="SP-";for(var i=0;i<6;i++)code+=chars[Math.floor(Math.random()*chars.length)];tries++;}
  while(state.passports.some(function(p){return p.code===code;})&&tries<50);return code;}
function hashPw(pw){var h=0;for(var i=0;i<pw.length;i++){h=((h<<5)-h+pw.charCodeAt(i))|0;}return "demo$"+h;}
function validUrl(u){try{var x=new URL(u);return x.protocol==="http:"||x.protocol==="https:";}catch(e){return false;}}
function fmtDate(d){if(!d)return"";var t=new Date(d);return isNaN(t)?esc(d):t.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
var toastTimer=null;
function toast(msg){var t=$("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show");},3200);}
function showErr(id,msg){var e=$(id);if(!e)return;e.textContent=msg;e.classList.add("show");}
function hideBox(id){var e=$(id);if(e){e.classList.remove("show");e.textContent="";}}
function showOk(id,msg){var e=$(id);if(!e)return;e.textContent=msg;e.classList.add("show");}

/* ---------- Auth (demo, browser-only) ---------- */
function currentUser(){if(!state.session)return null;return state.users.find(function(u){return u.id===state.session;})||null;}
function requireAuth(){if(!currentUser()){location.replace("login.html");return false;}return true;}
function doSignup(name,email,password){
  name=String(name||"").trim();email=String(email||"").trim().toLowerCase();
  if(name.length<2)return "Please enter your full name.";
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return "Please enter a valid email address.";
  if(String(password||"").length<6)return "Password must be at least 6 characters (demo only — never reuse a real password here).";
  if(state.users.some(function(u){return u.email===email;}))return "An account with this email already exists in this browser. Log in instead.";
  var u={id:uid(),name:name,email:email,pw:hashPw(password),createdAt:new Date().toISOString()};
  state.users.push(u);state.session=u.id;
  if(!state.settings.name)state.settings.name=name;
  persist();return null;
}
function doLogin(email,password){
  email=String(email||"").trim().toLowerCase();
  var u=state.users.find(function(x){return x.email===email;});
  if(!u)return "No demo account with this email in this browser. Sign up first, or use demo guest.";
  if(u.pw!==hashPw(String(password||"")))return "Wrong password for this demo account.";
  state.session=u.id;persist();return null;
}
function doGuest(){
  var u=state.users.find(function(x){return x.email==="guest@demo.local";});
  if(!u){u={id:uid(),name:"Demo Guest",email:"guest@demo.local",pw:"",isGuest:true,createdAt:new Date().toISOString()};state.users.push(u);}
  state.session=u.id;persist();loadDemo(true);
}
function doLogout(){state.session=null;persist();location.href="index.html";}

/* ---------- Passports ---------- */
function myPassports(){var u=currentUser();if(!u)return[];return state.passports.filter(function(p){return p.ownerId===u.id;});}
function findByCode(code){code=String(code||"").trim().toUpperCase();return state.passports.find(function(p){return p.code===code;})||null;}
function evidence(p){var v=0,s=0,u=0;(p.entries||[]).forEach(function(e){if(e.label==="verified")v++;else if(e.label==="self-claimed")s++;else u++;});
  var total=v+s+u;var score=total?Math.round((v*100+s*40)/total):0;
  return{verified:v,self:s,unverifiable:u,total:total,score:score,
    vPct:total?Math.round(v/total*100):0,sPct:total?Math.round(s/total*100):0,uPct:total?Math.round(u/total*100):0};}
function ratingSummary(p){var r=p.ratings||[];if(!r.length)return{count:0,avg:0};
  var sum=r.reduce(function(a,x){return a+x.stars;},0);return{count:r.length,avg:Math.round(sum/r.length*10)/10};}
function starsText(avg){var full=Math.round(avg),out="";for(var i=1;i<=5;i++)out+=i<=full?"★":"☆";return out;}
function labelChip(label){
  if(label==="verified")return '<span class="label verified">● Verified · proof linked</span>';
  if(label==="self-claimed")return '<span class="label self-claimed">● Self-claimed</span>';
  return '<span class="label unverifiable">● Unverifiable</span>';}
function initials(name){return String(name||"?").trim().split(/\s+/).slice(0,2).map(function(w){return w[0];}).join("").toUpperCase()||"?";}

/* ---------- Demo data (labelled DEMO, fictional) ---------- */
function loadDemo(silent){
  var existing=findByCode("SP-DEMO01");
  if(existing){if(!silent)toast("DEMO passport already loaded — code SP-DEMO01");return existing;}
  var demo={id:uid(),code:"SP-DEMO01",ownerId:"demo",isDemo:true,
    name:"Demo Candidate (DEMO)",role:"Frontend Developer · React (DEMO)",location:"Demo City",
    bio:"Fictional example passport so you can see labels, evidence mix and company check. Not a real person.",
    createdAt:new Date().toISOString(),
    entries:[
      {id:uid(),title:"DEMO: Shipped e-commerce storefront (fictional example)",skill:"React",type:"Project",label:"verified",proof:"https://example.com",how:"DEMO entry — in real use this links the live deployment anyone can open and re-check.",desc:"Example of a verified entry: proof link attached, checker note written.",date:"2026-11-15"},
      {id:uid(),title:"DEMO: JavaScript certificate (fictional example)",skill:"JavaScript",type:"Credential / Certificate",label:"verified",proof:"https://example.com",how:"DEMO entry — in real use this links the issuer verification page with credential ID.",desc:"Example credential entry with issuer proof link.",date:"2026-10-02"},
      {id:uid(),title:"DEMO: Led a 3-person hackathon team (fictional example)",skill:"Leadership",type:"Project",label:"self-claimed",proof:"",how:"",desc:"Example self-claimed entry: stated by the owner, no independent proof attached yet.",date:"2026-09-20"},
      {id:uid(),title:"DEMO: Internal dashboard at previous employer (fictional example)",skill:"Data Viz",type:"Employment",label:"unverifiable",proof:"",how:"",desc:"Example unverifiable entry: internal work with no public artifact — stays visibly unchecked.",date:"2026-08-10"}],
    ratings:[{id:uid(),stars:4,by:"Demo Hiring Co (DEMO)",note:"DEMO rating — example only.",date:new Date().toISOString()}],
    views:0};
  state.passports.push(demo);persist();
  if(!silent)toast("DEMO passport loaded — try code SP-DEMO01 in Company Check");
  return demo;
}

/* ---------- Rendering helpers ---------- */
function entryHtml(p,e,editable){
  var proof=e.proof&&validUrl(e.proof)?' · <a href="'+esc(e.proof)+'" target="_blank" rel="noopener noreferrer">Open proof ↗</a>':"";
  var how=e.how?'<p><b>How checked:</b> '+esc(e.how)+"</p>":"";
  var btns=editable?'<div class="actions"><button class="btn secondary small" data-edit-entry="'+esc(p.id)+":"+esc(e.id)+'">Edit entry</button><button class="btn danger small" data-del-entry="'+esc(p.id)+":"+esc(e.id)+'">Delete</button></div>':"";
  return '<div class="entry"><h4>'+esc(e.title)+'</h4>'+(e.desc?"<p>"+esc(e.desc)+"</p>":"")+how+
    '<div class="meta">'+labelChip(e.label)+"<span>"+esc(e.skill||"")+"</span><span>"+esc(e.type||"")+"</span><span>"+fmtDate(e.date)+"</span>"+proof+"</div>"+btns+"</div>";
}
function passportHtml(p,editable){
  var ev=evidence(p),rs=ratingSummary(p);
  var entries=(p.entries||[]).map(function(e){return entryHtml(p,e,editable);}).join("")||'<p style="color:var(--muted);margin-top:14px">No work entries yet. Add your first proof below.</p>';
  var rating=rs.count?'<span class="stars">'+starsText(rs.avg)+'</span> <b>'+rs.avg+"/5</b> · "+rs.count+" rating"+(rs.count>1?"s":""):'<span style="color:var(--muted);font-weight:600">No company ratings yet</span>';
  var btns=editable?'<div class="actions"><button class="btn secondary small" data-copy-code="'+esc(p.code)+'">Copy check code</button><button class="btn secondary small" data-view-public="'+esc(p.code)+'">Public view</button><button class="btn secondary small" data-edit-passport="'+esc(p.id)+'">Edit passport</button><button class="btn danger small" data-del-passport="'+esc(p.id)+'">Delete passport</button></div>':"";
  return '<div class="passport-head"><div class="avatar">'+esc(initials(p.name))+'</div><div><h3 style="font-size:1.3rem">'+esc(p.name)+(p.isDemo?' <span class="label self-claimed">DEMO</span>':"")+'</h3><p style="color:var(--muted)">'+esc(p.role||"")+(p.location?" · "+esc(p.location):"")+'</p></div><span class="code-chip" style="margin-left:auto">'+esc(p.code)+"</span></div>"+
    (p.bio?'<p style="color:var(--muted);margin-top:12px">'+esc(p.bio)+"</p>":"")+
    '<div class="meter"><i class="mv" style="width:'+ev.vPct+'%"></i><i class="ms" style="width:'+ev.sPct+'%"></i><i class="mu" style="width:'+ev.uPct+'%"></i></div>'+
    '<p style="font-weight:700;font-size:.92rem">Evidence score '+ev.score+"/100 · "+ev.verified+" verified · "+ev.self+" self-claimed · "+ev.unverifiable+" unverifiable</p>"+
    '<p style="margin-top:8px">'+rating+"</p>"+entries+btns;
}
function copyText(text,msg){
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){toast(msg);},function(){toast(text);});}
  else toast(text);
}
function interviewQuestions(p){
  var qs=[],ev=evidence(p);
  (p.entries||[]).forEach(function(e){
    if(e.label==="self-claimed")qs.push("Ask for proof of: "+e.title+" ("+(e.skill||"skill")+") — no independent evidence attached yet.");
    if(e.label==="unverifiable")qs.push("Probe in interview: "+e.title+" — marked unverifiable, so ask how the work can be demonstrated live.");
  });
  if(ev.verified)qs.push("Spot-check one verified entry live: open its proof link and ask the candidate to walk through it.");
  if(!qs.length)qs.push("All entries carry proof links — still open one live and ask the candidate to explain their exact contribution.");
  return qs.slice(0,5);
}

/* Mobile menu (public pages) */
(function(){var b=document.getElementById("menuToggle"),n=document.getElementById("navLinks");
if(b&&n){b.addEventListener("click",function(){var open=n.classList.toggle("open");
b.setAttribute("aria-expanded",open?"true":"false");b.textContent=open?"\u2715":"\u2630";});
n.addEventListener("click",function(e){if(e.target.closest("a")){n.classList.remove("open");b.textContent="\u2630";}});}})();
