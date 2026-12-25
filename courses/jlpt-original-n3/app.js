(function(){
"use strict";
const D = window.COURSE_DATA || {};
const PASS = (D.examInfo && D.examInfo.passingScore) || 700;
D.domains = D.domains || {}; D.exams = D.exams || []; D.resources = D.resources || []; D.services = D.services || []; D.glossary = D.glossary || [];
const DOMAINS = Object.keys(D.domains||{}).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))).map(k=>D.domains[k]).filter(Boolean);
const LESSONS = []; DOMAINS.forEach(d=>d.tasks.forEach(t=>t.lessons.forEach(l=>LESSONS.push(Object.assign({domainId:d.id,domainNum:d.number,taskId:t.id,taskTitle:t.title},l)))));
const LESSON_BY_ID = Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const skillDomain = s => "d"+String(s||"").split(".")[0];

/* ---------- users + persistence ---------- */
const USERS_KEY="jlpt-original-n3-users", CUR_KEY="jlpt-original-n3-current-user";
const pkey=u=>"jlpt-original-n3-progress-v1-"+u.toLowerCase().replace(/[^a-z0-9]+/g,"-");
const defaults=()=>({lessonsDone:{},quizHistory:[],examHistory:[],wrongBySkill:{},seenBySkill:{},roadmap:{},flash:{},days:{},examAttempt:null,lastLesson:null});
let USER=null, S=defaults();
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const lsDel=k=>{try{localStorage.removeItem(k);}catch(e){}};
function users(){try{return JSON.parse(lsGet(USERS_KEY)||"[]");}catch(e){return [];}}
function loadUser(name){
  USER=name.trim(); S=defaults();
  try{const raw=lsGet(pkey(USER)); if(raw) S=Object.assign(defaults(),JSON.parse(raw));}catch(e){}
  const u=users().filter(x=>x.toLowerCase()!==USER.toLowerCase()); u.unshift(USER); lsSet(USERS_KEY,JSON.stringify(u.slice(0,12))); lsSet(CUR_KEY,USER);
  document.getElementById("userName").textContent=USER;
  document.getElementById("gate").hidden=true; document.getElementById("app").hidden=false;
  touchDay(); render();
}
function save(){if(USER) lsSet(pkey(USER),JSON.stringify(S)); updateRail();}
function touchDay(){const k=new Date().toISOString().slice(0,10); if(!S.days[k]){S.days[k]=1; save();}}
function streak(){let n=0;const d=new Date();const today=d.toISOString().slice(0,10);if(!S.days[today])d.setDate(d.getDate()-1);for(;;){const k=d.toISOString().slice(0,10);if(S.days[k]){n++;d.setDate(d.getDate()-1);}else break;}return n;}
function showGate(){
  const g=document.getElementById("gate"); g.hidden=false; document.getElementById("app").hidden=true;
  const list=users();
  document.getElementById("gateProfiles").innerHTML=list.length?`<span class="eyebrow">Saved profiles on this device</span>`+list.map(u=>{let p=0;try{const s=JSON.parse(lsGet(pkey(u))||"{}");p=Object.keys(s.lessonsDone||{}).length;}catch(e){}return `<div class="profile"><span class="pn">${esc(u)}</span><span class="muted small num">${p}/${LESSONS.length} lessons</span><button type="button" class="btn sm" data-user="${esc(u)}">Continue</button></div>`}).join(""):"";
  g.querySelectorAll("[data-user]").forEach(b=>b.addEventListener("click",()=>loadUser(b.dataset.user)));
  const inp=document.getElementById("gateName"); inp.value=""; setTimeout(()=>inp.focus(),50);
}
document.getElementById("gateForm").addEventListener("submit",e=>{e.preventDefault();const v=document.getElementById("gateName").value.trim();if(v)loadUser(v);});
document.getElementById("switchUser").addEventListener("click",()=>{save();USER=null;lsDel(CUR_KEY);showGate();});
document.getElementById("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({app:"jlpt-original-n3-prep",user:USER,exported:new Date().toISOString(),progress:S},null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="jlpt-original-n3-progress-"+USER.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".json";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);toast("Progress file downloaded");
});
document.getElementById("importBtn").addEventListener("click",()=>document.getElementById("importFile").click());
document.getElementById("importFile").addEventListener("change",e=>{
  const f=e.target.files[0]; if(!f) return; const r=new FileReader();
  r.onload=()=>{try{const j=JSON.parse(r.result);const p=j.progress||j;if(!p||typeof p!=="object"||!("lessonsDone" in p))throw 0;S=Object.assign(defaults(),p);save();render();toast("Progress imported for "+USER);}catch(err){toast("That file is not an exported progress file");}e.target.value="";};
  r.readAsText(f);
});

/* ---------- utils ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md=s=>ruby(esc(s)).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/`(.+?)`/g,"<code class=\"mono\">$1</code>").replace(/(^|[\s(])\*(?!\s)([^*\n]+?)\*(?=[\s.,;:)]|$)/g,"$1<em>$2</em>");

/* jlpt-ext */ /* jlpt-ext2 */
const KANJI_RUN="[\\u3400-\\u9fff\\uf900-\\ufaff々〆ヶ0-9０-９]+";
const ruby=s=>s.replace(new RegExp("("+KANJI_RUN+")\\{([^{}]+?)\\}","g"),"<ruby>$1<rt>$2</rt></ruby>");
const plainJa=s=>String(s==null?"":s).replace(/\{[^{}]*\}/g,"").replace(/\*\*/g,"");
const SAY=[];
const sayBtn=(lines,label)=>{SAY.push(lines);return `<button type="button" class="say" data-say="${SAY.length-1}" aria-label="Play audio">▶ ${esc(label||"Play")}</button>`;};
function jaVoices(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];return v.filter(x=>/^ja/i.test(x.lang));}
function speak(lines){
  if(!window.speechSynthesis){toast("This browser cannot play Japanese audio");return;}
  speechSynthesis.cancel();
  const list=Array.isArray(lines)?lines:[{ja:lines}];const vs=jaVoices();const who=[];
  if(!vs.length)toast("No Japanese voice found: install one in your system settings");
  list.forEach(l=>{const t=plainJa(typeof l==="string"?l:l.ja);if(!t.trim())return;const u=new SpeechSynthesisUtterance(t);u.lang="ja-JP";u.rate=0.9;
    const w=(l&&l.who)||"";let k=who.indexOf(w);if(k<0){who.push(w);k=who.length-1;}
    if(vs.length)u.voice=vs[k%vs.length];u.pitch=vs.length>1?1:(k%2?0.8:1.15);speechSynthesis.speak(u);});
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-say]");if(!b)return;e.preventDefault();e.stopPropagation();const l=SAY[+b.dataset.say];if(l)speak(l);},true);
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{};
function furiToggle(){const k="jlpt-nofuri";if(localStorage.getItem(k)==="1")document.body.classList.add("nofuri");
  const b=document.createElement("button");b.type="button";b.className="furi-toggle";b.textContent="ふりがな";b.title="Show or hide furigana readings";
  b.setAttribute("aria-pressed",String(!document.body.classList.contains("nofuri")));
  b.addEventListener("click",()=>{const off=document.body.classList.toggle("nofuri");localStorage.setItem(k,off?"1":"0");b.setAttribute("aria-pressed",String(!off));});
  document.body.appendChild(b);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",furiToggle);else furiToggle();
const paras=s=>String(s).split(/\n\s*\n/).map(p=>`<p>${md(p).replace(/\n/g,"<br>")}</p>`).join("");
const qhtml=q=>`${q.passage?`<div class="passage" lang="ja">${paras(q.passage)}</div>`:""}${q.audio?`<div class="qaudio">${sayBtn(q.audio,"Play audio")}<span class="muted small">Listen, then answer.</span></div>`:""}${md(stem(q))}`;
const stem=q=>{const n=(q.answer||[]).length;if(q.type==="multi"&&!/select\s+(two|three|four)/i.test(q.question))return q.question.replace(/\s*$/,"")+" (Select "+({2:"TWO",3:"THREE",4:"FOUR"}[n]||n)+".)";return q.question;};
const L=["A","B","C","D","E","F","G"];
const pct=(a,b)=>b?Math.round(100*a/b):0;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const sameSet=(a,b)=>a.length===b.length&&a.slice().sort().join()===b.slice().sort().join();
function toast(m){const t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("show"),1800);}
function recordAnswer(q,correct){S.seenBySkill[q.skill]=(S.seenBySkill[q.skill]||0)+1; if(!correct) S.wrongBySkill[q.skill]=(S.wrongBySkill[q.skill]||0)+1;}
function scaled(correct,total){return Math.round(100+900*(correct/total));}
function nextLesson(){return LESSONS.find(l=>!S.lessonsDone[l.id])||null;}
function go(h){location.hash=h;}

/* ---------- nav ---------- */
const ICON={home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',map:'<svg viewBox="0 0 24 24"><path d="M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg>',quiz:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/></svg>',exam:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',cards:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/></svg>',ref:'<svg viewBox="0 0 24 24"><path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/></svg>',target:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>'};
const NAV=[["home","Home",ICON.home],["roadmap","Roadmap",ICON.map],["learn","Learn",ICON.book],["quiz","Quizzes",ICON.quiz],["exams","Practice exams",ICON.exam],["review","Weak skills",ICON.target],["flashcards","Flashcards",ICON.cards],["reference","Reference",ICON.ref]];
function renderNav(active){document.getElementById("nav").innerHTML=NAV.map(([h,t,ic])=>`<a href="#${h}" class="${active===h?"active":""}">${ic}<span>${t}</span></a>`).join("");}
function updateRail(){const done=LESSONS.filter(l=>S.lessonsDone[l.id]).length;const p=pct(done,LESSONS.length);document.getElementById("railLessons").textContent=p+"%";document.getElementById("railLessonsBar").style.width=p+"%";const s=streak();document.getElementById("railStreak").textContent=s+(s===1?" day":" days");}

/* ---------- roadmap ---------- */
const ROADMAP=D.roadmap||[];
function autoDone(a){
  if(!a) return null;
  const [kind,arg]=a.split(":");
  if(kind==="task"){const ids=arg.split(",");const ls=LESSONS.filter(l=>ids.includes(l.taskId));return ls.length>0&&ls.every(l=>S.lessonsDone[l.id]);}
  if(kind==="quiz"){return S.quizHistory.some(h=>h.quizId===arg&&pct(h.correct,h.total)>=80);}
  if(kind==="quizany"){return S.quizHistory.some(h=>h.quizId===arg);}
  if(kind==="exam"){return S.examHistory.some(h=>h.examId===arg);}
  if(kind==="examall"){return arg.split(",").every(id=>S.examHistory.some(h=>h.examId===id));}
  return null;
}
function itemDone(it){const a=autoDone(it.auto); return a===null?!!S.roadmap[it.id]:a;}
function weekProgress(w){const d=w.items.filter(itemDone).length;return [d,w.items.length];}
function currentWeek(){return ROADMAP.find(w=>weekProgress(w)[0]<weekProgress(w)[1])||ROADMAP[ROADMAP.length-1];}

/* ---------- views ---------- */
const V={};
V.home=()=>{
  const done=LESSONS.filter(l=>S.lessonsDone[l.id]).length;
  const lastExam=S.examHistory[S.examHistory.length-1];
  const w=currentWeek();const nextItem=w.items.find(it=>!itemDone(it));
  const nl=S.lastLesson&&!S.lessonsDone[S.lastLesson]?LESSON_BY_ID[S.lastLesson]:nextLesson();
  const weak=Object.entries(S.wrongBySkill).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return `<div class="row between"><h1>Hi ${esc(USER)}</h1><span class="pill accent">${w.n===0?"Getting started":"Week "+w.n+" of 6"}</span></div>
  ${nl?`<a class="continue" href="#lesson-${nl.id}" style="text-decoration:none;color:inherit"><div><span class="eyebrow">Continue learning</span><div style="font-weight:600;margin-top:2px">${nl.id} · ${esc(nl.title)}</div><div class="muted small">Domain ${nl.domainNum} · ${nl.minutes||10} min</div></div><span class="btn primary">Open lesson</span></a>`:`<div class="continue"><div><span class="eyebrow">All lessons complete</span><div style="font-weight:600;margin-top:2px">Keep drilling with practice exams and weak-skill quizzes.</div></div><a class="btn primary" href="#exams">Practice exams</a></div>`}
  ${nextItem?`<div class="card row between"><div><span class="eyebrow">Next on the roadmap</span><div style="margin-top:2px">${esc(nextItem.t)}</div></div><a class="btn sm" href="${nextItem.link}">Go</a></div>`:""}
  <div class="grid-3">
    <div class="card stat"><span class="v num">${pct(done,LESSONS.length)}%</span><span class="l">Lessons · ${done}/${LESSONS.length}</span></div>
    <div class="card stat"><span class="v num">${S.quizHistory.length}</span><span class="l">Quiz attempts</span></div>
    <div class="card stat"><span class="v num">${lastExam?scaled(lastExam.correct,lastExam.total):"—"}</span><span class="l">${lastExam?("Last exam · est. scaled (pass 700)").replace("700",PASS):"No practice exam yet"}</span></div>
  </div>
  <div class="card">
    <h3>Progress by domain</h3>
    <div class="weights" style="margin-top:12px">${DOMAINS.map(d=>{const ls=LESSONS.filter(l=>l.domainId===d.id);const dn=ls.filter(l=>S.lessonsDone[l.id]).length;const best=Math.max(0,...S.quizHistory.filter(h=>h.quizId===d.id).map(h=>pct(h.correct,h.total)));return `<div class="wrow" style="--c:var(--${d.id})"><a class="pill ${d.id}" href="#learn-${d.id}" style="text-decoration:none">D${d.number} · ${d.weight}%</a><div><div class="small" style="margin-bottom:4px">${esc(d.title)}</div><div class="bar"><i style="width:${pct(dn,ls.length)}%"></i></div></div><span class="num muted small">${dn}/${ls.length} · quiz ${best?best+"%":"—"}</span></div>`}).join("")}</div>
  </div>
  ${weak.length?`<div class="card"><h3>Skills to revisit</h3><div class="lesson-list" style="margin-top:10px">${weak.map(([s,n])=>{const l=LESSON_BY_ID[s];return l?`<a class="lesson-item" href="#lesson-${s}"><span class="id">${s}</span><span>${esc(l.title)}</span><span class="pill bad">${n} wrong</span></a>`:""}).join("")}</div></div>`:""}`;
};

V.roadmap=()=>{
  const total=ROADMAP.reduce((a,w)=>a+w.items.length,0), done=ROADMAP.reduce((a,w)=>a+weekProgress(w)[0],0);
  let activeSet=false;
  return `<div class="row between"><h1>Roadmap</h1><span class="num muted small">${done}/${total} items</span></div>
  <div class="bar"><i style="width:${pct(done,total)}%"></i></div>
  <p class="muted small">About 1 hour a day for 6 weeks. Items linked to lessons, quizzes and exams tick themselves.</p>
  <div class="timeline">${ROADMAP.map(w=>{const [d,t]=weekProgress(w);const isDone=d===t;const isActive=!isDone&&!activeSet;if(isActive)activeSet=true;return `
    <div class="week ${isDone?"done":""} ${isActive?"active":""}">
      <div class="wk"><small>${w.label}</small>${w.n}</div>
      <div class="body">
        <div class="row between"><h3>${esc(w.title)}</h3><span class="pill ${isDone?"ok":isActive?"accent":""}">${isDone?"Done":isActive?"In progress":w.hours}</span></div>
        <div class="tasks">${w.items.map(it=>{const dn=itemDone(it);const auto=autoDone(it.auto)!==null;return `<div class="task ${dn?"done":""}"><input type="checkbox" id="rm-${it.id}" ${dn?"checked":""} ${auto?"disabled":""} data-rm="${it.id}"><span class="t">${esc(it.t)}</span><a class="btn sm ghost" href="${it.link}">Open</a></div>`}).join("")}</div>
      </div>
    </div>`}).join("")}</div>`;
};
V.roadmap.after=()=>{document.querySelectorAll("[data-rm]").forEach(cb=>cb.addEventListener("change",e=>{S.roadmap[e.target.dataset.rm]=e.target.checked;save();render();}));};

V.learn=(domainId)=>{
  if(!DOMAINS.length) return `<div class="empty">Lesson data has not loaded. Make sure the data folder sits next to this page.</div>`;
  const d=domainId?D.domains[domainId]:null;
  if(!d){
    return `<h1>Learn</h1>
    <div class="grid-2">${DOMAINS.map(d=>{const ls=LESSONS.filter(l=>l.domainId===d.id);const dn=ls.filter(l=>S.lessonsDone[l.id]).length;const mins=ls.reduce((a,l)=>a+(l.minutes||10),0);return `<a class="card stripe ${d.id}" href="#learn-${d.id}" style="text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:10px"><div class="row between"><span class="pill ${d.id}">Domain ${d.number} · ${d.weight}%</span><span class="muted num small">~${Math.round(mins/60*10)/10} h</span></div><h3>${esc(d.title)}</h3><div class="bar"><i style="width:${pct(dn,ls.length)}%"></i></div><span class="muted num small">${dn}/${ls.length} lessons</span></a>`}).join("")}</div>`;
  }
  const ls=LESSONS.filter(l=>l.domainId===d.id);const dn=ls.filter(l=>S.lessonsDone[l.id]).length;
  return `<div><a href="#learn" class="muted small">← All domains</a><div class="row between" style="margin-top:8px"><h1>${esc(d.title)}</h1><span class="pill ${d.id}">Domain ${d.number} · ${d.weight}%</span></div><p class="muted small" style="margin-top:6px;max-width:70ch">${esc(d.summary||"")}</p></div>
  <div class="row between"><div style="flex:1;min-width:200px"><div class="bar"><i style="width:${pct(dn,ls.length)}%"></i></div></div><span class="num muted small">${dn}/${ls.length}</span><a class="btn primary sm" href="#quiz-${d.id}">Domain quiz (${(d.quiz||[]).length})</a></div>
  ${d.tasks.map(t=>`<div style="display:flex;flex-direction:column;gap:8px"><div><span class="eyebrow">Task ${t.id}</span><h3>${esc(t.title)}</h3></div><div class="lesson-list">${t.lessons.map(l=>`<a class="lesson-item ${S.lessonsDone[l.id]?"done":""}" href="#lesson-${l.id}"><span class="mark">${S.lessonsDone[l.id]?"✓":""}</span><span><span class="id">${l.id}</span> &nbsp;${esc(l.title)}</span><span class="muted num small">${l.minutes||10} min</span></a>`).join("")}</div></div>`).join("")}`;
};

function block(b){
  switch(b.type){
    case "p":return `<p>${md(b.text)}</p>`;
    case "h":return `<h3>${esc(b.text)}</h3>`;
    case "ul":return `<ul>${(b.items||[]).map(i=>`<li>${md(i)}</li>`).join("")}</ul>`;
    case "ol":return `<ol>${(b.items||[]).map(i=>`<li>${md(i)}</li>`).join("")}</ol>`;
    case "table":return `<div class="tablewrap"><table><thead><tr>${(b.headers||[]).map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${(b.rows||[]).map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "callout":{const k=b.kind||"definition";const lab={"exam-tip":"TIP",aws:"AWS",warning:"!",example:"EG",definition:"DEF"}[k]||"i";return `<div class="callout ${k}"><span class="ic">${lab}</span><div>${b.title?`<div class="t">${ruby(esc(b.title))}</div>`:""}${md(b.text)}</div></div>`;}
    case "ex":return `<div class="ex"><div class="ja" lang="ja">${md(b.ja)} ${sayBtn([{ja:b.ja}],"")}</div>${b.en?`<div class="en muted">${md(b.en)}</div>`:""}${b.note?`<div class="note small">${md(b.note)}</div>`:""}</div>`;
    case "listen":return `<div class="listen"><div class="row between"><span class="eyebrow">Listening</span>${sayBtn(b.lines||[],"Play")}</div>${b.title?`<div class="t">${md(b.title)}</div>`:""}<details><summary>Show script</summary><div class="script" lang="ja">${(b.lines||[]).map(l=>`<div>${l.who?`<b>${esc(l.who)}：</b>`:""}${md(l.ja)}</div>`).join("")}</div>${b.en?`<div class="muted small" style="margin-top:8px">${md(b.en)}</div>`:""}</details></div>`;
    case "scenario":return `<div class="scenario"><div class="sit"><span class="eyebrow">Scenario</span><div>${md(b.situation)}</div></div><div class="q">${md(b.question)}</div><div class="ans"><details><summary>Show answer</summary><div style="margin-top:8px">${md(b.answer)}</div></details></div></div>`;
    default:return b.text?`<p>${md(b.text)}</p>`:"";
  }
}
V.lesson=(id)=>{
  const l=LESSON_BY_ID[id]; if(!l) return `<div class="empty">Lesson ${esc(id)} not found.</div>`;
  S.lastLesson=id; save();
  const idx=LESSONS.indexOf(l);const prev=LESSONS[idx-1],next=LESSONS[idx+1];const done=!!S.lessonsDone[l.id];
  const d=D.domains[l.domainId];
  return `<div><a href="#learn-${l.domainId}" class="muted small">← Domain ${l.domainNum} · ${esc(d.title)}</a>
    <div class="row" style="margin-top:8px"><span class="pill ${l.domainId}">Skill ${l.id}</span><span class="pill">${l.minutes||10} min</span>${done?'<span class="pill ok">Done</span>':""}</div>
    <h1 style="margin-top:8px">${esc(l.title)}</h1>
    <p class="muted small" style="margin-top:6px">${esc(l.skill)}</p></div>
  ${l.examTips&&l.examTips.length?`<div class="takeaways"><span class="eyebrow" style="color:var(--accent)">Remember for the exam</span><ul>${l.examTips.map(t=>`<li>${md(t)}</li>`).join("")}</ul></div>`:""}
  <div class="content">${(l.content||[]).map(block).join("")}</div>
  ${l.keyTerms&&l.keyTerms.length?`<details class="acc"><summary>Key terms (${l.keyTerms.length})</summary><div class="inner"><div class="terms">${l.keyTerms.map(t=>`<div class="term"><b>${md(t.term)}</b>${md(t.def)}</div>`).join("")}</div></div></details>`:""}
  ${l.sources&&l.sources.length?`<details class="acc"><summary>Sources (${l.sources.length})</summary><div class="inner sources">${l.sources.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join("")}</div></details>`:""}
  <div class="row between" style="padding:14px 16px;border-radius:10px;background:var(--surface-2)"><b>${done?"Completed":"Done with this lesson?"}</b><div class="row"><button class="btn ${done?"":"primary"}" id="markDone">${done?"Mark not done":"Mark complete"}</button><a class="btn" href="#quiz-${l.domainId}">Domain quiz</a></div></div>
  <div class="lesson-nav">${prev?`<a class="btn" href="#lesson-${prev.id}">← ${prev.id} ${esc(prev.title)}</a>`:"<span></span>"}${next?`<a class="btn primary" href="#lesson-${next.id}">${next.id} ${esc(next.title)} →</a>`:`<a class="btn primary" href="#quiz-${l.domainId}">Domain quiz →</a>`}</div>`;
};
V.lesson.after=(id)=>{document.getElementById("markDone").addEventListener("click",()=>{const l=LESSON_BY_ID[id];const idx=LESSONS.indexOf(l);const next=LESSONS[idx+1];if(S.lessonsDone[id]){delete S.lessonsDone[id];save();render();toast("Lesson reopened");}else{S.lessonsDone[id]=true;touchDay();save();toast("Marked complete");if(next)go("lesson-"+next.id);else go("quiz-"+l.domainId);}});};

/* ---------- quiz hub ---------- */
V.quiz=()=>{
  const weakSkills=Object.keys(S.wrongBySkill);
  return `<h1>Quizzes</h1><p class="muted small">Feedback after every question. Aim for 80%+ per domain.</p>
  <div class="grid-2">${DOMAINS.map(d=>{const hist=S.quizHistory.filter(h=>h.quizId===d.id);const best=Math.max(0,...hist.map(h=>pct(h.correct,h.total)));return `<div class="card stripe ${d.id}" style="display:flex;flex-direction:column;gap:8px"><div class="row between"><span class="pill ${d.id}">Domain ${d.number}</span><span class="muted small">${(d.quiz||[]).length} questions</span></div><h3>${esc(d.title)}</h3><div class="row between"><span class="muted small">${hist.length?hist.length+" attempt"+(hist.length>1?"s":"")+" · best "+best+"%":"Not attempted"}</span><a class="btn primary sm" href="#quiz-${d.id}">Start</a></div></div>`}).join("")}</div>
  <div class="grid-2">
    <div class="card row between"><div><b>Mixed diagnostic</b><div class="muted small">30 random questions, all domains</div></div><a class="btn sm" href="#quiz-mixed">Start</a></div>
    <div class="card row between"><div><b>Weak-skills quiz</b><div class="muted small">${weakSkills.length?weakSkills.length+" skills flagged":"Nothing flagged yet"}</div></div><a class="btn sm ${weakSkills.length?"":"disabled"}" href="#quiz-weak">Start</a></div>
  </div>
  ${S.quizHistory.length?`<div class="tablewrap"><table><thead><tr><th>Date</th><th>Quiz</th><th>Score</th><th></th></tr></thead><tbody>${S.quizHistory.slice(-8).reverse().map(h=>{const p=pct(h.correct,h.total);return `<tr><td class="muted">${new Date(h.date).toLocaleDateString()}</td><td>${esc(h.title)}</td><td class="num">${h.correct}/${h.total} · <b>${p}%</b></td><td><span class="pill ${p>=80?"ok":p>=70?"warn":"bad"}">${p>=80?"Strong":p>=70?"Borderline":"Review"}</span></td></tr>`}).join("")}</tbody></table></div>`:""}`;
};

/* ---------- quiz runner ---------- */
let Q=null;
function buildQuiz(kind){
  if(kind==="mixed"){const per={d1:7,d2:9,d3:7,d4:7};let qs=[];DOMAINS.forEach(d=>qs=qs.concat(shuffle(d.quiz||[]).slice(0,DOMAINS.length>4?Math.max(3,Math.round(30/DOMAINS.length)):(per[d.id]||7))));return {quizId:"mixed",title:"Mixed diagnostic",questions:shuffle(qs)};}
  if(kind==="weak"){const ws=Object.keys(S.wrongBySkill);let qs=[];DOMAINS.forEach(d=>qs=qs.concat((d.quiz||[]).filter(q=>ws.includes(q.skill))));D.exams.forEach(e=>qs=qs.concat(e.questions.filter(q=>ws.includes(q.skill))));return {quizId:"weak",title:"Weak-skills quiz",questions:shuffle(qs).slice(0,20)};}
  const d=D.domains[kind]; if(!d) return null;
  return {quizId:d.id,title:"Domain "+d.number+" quiz",questions:shuffle(d.quiz||[])};
}
V.quizRun=(kind)=>{
  if(!Q||Q.quizId!==kind){Q=buildQuiz(kind);if(!Q)return `<div class="empty">Quiz not found.</div>`;Q.i=0;Q.answers={};Q.revealed={};Q.sel=[];Q.finished=false;}
  if(!Q.questions.length) return `<div class="empty">No questions available yet.</div>`;
  if(Q.i>=Q.questions.length){return quizSummary();}
  const q=Q.questions[Q.i];const rev=Q.revealed[Q.i];const isMulti=q.type==="multi";const ans=q.answer||[];const sel=Q.sel;
  return `<div class="row between"><a href="#quiz" class="muted small">← Quizzes</a><span class="muted num small">${esc(Q.title)} · ${Q.i+1} of ${Q.questions.length}</span></div>
  <div class="bar"><i style="width:${pct(Q.i,Q.questions.length)}%"></i></div>
  <div class="card pad-lg qcard">
    <div class="qhead"><div class="row"><span class="pill ${skillDomain(q.skill)}">Skill ${esc(q.skill)}</span><span class="pill">${isMulti?"Select "+(ans.length===2?"TWO":ans.length===3?"THREE":ans.length):"One answer"}</span></div><a class="muted small" href="#lesson-${esc(q.skill)}">Lesson ${esc(q.skill)}</a></div>
    <div class="qtext">${qhtml(q)}</div>
    <div class="opts">${q.options.map((o,i)=>{let cls="opt";if(rev){if(ans.includes(i)&&sel.includes(i))cls+=" correct";else if(ans.includes(i))cls+=" missed";else if(sel.includes(i))cls+=" wrong";}else if(sel.includes(i))cls+=" sel";return `<button class="${cls}" data-opt="${i}" ${rev?"disabled":""}><span class="k">${L[i]}</span><span>${md(o)}</span></button>`}).join("")}</div>
    ${rev?`<div class="explain ${sameSet(sel,ans)?"ok":"bad"}"><div class="verdict">${sameSet(sel,ans)?"Correct":"Incorrect · answer: "+ans.map(i=>L[i]).join(", ")}</div>${md(q.explanation)}</div>`:""}
    <div class="row" style="justify-content:flex-end">${rev?`<button class="btn primary" id="qNext">${Q.i+1<Q.questions.length?"Next →":"Results"}</button>`:`<button class="btn primary" id="qCheck" ${sel.length?"":"disabled"}>Check</button>`}</div>
  </div>`;
};
V.quizRun.after=()=>{
  if(!Q||Q.i>=Q.questions.length){const r=document.getElementById("qRetry");if(r)r.addEventListener("click",()=>{Q=null;render();});return;}
  const q=Q.questions[Q.i];const isMulti=q.type==="multi";
  document.querySelectorAll("[data-opt]").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.opt;if(isMulti){Q.sel=Q.sel.includes(i)?Q.sel.filter(x=>x!==i):Q.sel.concat(i);}else Q.sel=[i];render();}));
  const c=document.getElementById("qCheck");if(c)c.addEventListener("click",()=>{Q.revealed[Q.i]=true;Q.answers[Q.i]=Q.sel.slice();recordAnswer(q,sameSet(Q.sel,q.answer));touchDay();save();render();});
  const n=document.getElementById("qNext");if(n)n.addEventListener("click",()=>{Q.i++;Q.sel=[];if(Q.i>=Q.questions.length)finishQuiz();render();window.scrollTo({top:0});});
  document.onkeydown=(ev)=>{if(ev.target.tagName==="INPUT")return;const idx=L.indexOf(ev.key.toUpperCase());if(idx>=0){const o=document.querySelector(`[data-opt="${idx}"]`);if(o&&!o.disabled)o.click();}if(ev.key==="Enter"){const b=document.getElementById("qCheck")||document.getElementById("qNext");if(b&&!b.disabled)b.click();}};
};
function finishQuiz(){if(Q.finished)return;Q.finished=true;const correct=Q.questions.filter((q,i)=>sameSet(Q.answers[i]||[],q.answer)).length;S.quizHistory.push({date:Date.now(),quizId:Q.quizId,title:Q.title,correct,total:Q.questions.length});save();}
function quizSummary(){
  const correct=Q.questions.filter((q,i)=>sameSet(Q.answers[i]||[],q.answer)).length;const p=pct(correct,Q.questions.length);
  const bySkill={};Q.questions.forEach((q,i)=>{bySkill[q.skill]=bySkill[q.skill]||{c:0,t:0};bySkill[q.skill].t++;if(sameSet(Q.answers[i]||[],q.answer))bySkill[q.skill].c++;});
  const weak=Object.entries(bySkill).filter(([s,v])=>v.c<v.t);
  return `<a href="#quiz" class="muted small">← Quizzes</a>
  <div class="score-big"><span class="eyebrow">${esc(Q.title)}</span><span class="n num">${p}%</span><span>${correct} of ${Q.questions.length} correct</span><span class="pill ${p>=80?"ok":p>=70?"warn":"bad"}">${p>=80?"Strong":p>=70?"Borderline":"Review the lessons below"}</span></div>
  ${weak.length?`<div><h3 style="margin-bottom:8px">Missed skills</h3><div class="lesson-list">${weak.map(([s,v])=>{const l=LESSON_BY_ID[s];return `<a class="lesson-item" href="#lesson-${s}"><span class="id">${s}</span><span>${l?esc(l.title):"Lesson"}</span><span class="pill bad">${v.c}/${v.t}</span></a>`}).join("")}</div></div>`:""}
  <div class="row"><button class="btn primary" id="qRetry">Retake (reshuffled)</button><a class="btn" href="#exams">Practice exams</a></div>`;
}

/* ---------- exams ---------- */
V.exams=()=>{
  const A=S.examAttempt;
  return `<h1>Practice exams</h1><p class="muted small">${esc((D.examInfo||{}).examsIntro||"")}</p>
  ${A&&!A.submitted?`<div class="card stripe row between" style="border-left-color:var(--warn)"><div><b>Attempt in progress</b><div class="muted small">${esc((D.exams.find(e=>e.id===A.examId)||{}).title||"")} · ${Object.keys(A.answers).length} answered</div></div><div class="row"><a class="btn primary sm" href="#exam-${A.examId}">Resume</a><button class="btn sm" id="abandon">Abandon</button></div></div>`:""}
  <div class="grid-2">${D.exams.map(e=>{const hist=S.examHistory.filter(h=>h.examId===e.id);const best=hist.length?Math.max(...hist.map(h=>pct(h.correct,h.total))):null;return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><span class="pill accent">${e.questions.length} questions · ${e.durationMinutes} min</span><h3>${esc(e.title)}</h3><div class="row between"><span class="muted small">${hist.length?hist.length+" attempt"+(hist.length>1?"s":"")+" · best "+best+"%":"Not attempted"}</span><a class="btn primary sm" href="#exam-${e.id}">${A&&A.examId===e.id&&!A.submitted?"Resume":"Start"}</a></div></div>`}).join("")}</div>
  ${S.examHistory.length?`<div class="tablewrap"><table><thead><tr><th>Date</th><th>Paper</th><th>Raw</th><th>Est.</th>${DOMAINS.map((d,i)=>"<th>D"+(i+1)+"</th>").join("")}<th></th></tr></thead><tbody>${S.examHistory.slice().reverse().map(h=>`<tr><td class="muted">${new Date(h.date).toLocaleDateString()}</td><td>${esc(h.title)}</td><td class="num">${h.correct}/${h.total}</td><td class="num"><b>${scaled(h.correct,h.total)}</b></td>${DOMAINS.map((d,i)=>i+1).map(n=>`<td class="num">${h.byDomain&&h.byDomain[n]?pct(h.byDomain[n].c,h.byDomain[n].t)+"%":"—"}</td>`).join("")}<td><span class="pill ${scaled(h.correct,h.total)>=PASS?"ok":"bad"}">${scaled(h.correct,h.total)>=PASS?"Pass":"Fail"}</span></td></tr>`).join("")}</tbody></table></div>`:""}
  <details class="acc"><summary>Exam-day tactics</summary><div class="inner"><ul style="margin:0;padding-left:1.2em;display:flex;flex-direction:column;gap:6px;font-size:.95rem"><li>About 2 minutes per question. Flag and move on after 90 seconds.</li><li>Underline the qualifier: MOST cost-effective, FIRST step, LEAST risk, Select TWO.</li><li>Options that require coding, configuring or tuning are out of scope. Eliminate them.</li><li>"Baseline first", "human oversight", "cross-functional", "pilot then scale" are usually the strategist's answer.</li><li>No penalty for guessing. Never leave a question blank.</li></ul></div></details>`;
};
V.exams.after=()=>{const a=document.getElementById("abandon");if(a)a.addEventListener("click",()=>{S.examAttempt=null;save();render();toast("Attempt discarded");});};

let examTimer=null;
V.exam=(examId)=>{
  const e=D.exams.find(x=>x.id===examId); if(!e) return `<div class="empty">Exam not found.</div>`;
  let A=S.examAttempt;
  if(!A||A.examId!==examId){
    if(A&&!A.submitted){return `<div class="card"><b>Another attempt is in progress.</b><p class="muted small" style="margin:6px 0 12px">Finish or abandon it from the Practice exams page first.</p><a class="btn" href="#exams">Practice exams</a></div>`;}
    return `<a href="#exams" class="muted small">← Practice exams</a><h1>${esc(e.title)}</h1>
    <div class="card pad-lg" style="display:flex;flex-direction:column;gap:12px"><ul style="margin:0;padding-left:1.2em;display:flex;flex-direction:column;gap:6px"><li>${e.questions.length} questions, ${e.durationMinutes} minutes. The timer keeps running if you close the tab.</li><li>Multiple-response questions need every correct option for credit.</li><li>Flag questions and jump around with the navigator. Unanswered scores zero.</li><li>Answers save after every click. Keys: <span class="kbd">A</span>–<span class="kbd">E</span> select, <span class="kbd">←</span> <span class="kbd">→</span> move.</li></ul><div class="row"><button class="btn primary" id="beginExam">Begin timed exam</button><a class="btn" href="#exams">Cancel</a></div></div>`;
  }
  if(A.submitted){return examResults(e,A);}
  const i=A.cur||0;const q=e.questions[i];const sel=A.answers[q.id]||[];const isMulti=q.type==="multi";const answered=Object.keys(A.answers).length;
  const remaining=Math.max(0,A.start+e.durationMinutes*60000-Date.now());
  return `<div class="exam-layout">
    <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
      <div class="row between"><span class="muted num small">${esc(e.title)} · ${i+1} of ${e.questions.length}</span><span class="pill">${isMulti?"Select "+((q.answer||[]).length===2?"TWO":(q.answer||[]).length===3?"THREE":(q.answer||[]).length):"One answer"}</span></div>
      <div class="card pad-lg qcard">
        <div class="qtext">${qhtml(q)}</div>
        <div class="opts">${q.options.map((o,k)=>`<button class="opt ${sel.includes(k)?"sel":""}" data-opt="${k}"><span class="k">${L[k]}</span><span>${md(o)}</span></button>`).join("")}</div>
        <div class="row between"><button class="btn sm ${A.flags&&A.flags[q.id]?"primary":""}" id="flagBtn">${A.flags&&A.flags[q.id]?"⚑ Flagged":"⚐ Flag"}</button><div class="row"><button class="btn" id="prevQ" ${i===0?"disabled":""}>← Prev</button><button class="btn primary" id="nextQ" ${i===e.questions.length-1?"disabled":""}>Next →</button></div></div>
      </div>
    </div>
    <aside class="side">
      <div class="card" style="display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Time left</span><span class="timer ${remaining<10*60000?"low":""}" id="timer">${fmtTime(remaining)}</span><div class="muted num small">${answered}/${e.questions.length} answered · ${Object.keys(A.flags||{}).length} flagged</div></div>
      <div class="card"><div class="qnav">${e.questions.map((qq,k)=>`<button data-jump="${k}" class="${A.answers[qq.id]?"answered":""} ${A.flags&&A.flags[qq.id]?"flag":""} ${k===i?"cur":""}">${k+1}</button>`).join("")}</div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><button class="btn primary" id="submitExam">Submit exam</button>${answered<e.questions.length?`<span class="muted small">${e.questions.length-answered} unanswered</span>`:""}<div id="confirmBox" hidden style="display:flex;flex-direction:column;gap:8px;padding-top:6px;border-top:1px solid var(--line)"><b class="small">Submit and end?</b><div class="row"><button class="btn sm primary" id="confirmSubmit">Yes, submit</button><button class="btn sm" id="cancelSubmit">Keep going</button></div></div></div>
    </aside>
  </div>`;
};
function fmtTime(ms){const s=Math.floor(ms/1000);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":":"")+String(m).padStart(2,"0")+":"+String(x).padStart(2,"0");}
V.exam.after=(examId)=>{
  const e=D.exams.find(x=>x.id===examId);if(!e)return;
  const b=document.getElementById("beginExam");if(b){b.addEventListener("click",()=>{S.examAttempt={examId,start:Date.now(),answers:{},flags:{},cur:0,submitted:false};touchDay();save();render();});return;}
  const A=S.examAttempt;if(!A||A.submitted){const r=document.getElementById("retakeExam");if(r)r.addEventListener("click",()=>{S.examAttempt=null;save();render();});bindReviewFilters();return;}
  const q=e.questions[A.cur||0];const isMulti=q.type==="multi";
  document.querySelectorAll("[data-opt]").forEach(btn=>btn.addEventListener("click",()=>{const k=+btn.dataset.opt;let sel=A.answers[q.id]||[];if(isMulti)sel=sel.includes(k)?sel.filter(x=>x!==k):sel.concat(k);else sel=[k];if(sel.length)A.answers[q.id]=sel;else delete A.answers[q.id];save();render();}));
  document.querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>{A.cur=+btn.dataset.jump;save();render();window.scrollTo({top:0});}));
  document.getElementById("prevQ").addEventListener("click",()=>{A.cur=Math.max(0,(A.cur||0)-1);save();render();window.scrollTo({top:0});});
  document.getElementById("nextQ").addEventListener("click",()=>{A.cur=Math.min(e.questions.length-1,(A.cur||0)+1);save();render();window.scrollTo({top:0});});
  document.getElementById("flagBtn").addEventListener("click",()=>{A.flags=A.flags||{};if(A.flags[q.id])delete A.flags[q.id];else A.flags[q.id]=true;save();render();});
  document.getElementById("submitExam").addEventListener("click",()=>{document.getElementById("confirmBox").hidden=false;});
  document.getElementById("cancelSubmit").addEventListener("click",()=>{document.getElementById("confirmBox").hidden=true;});
  document.getElementById("confirmSubmit").addEventListener("click",()=>submitExam(e));
  clearInterval(examTimer);
  examTimer=setInterval(()=>{const t=document.getElementById("timer");if(!t||!S.examAttempt||S.examAttempt.submitted){clearInterval(examTimer);return;}const rem=Math.max(0,S.examAttempt.start+e.durationMinutes*60000-Date.now());t.textContent=fmtTime(rem);if(rem<10*60000)t.classList.add("low");if(rem<=0){clearInterval(examTimer);submitExam(e);toast("Time is up. Exam submitted.");}},1000);
  document.onkeydown=(ev)=>{if(ev.target.tagName==="INPUT")return;if(ev.key==="ArrowRight"){const n=document.getElementById("nextQ");if(n&&!n.disabled)n.click();}if(ev.key==="ArrowLeft"){const p=document.getElementById("prevQ");if(p&&!p.disabled)p.click();}const idx=L.indexOf(ev.key.toUpperCase());if(idx>=0){const o=document.querySelector(`[data-opt="${idx}"]`);if(o)o.click();}};
};
function submitExam(e){
  const A=S.examAttempt;if(!A||A.submitted)return;
  A.submitted=true;A.end=Date.now();
  const byDomain={};let correct=0;
  e.questions.forEach(q=>{const ok=sameSet(A.answers[q.id]||[],q.answer);byDomain[q.domain]=byDomain[q.domain]||{c:0,t:0};byDomain[q.domain].t++;if(ok){correct++;byDomain[q.domain].c++;}recordAnswer(q,ok);});
  S.examHistory.push({date:A.end,examId:e.id,title:e.title,correct,total:e.questions.length,byDomain,minutes:Math.round((A.end-A.start)/60000)});
  touchDay();save();render();window.scrollTo({top:0});document.onkeydown=null;
}
function examResults(e,A){
  const res=S.examHistory.slice().reverse().find(h=>h.examId===e.id)||{correct:0,total:e.questions.length,byDomain:{}};
  const p=pct(res.correct,res.total);const sc=scaled(res.correct,res.total);
  const bySkill={};e.questions.forEach(q=>{bySkill[q.skill]=bySkill[q.skill]||{c:0,t:0};bySkill[q.skill].t++;if(sameSet(A.answers[q.id]||[],q.answer))bySkill[q.skill].c++;});
  const weak=Object.entries(bySkill).filter(([s,v])=>v.c<v.t).sort((a,b)=>(b[1].t-b[1].c)-(a[1].t-a[1].c));
  const r=54,circ=2*Math.PI*r;
  return `<div class="row between"><a href="#exams" class="muted small">← Practice exams</a><button class="btn sm" id="retakeExam">New attempt</button></div>
  <div class="grid-2">
    <div class="score-big"><span class="eyebrow">${esc(e.title)}</span>
      <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Score ${p} percent"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${sc>=PASS?"var(--ok)":"var(--bad)"}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ*p/100} ${circ}" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="26" fill="var(--fg)">${p}%</text></svg>
      <span class="n num" style="font-size:2rem">${sc}</span><span class="muted small">${("estimated scaled score · pass 700").replace("700",PASS)}</span><span class="pill ${sc>=PASS?"ok":"bad"}">${sc>=PASS?"PASS":"BELOW PASS"}</span><span class="muted num small">${res.correct}/${res.total} · ${res.minutes||0} min</span></div>
    <div class="card"><h3>By domain</h3><div class="weights" style="margin-top:12px">${DOMAINS.map(d=>{const v=(res.byDomain||{})[d.number]||{c:0,t:0};const pp=pct(v.c,v.t);return `<div class="wrow" style="--c:var(--${d.id})"><span class="pill ${d.id}">D${d.number}</span><div><div class="bar"><i style="width:${pp}%"></i></div></div><b class="num small">${v.c}/${v.t}</b></div>`}).join("")}</div></div>
  </div>
  ${weak.length?`<div><h3 style="margin-bottom:8px">Missed skills</h3><div class="lesson-list">${weak.slice(0,12).map(([s,v])=>{const l=LESSON_BY_ID[s];return `<a class="lesson-item" href="#lesson-${s}"><span class="id">${s}</span><span>${l?esc(l.title):"Lesson"}</span><span class="pill bad">${v.t-v.c} wrong</span></a>`}).join("")}</div></div>`:""}
  <div class="row between"><h2>Review</h2><label class="check small"><input type="checkbox" id="onlyWrong"> Only incorrect</label></div>
  <div id="reviewList" style="display:flex;flex-direction:column;gap:14px">${e.questions.map((q,i)=>{const sel=A.answers[q.id]||[];const ok=sameSet(sel,q.answer);return `<div class="card qcard review-item" data-ok="${ok?1:0}"><div class="qhead"><div class="row"><span class="mono muted">Q${i+1}</span><span class="pill ${skillDomain(q.skill)}">Skill ${esc(q.skill)}</span><span class="pill ${ok?"ok":"bad"}">${ok?"Correct":sel.length?"Incorrect":"Unanswered"}</span></div><a class="muted small" href="#lesson-${esc(q.skill)}">Lesson ${esc(q.skill)}</a></div><div class="qtext">${qhtml(q)}</div><div class="opts">${q.options.map((o,k)=>{let cls="opt";if(q.answer.includes(k)&&sel.includes(k))cls+=" correct";else if(q.answer.includes(k))cls+=" missed";else if(sel.includes(k))cls+=" wrong";return `<div class="${cls}"><span class="k">${L[k]}</span><span>${md(o)}</span></div>`}).join("")}</div><div class="explain ${ok?"ok":"bad"}"><div class="verdict">Answer: ${q.answer.map(k=>L[k]).join(", ")}</div>${md(q.explanation)}</div></div>`}).join("")}</div>`;
}
function bindReviewFilters(){const cb=document.getElementById("onlyWrong");if(!cb)return;cb.addEventListener("change",()=>{document.querySelectorAll(".review-item").forEach(el=>{el.hidden=cb.checked&&el.dataset.ok==="1";});});}

/* ---------- weak skills ---------- */
V.review=()=>{
  const rows=Object.keys(S.seenBySkill).map(s=>({s,seen:S.seenBySkill[s],wrong:S.wrongBySkill[s]||0})).sort((a,b)=>(b.wrong/b.seen)-(a.wrong/a.seen)||b.wrong-a.wrong);
  return `<div class="row between"><h1>Weak skills</h1>${rows.length?`<a class="btn primary sm" href="#quiz-weak">Weak-skills quiz</a>`:""}</div>
  ${rows.length?`<div class="tablewrap"><table><thead><tr><th>Skill</th><th>Lesson</th><th>Seen</th><th>Wrong</th><th>Accuracy</th></tr></thead><tbody>${rows.map(r=>{const l=LESSON_BY_ID[r.s];const acc=pct(r.seen-r.wrong,r.seen);return `<tr><td><span class="pill ${skillDomain(r.s)}">${esc(r.s)}</span></td><td>${l?`<a href="#lesson-${r.s}">${esc(l.title)}</a>`:"—"}</td><td class="num">${r.seen}</td><td class="num">${r.wrong}</td><td><span class="pill ${acc>=80?"ok":acc>=60?"warn":"bad"}">${acc}%</span></td></tr>`}).join("")}</tbody></table></div>`:`<div class="empty">No answers recorded yet. Take a quiz or a practice exam first.</div>`}`;
};

/* ---------- flashcards ---------- */
let F={deck:[],i:0,flipped:false,filter:"all",onlyUnknown:false};
function buildDeck(){let cards=[];LESSONS.forEach(l=>(l.keyTerms||[]).forEach(t=>cards.push({front:t.term,back:t.def,domain:l.domainId,src:l.id})));(D.glossary||[]).forEach(g=>{if(!cards.some(c=>c.front.toLowerCase()===String(g.term).toLowerCase()))cards.push({front:g.term,back:g.def,domain:g.domain?"d"+g.domain:"ref",src:"glossary"});});if(F.filter!=="all")cards=cards.filter(c=>c.domain===F.filter);if(F.onlyUnknown)cards=cards.filter(c=>S.flash[c.front]==="no");F.deck=shuffle(cards);F.i=0;F.flipped=false;}
V.flashcards=()=>{
  if(!F.deck.length)buildDeck();
  const c=F.deck[F.i];const known=Object.values(S.flash).filter(v=>v==="yes").length,unknown=Object.values(S.flash).filter(v=>v==="no").length;
  return `<div class="row between"><h1>Flashcards</h1><span class="muted num small">${known} known · ${unknown} unknown</span></div>
  <div class="row"><select id="fFilter"><option value="all" ${F.filter==="all"?"selected":""}>All domains</option>${DOMAINS.map(d=>`<option value="${d.id}" ${F.filter===d.id?"selected":""}>Domain ${d.number}</option>`).join("")}<option value="ref" ${F.filter==="ref"?"selected":""}>Glossary only</option></select><label class="check small"><input type="checkbox" id="fUnknown" ${F.onlyUnknown?"checked":""}> Only unknown</label></div>
  ${c?`<div class="flash ${F.flipped?"flipped":""}" id="flash"><div class="inner"><div class="face front">${ruby(esc(c.front))}</div><div class="face back"><div>${md(c.back)}${c.src!=="glossary"?`<div style="margin-top:10px"><a href="#lesson-${c.src}" class="mono small">lesson ${c.src}</a></div>`:""}</div></div></div></div>
  <div class="row between"><span class="muted num small">${F.i+1} of ${F.deck.length} · <span class="kbd">space</span> flip</span><div class="row"><button class="btn" id="fNo">Still learning</button><button class="btn primary" id="fYes">I know this</button></div></div>`:`<div class="empty">No cards match this filter.</div>`}`;
};
V.flashcards.after=()=>{
  const fl=document.getElementById("flash");if(fl)fl.addEventListener("click",()=>{F.flipped=!F.flipped;fl.classList.toggle("flipped",F.flipped);});
  document.getElementById("fFilter").addEventListener("change",e=>{F.filter=e.target.value;buildDeck();render();});
  document.getElementById("fUnknown").addEventListener("change",e=>{F.onlyUnknown=e.target.checked;buildDeck();render();});
  const mark=v=>{const c=F.deck[F.i];if(!c)return;S.flash[c.front]=v;touchDay();save();F.i=(F.i+1)%F.deck.length;F.flipped=false;render();};
  const y=document.getElementById("fYes"),n=document.getElementById("fNo");if(y)y.addEventListener("click",()=>mark("yes"));if(n)n.addEventListener("click",()=>mark("no"));
  document.onkeydown=(ev)=>{if(ev.target.tagName==="INPUT"||ev.target.tagName==="SELECT")return;if(ev.key===" "){ev.preventDefault();if(fl)fl.click();}if(ev.key==="ArrowRight"){F.i=(F.i+1)%F.deck.length;F.flipped=false;render();}if(ev.key==="ArrowLeft"){F.i=(F.i-1+F.deck.length)%F.deck.length;F.flipped=false;render();}};
};

/* ---------- reference ---------- */
V.reference=()=>{
  const info=D.examInfo||{};const cats=[...new Set(D.resources.map(r=>r.category))];
  const infoRows=[["Level",info.level],["Status",info.status],["Questions",info.questions],["Duration",(info.duration||"130 minutes")+(info.durationNote?". "+info.durationNote:"")],["Scoring",info.scoring||("Scaled 100–1000, pass 700").replace("700",PASS)],["Price",info.price],["Languages",info.languages],["Delivery",info.delivery],["Validity",info.validity],["Retake",info.retake]].filter(r=>r[1]);
  return `<h1>Reference</h1>
  <details class="acc" open><summary><span>Exam facts</span>${info.officialUrl?`<a class="small" href="${esc(info.officialUrl)}" target="_blank" rel="noopener" style="font-weight:400">Official page ↗</a>`:""}</summary><div class="inner">
    <div class="tablewrap"><table>${infoRows.map(r=>`<tr><td class="muted" style="width:130px">${esc(r[0])}</td><td>${md(r[1])}</td></tr>`).join("")}</table></div>
    ${info.notes&&info.notes.length?`<div class="callout warning" style="margin-top:10px"><span class="ic">!</span><div><div class="t">Check before booking</div><ul style="margin:0;padding-left:1.1em;display:flex;flex-direction:column;gap:4px;font-size:.9rem">${info.notes.map(n=>`<li>${md(n)}</li>`).join("")}</ul></div></div>`:""}
  </div></details>
  <div><h2 style="margin-bottom:8px">${esc((D.examInfo||{}).servicesTitle||"Key services")}</h2><div style="display:flex;flex-direction:column;gap:8px">${D.services.map(s=>`<details class="acc"><summary><span>${esc(s.name)}</span><span class="muted small" style="font-weight:400">${esc(s.pricing||"")}</span></summary><div class="inner svc"><dl><dt>Meaning</dt><dd>${md(s.what)}</dd><dt>Example</dt><dd>${md(s.businessUse)}</dd><dt>Form</dt><dd>${md(s.pricing)}</dd><dt>Compared with</dt><dd>${md(s.chooseWhen)}</dd><dt>How it is tested</dt><dd>${md(s.examAngle)}</dd></dl>${s.sources&&s.sources.length?`<div class="sources" style="margin-top:8px">${s.sources.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join("")}</div>`:""}</div></details>`).join("")||'<div class="empty">Service reference not loaded.</div>'}</div></div>
  <details class="acc"><summary>Official resources (${D.resources.length})</summary><div class="inner" style="display:flex;flex-direction:column;gap:12px">${cats.map(c=>`<div><h4>${esc(c)}</h4><div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${D.resources.filter(r=>r.category===c).map(r=>`<div class="small"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>${r.why?` <span class="muted">· ${esc(r.why)}</span>`:""}</div>`).join("")}</div></div>`).join("")}</div></details>
  <div><div class="row between"><h2>Glossary</h2><input type="search" id="glossSearch" placeholder="Search…" style="width:min(280px,100%)"></div><div class="terms" id="glossList" style="margin-top:10px">${D.glossary.map(g=>`<div class="term" data-term="${esc((g.term+" "+g.def).toLowerCase())}"><b>${md(g.term)}</b>${md(g.def)}</div>`).join("")}</div></div>`;
};
V.reference.after=()=>{const s=document.getElementById("glossSearch");if(s)s.addEventListener("input",()=>{const v=s.value.toLowerCase();document.querySelectorAll("#glossList .term").forEach(el=>{el.hidden=!!v&&!el.dataset.term.includes(v);});});};

/* ---------- router ---------- */
function render(){
  if(!USER) return;
  const h=(location.hash||"#home").slice(1);
  const view=document.getElementById("view");view.classList.remove("wide");
  document.onkeydown=null;clearInterval(examTimer);
  let html="",after=null,active="home";
  if(h==="home"){html=V.home();}
  else if(h==="roadmap"){html=V.roadmap();after=V.roadmap.after;active="roadmap";}
  else if(h==="learn"){html=V.learn();active="learn";}
  else if(h.startsWith("learn-")){html=V.learn(h.slice(6));active="learn";}
  else if(h.startsWith("lesson-")){const id=h.slice(7);html=V.lesson(id);after=()=>V.lesson.after(id);active="learn";}
  else if(h==="quiz"){html=V.quiz();active="quiz";}
  else if(h.startsWith("quiz-")){const k=h.slice(5);html=V.quizRun(k);after=V.quizRun.after;active="quiz";}
  else if(h==="exams"){html=V.exams();after=V.exams.after;active="exams";}
  else if(h.startsWith("exam-")){const id=h.slice(5);view.classList.add("wide");html=V.exam(id);after=()=>V.exam.after(id);active="exams";}
  else if(h==="review"){html=V.review();active="review";}
  else if(h==="flashcards"){html=V.flashcards();after=V.flashcards.after;active="flashcards";}
  else if(h==="reference"){html=V.reference();after=V.reference.after;active="reference";}
  else {html=V.home();}
  view.innerHTML=html;renderNav(active);updateRail();if(after)after();
}
window.addEventListener("hashchange",()=>{render();if(!location.hash.startsWith("#quiz-")&&!location.hash.startsWith("#exam-"))window.scrollTo({top:0});});
document.getElementById("resetBtn").addEventListener("click",()=>{const b=document.getElementById("resetBtn");if(b.dataset.arm){S=defaults();save();render();toast("Progress cleared for "+USER);b.textContent="Reset this profile";delete b.dataset.arm;}else{b.dataset.arm="1";b.textContent="Click again to confirm";setTimeout(()=>{b.textContent="Reset this profile";delete b.dataset.arm;},4000);}});

/* boot: always ask who is learning */
showGate();
const last=lsGet(CUR_KEY); if(last){document.getElementById("gateName").value=last;}
})();
