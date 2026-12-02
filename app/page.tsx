"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { initialTracker, STATUSES, LEVELS, MISTAKES, CONFIDENCES, defaultLearning, counts, queued, due, nextDate, localDate, lcSlug } from "../lib/tracker";
import type { Tracker, Problem, Mistake, Category, Confidence } from "../lib/tracker";
import { GFG_PRACTICE, LC_PRACTICE } from "../lib/catalog";
import { LESSONS } from "../lib/concepts";
import { ConceptLab } from "../components/concept-lab";
import { Dashboard, Roadmap } from "../components/practice-dashboard";
import { applyProblemChange, completeReview, eventFor, hintsFor, patternsFor, INTERVALS, shiftDate } from "../lib/practice";

const PAGE_SIZE = 25;
type TrackerResponse={data:Tracker;revision:number;authenticated:boolean;displayName:string|null;signInPath:string;signOutPath:string;error?:string};
type View = "learn" | "dashboard" | "roadmap" | "problems" | "revision" | "mistakes";
type Modal = {type:"problem";problem?:Problem} | {type:"mistake";problemId?:string;mistake?:Mistake} | {type:"topic"} | {type:"review";problem:Problem} | {type:"interview";problem:Problem};
const catHint:Record<Category,string> = {
  Bounds:"Check loop limits and guard array access before reading.",
  Indexing:"Separate element values from indices; trace 0-based offsets.",
  Initialization:"Initialize counters, answers, sentinels, and containers.",
  "Off-by-one":"Test first and last positions and inclusive vs. exclusive limits.",
  "Edge cases":"Test empty, single-element, duplicate and extreme inputs.",
  Overflow:"Choose a type large enough for intermediate calculations.",
  "Time complexity":"Estimate worst-case work using the constraints.",
  "Pointer / null":"Guard null pointers before dereferencing or advancing.",
  Logic:"Recheck invariants and dry-run a minimal failing example.",
  Other:"Write down the trigger and the prevention step.",
};
const icons:Record<string,ReactNode> = {
  dashboard:<><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 16v-4m5 4V8m5 8v-6"/></>,
  roadmap:<><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v5h12v5M6 12h-3"/></>,
  star:<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
  moon:<path d="M20.5 13.7A9 9 0 0 1 10.3 3.5a9 9 0 1 0 10.2 10.2z"/>,
  code:<><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></>,
  grid:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  repeat:<><path d="M20 7H7a4 4 0 0 0-4 4M16 3l4 4-4 4M4 17h13a4 4 0 0 0 4-4M8 13l-4 4 4 4"/></>,
  bug:<><rect x="7" y="7" width="10" height="12" rx="5"/><path d="M9 7 7 4m8 3 2-3M4 9l3 2m13-2-3 2M4 15h3m13 0h-3M5 20l3-3m11 3-3-3M12 11v8"/></>,
  plus:<path d="M12 5v14M5 12h14"/>,
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  lock:<><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  bookmark:<path d="M6 4h12v16l-6-4-6 4z"/>,
  edit:<><path d="m14 5 5 5M4 20l4-1 12-12a2 2 0 0 0-3-3L5 16z"/></>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  dots:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  book:<><path d="M4 5h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-3H4zm16 0h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-3h5z"/></>,
  menu:<path d="M4 6h16M4 12h16M4 18h16"/>,
};
function Icon({name,size=19}:{name:string;size?:number}) {return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>}
const statusClass=(v:Problem["status"])=>v==="Solved"?"solved":v==="In progress"?"working":"unstarted";
function issueCount(data:Tracker,id:string){return data.mistakes.filter(m=>m.problemId===id).length}
function displayDate(date:string){if(!date)return "Anytime"; const d=new Date(date+"T12:00:00");return Number.isNaN(d.getTime())?date:new Intl.DateTimeFormat("en-IN",{month:"short",day:"numeric"}).format(d)}
function id(){return crypto.randomUUID()}
function newProblem(topic:string):Problem{return {id:id(),name:"",topic,level:"Medium",status:"Not started",notes:"",link:"",gfgLink:"",revise:false,reviewDate:"",updatedAt:"",learning:defaultLearning()}}
function Dialog({title,desc,onClose,children}:{title:string;desc:string;onClose:()=>void;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);
  return <dialog className="dialog" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}}>
    <div className="dialog-inner"><div className="dialog-head"><div><h2>{title}</h2><p>{desc}</p></div><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button></div>{children}</div>
  </dialog>
}

export default function Home() {
  const [data,setData]=useState<Tracker>(initialTracker);
  const [revision,setRevision]=useState(0);
  const [authenticated,setAuthenticated]=useState(false);
  const [displayName,setDisplayName]=useState<string|null>(null);
  const [signInPath,setSignInPath]=useState("/signin-with-chatgpt?return_to=%2F");
  const [signOutPath,setSignOutPath]=useState("/signout-with-chatgpt?return_to=%2F");
  const [ready,setReady]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const savingRef=useRef(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [view,setView]=useState<View>("problems");
  const [topic,setTopic]=useState("All topics");
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState("All statuses");
  const [level,setLevel]=useState("All difficulties");
  const [category,setCategory]=useState("All mistakes");
  const [reviewFilter,setReviewFilter]=useState("Due now");
  const [sort,setSort]=useState("Topic order");
  const [platform,setPlatform]=useState("All platforms");
  const [page,setPage]=useState(1);
  const [pattern,setPattern]=useState("All patterns");
  const [bookmarkOnly,setBookmarkOnly]=useState(false);
  const [confidenceFilter,setConfidenceFilter]=useState("All confidence");
  const [hintLevel,setHintLevel]=useState(0);
  const [reviewConfidence,setReviewConfidence]=useState<Confidence>("Solved independently");
  const [timerLength,setTimerLength]=useState(25);
  const [timerStart,setTimerStart]=useState<number|null>(null);
  const [clock,setClock]=useState(0);
  const [interviewFinished,setInterviewFinished]=useState(false);
  const [copyNotice,setCopyNotice]=useState("");
  useEffect(()=>{if(timerStart===null)return;const t=setInterval(()=>setClock(Date.now()),500);return()=>clearInterval(t)},[timerStart]);
  useEffect(()=>{document.documentElement.dataset.theme=data.settings.theme},[data.settings.theme]);
  const listRef=useRef<HTMLElement>(null);
  useEffect(()=>{setPage(1)},[view,topic,search,status,level,category,reviewFilter,sort,platform,pattern,bookmarkOnly,confidenceFilter]);
  const [modal,setModal]=useState<Modal|null>(null);
  const [mobile,setMobile]=useState(false);
  const [draft,setDraft]=useState<Problem|null>(null);
  const [mistakeDraft,setMistakeDraft]=useState<Mistake|null>(null);
  const [topicDraft,setTopicDraft]=useState("");
  const [formError,setFormError]=useState("");

  async function load(){
    setLoading(true);setError("");setReady(false);
    try{
      const res=await fetch("/api/tracker",{cache:"no-store"});
      const body=await res.json() as TrackerResponse;
      if(!res.ok)throw new Error(body.error||"Unable to load tracker.");
      setData(body.data);setRevision(body.revision);setAuthenticated(body.authenticated);
      setDisplayName(body.displayName);setSignInPath(body.signInPath);setSignOutPath(body.signOutPath);
      setSection(new URLSearchParams(window.location.search).get("view")==="learn"?"learn":body.authenticated?"dashboard":"problems");setReady(true);
    }catch(e){setError(e instanceof Error?e.message:"Could not connect. Please retry.")}
    finally{setLoading(false)}
  }
  useEffect(()=>{void load()},[]);
  useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(t)}},[notice]);

  async function save(next:Tracker,message:string){
    if(!ready||!authenticated||savingRef.current)return false;
    savingRef.current=true;setSaving(true);setError("");setFormError("");
    try{
      const res=await fetch("/api/tracker",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:next,revision})});
      const body=await res.json() as {data:Tracker;revision:number;error?:string};
      if(res.status===401){setAuthenticated(false);setDisplayName(null);setData(initialTracker());setRevision(0);setModal(null);setSection("problems");throw new Error("Your sign-in expired. Sign in again to continue tracking.");}
      if(!res.ok)throw new Error(body.error||"Unable to save.");
      setData(body.data);setRevision(body.revision);setNotice(message);return true;
    }catch(e){const msg=e instanceof Error?e.message:"Network error. Please retry.";setError(msg);setFormError(msg);return false}
    finally{savingRef.current=false;setSaving(false)}
  }
  function setSection(v:View,t="All topics"){const url=new URL(window.location.href);if(v==="learn")url.searchParams.set("view","learn");else url.searchParams.delete("view");if(url.href!==window.location.href)window.history.replaceState(null,"",url);setView(v);setTopic(t);setSearch("");setStatus("All statuses");setLevel("All difficulties");setCategory("All mistakes");setReviewFilter("Due now");setSort("Topic order");setPlatform("All platforms");setPattern("All patterns");setBookmarkOnly(false);setConfidenceFilter("All confidence");setPage(1);setMobile(false)}
  function open(m:Modal){
    if(!ready||!authenticated)return;
    setFormError("");setHintLevel(0);setCopyNotice("");
    if(m.type==="review")setReviewConfidence(m.problem.learning.confidence==="Not rated"?"Solved independently":m.problem.learning.confidence);
    if(m.type==="interview"){setTimerStart(null);setClock(0);setInterviewFinished(false)}
    if(m.type==="problem")setDraft(m.problem?{...m.problem}:newProblem(topic==="All topics"?data.topics[0]:topic));
    if(m.type==="mistake")setMistakeDraft(m.mistake?{...m.mistake}:{id:id(),problemId:m.problemId||data.problems[0]?.id||"",category:"Bounds",note:"",fix:"",date:localDate()});
    if(m.type==="topic")setTopicDraft("");
    setModal(m)
  }
  async function changeProblem(p:Problem,patch:Partial<Problem>,message:string){
    return save(applyProblemChange(data,{...p,...patch,updatedAt:new Date().toISOString()}),message)
  }
  function toggleReview(p:Problem){
    void changeProblem(p,queued(p)?{revise:false,reviewDate:""}:{revise:true,reviewDate:localDate()},queued(p)?"Removed from revision queue":"Added to revision queue");
  }
  async function submitProblem(e:FormEvent){
    e.preventDefault();if(!draft)return;
    if(!draft.name.trim()){setFormError("Enter a problem name.");return}
    const value={...draft,name:draft.name.trim(),link:draft.link.trim(),gfgLink:draft.gfgLink.trim(),notes:draft.notes.trim(),updatedAt:new Date().toISOString()};
    if([value.link,value.gfgLink].some(link=>link&&!/^https?:\/\//i.test(link))){setFormError("Use http:// or https:// for practice links.");return}
    if(data.problems.some(p=>p.id!==value.id&&p.name.toLowerCase()===value.name.toLowerCase()&&p.topic===value.topic)){setFormError("This problem already exists in that topic.");return}
    const existing=data.problems.some(p=>p.id===value.id);
    if(await save(applyProblemChange(data,value),existing?"Problem updated":"Problem added"))setModal(null);
  }
  async function submitMistake(e:FormEvent){
    e.preventDefault();if(!mistakeDraft)return;
    if(!mistakeDraft.problemId||!mistakeDraft.note.trim()){setFormError("Choose a problem and describe the mistake.");return}
    const entry={...mistakeDraft,note:mistakeDraft.note.trim(),fix:mistakeDraft.fix.trim()};
    const existing=data.mistakes.some(m=>m.id===entry.id);
    if(await save({...data,mistakes:existing?data.mistakes.map(m=>m.id===entry.id?entry:m):[...data.mistakes,entry],problems:existing?data.problems:data.problems.map(p=>p.id===entry.problemId?{...p,revise:true,reviewDate:localDate(),updatedAt:new Date().toISOString()}:p)},existing?"Mistake updated":"Mistake logged · added to revision queue"))setModal(null)
  }
  async function submitTopic(e:FormEvent){
    e.preventDefault();const name=topicDraft.trim();
    if(!name||data.topics.some(t=>t.toLowerCase()===name.toLowerCase())){setFormError("Enter a new, unique topic name.");return}
    if(await save({...data,topics:[...data.topics,name]},"Topic added")){setModal(null);setSection("problems",name)}
  }

  function closeModal(){
    if(saving)return;
    if(modal?.type==="interview"&&timerStart!==null&&!interviewFinished&&!confirm("Leave this timed session without logging the result?"))return;
    setTimerStart(null);setModal(null);
  }
  function pickRandom(interview=false){
    const pool=(view==="problems"?filtered:data.problems).filter(p=>p.status!=="Solved");
    if(!pool.length){setNotice("No unsolved problems in this selection.");return}
    const chosen=pool[Math.floor(Math.random()*pool.length)];
    open(interview?{type:"interview",problem:chosen}:{type:"problem",problem:chosen});
  }
  async function finishInterview(p:Problem,solved:boolean){
    if(timerStart===null)return;
    const minutes=Math.min(1440,Math.max(0,Math.round((Date.now()-timerStart)/60000)));
    const next=applyProblemChange(data,{...p,status:solved?"Solved":p.status==="Solved"?"Solved":"In progress",updatedAt:new Date().toISOString()});
    if(await save({...next,activity:[...next.activity,eventFor(p,"attempt",localDate(),minutes)]},solved?"Timed solve saved":"Timed attempt saved")){setInterviewFinished(true);setTimerStart(null);setModal(null)}
  }
  function exportBackup(){
    const content=JSON.stringify({exportedAt:new Date().toISOString(),data},null,2);
    const url=URL.createObjectURL(new Blob([content],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="ritx-dsa-backup-"+localDate()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Backup downloaded");
  }
  const stats=counts(data), percent=stats.total?Math.round(stats.solved/stats.total*100):0;
  const categoryCounts=MISTAKES.map(c=>({name:c,count:data.mistakes.filter(m=>m.category===c).length})).filter(c=>c.count>0).sort((a,b)=>b.count-a.count);
  const query=search.toLowerCase().trim();
  let filtered=data.problems.filter(p=>(topic==="All topics"||p.topic===topic)&&(!query||[p.name,p.topic,p.notes,...patternsFor(p),p.learning.edgeCases].join(" ").toLowerCase().includes(query))&&(status==="All statuses"||p.status===status)&&(level==="All difficulties"||p.level===level)&&(category==="All mistakes"||data.mistakes.some(m=>m.problemId===p.id&&m.category===category)));
  const patterns=[...new Set(data.problems.flatMap(patternsFor))].sort();
  if(pattern!=="All patterns")filtered=filtered.filter(p=>patternsFor(p).includes(pattern));
  if(bookmarkOnly)filtered=filtered.filter(p=>p.learning.bookmarked);
  if(confidenceFilter!=="All confidence")filtered=filtered.filter(p=>p.learning.confidence===confidenceFilter);
  if(platform==="Direct GFG")filtered=filtered.filter(p=>!!p.gfgLink);
  if(platform==="LeetCode")filtered=filtered.filter(p=>!!lcSlug(p.link));
  if(platform==="Both direct links")filtered=filtered.filter(p=>!!lcSlug(p.link)&&!!p.gfgLink);
  if(view==="revision")filtered=filtered.filter(p=>queued(p)&&(reviewFilter==="All queued"||(reviewFilter==="Due now"?due(p):!due(p))));
  if(view==="revision"||sort==="Most mistakes")filtered.sort((a,b)=>view==="revision"?(Number(due(b))-Number(due(a))||issueCount(data,b.id)-issueCount(data,a.id)||(a.reviewDate||"0000").localeCompare(b.reviewDate||"0000")):issueCount(data,b.id)-issueCount(data,a.id));
  else if(sort==="Recently practiced")filtered.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  else if(sort==="Name")filtered.sort((a,b)=>a.name.localeCompare(b.name));
  else filtered.sort((a,b)=>data.topics.indexOf(a.topic)-data.topics.indexOf(b.topic));
  const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const currentPage=Math.min(page,pageCount);
  const visibleProblems=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  const movePage=(n:number)=>{setPage(n);listRef.current?.scrollIntoView({block:"start",behavior:"instant"})};
  const log=data.mistakes.filter(m=>(category==="All mistakes"||m.category===category)&&(topic==="All topics"||data.problems.find(p=>p.id===m.problemId)?.topic===topic)&&(!query||[m.note,m.fix,m.category,data.problems.find(p=>p.id===m.problemId)?.name].join(" ").toLowerCase().includes(query))).sort((a,b)=>b.date.localeCompare(a.date));
  const next=data.problems.filter(p=>due(p)).sort((a,b)=>issueCount(data,b.id)-issueCount(data,a.id)).slice(0,3);
  const title=view==="problems"?(topic==="All topics"?"Problem library":topic):view==="revision"?"Revision queue":"Mistake log";
  return <div className="shell">
    <aside className={"sidebar "+(mobile?"mobile-open":"")}>
      <div className="brand"><span className="brand-icon"><Icon name="code" size={25}/></span><div><strong>ritx<span className="brand-dot">.</span>dsa</strong><small>PRACTICE WORKSPACE</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Workspace">
        {authenticated&&<button className={view==="dashboard"?"nav active":"nav"} onClick={()=>setSection("dashboard")}><Icon name="dashboard"/>Overview</button>}
        <button className={view==="learn"?"nav active":"nav"} onClick={()=>setSection("learn")}><Icon name="book"/>Learn Concepts<span>{LESSONS.length}</span></button>
        <button className={view==="roadmap"?"nav active":"nav"} onClick={()=>setSection("roadmap")}><Icon name="roadmap"/>Roadmap</button>
        <button className={view==="problems"&&topic==="All topics"&&!bookmarkOnly?"nav active":"nav"} onClick={()=>setSection("problems")}><Icon name="grid"/>All problems<span>{stats.total}</span></button>
        {authenticated&&<><button className={view==="problems"&&bookmarkOnly?"nav active":"nav"} onClick={()=>{setSection("problems");setBookmarkOnly(true)}}><Icon name="star"/>Bookmarks<span>{data.problems.filter(p=>p.learning.bookmarked).length}</span></button>
        <button className={view==="revision"?"nav active":"nav"} onClick={()=>setSection("revision")}><Icon name="repeat"/>Revision queue<span className={stats.due?"nav-count alert":"nav-count"}>{stats.due}</span></button>
        <button className={view==="mistakes"?"nav active":"nav"} onClick={()=>setSection("mistakes")}><Icon name="bug"/>Mistake log<span>{data.mistakes.length}</span></button></>}
      </nav>
      <div className="nav-label topic-label">TOPICS{authenticated&&<button title="Add a topic" aria-label="Add a topic" className="small-icon" disabled={!ready||saving} onClick={()=>open({type:"topic"})}><Icon name="plus" size={17}/></button>}</div>
      <nav aria-label="Problem topics" className="topic-nav">{data.topics.map(t=>{const problems=data.problems.filter(p=>p.topic===t),done=problems.filter(p=>p.status==="Solved").length; return <button key={t} className={"topic-nav-item "+(view==="problems"&&topic===t?"active":"")} onClick={()=>setSection("problems",t)}><span className="topic-marker"><span style={{width:(problems.length?done/problems.length*100:0)+"%"}}/></span><span>{t}</span><small>{authenticated?done+"/"+problems.length:problems.length}</small></button>})}</nav>
      <div className="sidebar-foot"><div className="avatar">{authenticated?(displayName?.[0]?.toUpperCase()||"D"):<Icon name="code" size={18}/>}</div><div className="visitor-label"><strong>{authenticated?displayName||"Your account":"Guest"}</strong><small>{authenticated?"Your personal tracker":"Public library"}</small></div>{authenticated&&<Icon name="lock" size={17}/>}</div>
    </aside>
    {mobile&&<button className="backdrop" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
    <main className="main">
      <header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-btn" aria-label="Open navigation" onClick={()=>setMobile(true)}><Icon name="menu"/></button><span>{authenticated?"My workspace":"DSA Library"}</span><span className="slash">/</span><strong>{({learn:"Learn Concepts",dashboard:"Overview",roadmap:"Roadmap",problems:"Practice",revision:"Revision",mistakes:"Mistakes"})[view]}</strong></div><div className="topbar-actions"><button className="icon-btn theme-toggle" aria-label={data.settings.theme==="dark"?"Switch to light mode":"Switch to dark mode"} disabled={!ready||saving} onClick={()=>{const next:Tracker={...data,settings:{...data.settings,theme:data.settings.theme==="dark"?"light":"dark"}};if(authenticated)void save(next,"Theme updated");else setData(next)}}><Icon name={data.settings.theme==="dark"?"sun":"moon"}/></button>{authenticated?<><div className="save-status"><Icon name="lock" size={15}/><span>Personal workspace</span><span className="tiny-divider"/><span className={"save-dot "+(ready?"ok":"")}/>{loading?"Loading…":saving?"Saving…":ready?"Saved":"Offline"}</div><a className="btn small sign-out" href={signOutPath} target="_top">Sign out</a></>:<a className="btn small primary sign-in-top" href={signInPath} target="_top">Sign in</a>}</div></header>
      <div className="content">
        <div className="hero"><div><div className="eyebrow"><span className="pulse"/> DSA PRACTICE TRACKER</div><h1>{view==="learn"?"Master the concepts, not just the code":authenticated?(displayName?"Keep showing up, "+displayName:"Keep showing up"):"Master DSA, one problem at a time"}<span>.</span></h1><p>{view==="learn"?"Build intuition with interactive animations, dry runs, and quick checks.":authenticated?"Build confidence one problem at a time. Learn from every mistake.":`${stats.total} curated problems across ${data.topics.length} topics. Learn patterns, practice, and prepare for interviews.`}</p></div>{view==="learn"?<button className="btn" onClick={()=>setSection("problems")}><Icon name="grid"/> Browse problem library</button>:authenticated?<button className="btn primary" onClick={()=>open({type:"problem"})} disabled={!ready||saving}><Icon name="plus"/> Add problem</button>:<a className="btn primary" href={signInPath} target="_top">Sign in with ChatGPT</a>}</div>
        {!authenticated&&view!=="learn"&&<section className="public-welcome" aria-label="Public practice library"><div><strong>Browse freely. Make your progress personal.</strong><p>Explore the complete problem library without signing in. Sign in with your own ChatGPT account to track solves, save notes, build a revision streak and keep your practice history private.</p></div><div className="public-facts"><span><b>{stats.total}</b> problems</span><span><b>{data.topics.length}</b> topics</span></div></section>}
        {error&&<div className="error" role="alert"><span>{error}</span>{!modal&&<button className="btn small" disabled={saving} onClick={()=>void load()}>Reload tracker</button>}</div>}
        {notice&&<div className="toast" role="status"><Icon name="check"/>{notice}</div>}
        {authenticated&&view!=="learn"&&<section className="metrics" aria-label="Practice summary">
          <button className="metric metric-progress" onClick={()=>{setSection("problems");setStatus("Solved")}}><div className="metric-label">Problems solved <Icon name="check"/></div><div className="metric-num">{stats.solved}<small> / {stats.total}</small></div><div className="progress-track"><span style={{width:percent+"%"}}/></div><div className="metric-sub">{percent}% of your library</div></button>
          <button className="metric" onClick={()=>{setSection("problems");setStatus("In progress")}}><div className="metric-label">In progress <Icon name="clock"/></div><div className="metric-num">{stats.active}</div><div className="metric-sub">Currently working on</div></button>
          <button className="metric" onClick={()=>setSection("revision")}><div className="metric-label">Due for revision <Icon name="repeat"/></div><div className="metric-num amber">{stats.due}<small> / {stats.revise}</small></div><div className="metric-sub">Ready to revisit</div></button>
          <button className="metric" onClick={()=>setSection("mistakes")}><div className="metric-label">Mistakes logged <Icon name="bug"/></div><div className="metric-num">{data.mistakes.length}</div><div className="metric-sub">{categoryCounts.filter(c=>c.count>1).length} recurring categories</div></button>
        </section>}
        {view==="dashboard"?(loading?<div className="panel empty"><span className="spinner"/>Loading your tracker…</div>:ready?<Dashboard data={data} ready={ready} saving={saving} onTopic={t=>setSection("problems",t)} onProblem={p=>open({type:"problem",problem:p})} onGoal={n=>void save({...data,settings:{...data.settings,dailyGoal:n}},"Daily goal updated")} onRevision={()=>setSection("revision")} onMistakes={cat=>{setSection("mistakes");if(cat)setCategory(cat)}} onRandom={()=>pickRandom()} onInterview={()=>pickRandom(true)} onLibrary={()=>setSection("problems")} onExport={exportBackup}/>:<div className="panel empty"><strong>Unable to load your tracker</strong><button className="btn" onClick={()=>void load()}>Try again</button></div>):view==="learn"?<ConceptLab onPractice={target=>{setSection("problems",target.topic);if(target.pattern)setPattern(target.pattern);window.scrollTo(0,0)}}/>:view==="roadmap"?<Roadmap data={data} authenticated={authenticated} onTopic={t=>setSection("problems",t)}/>:<div className={"workspace-grid"+(!authenticated?" guest-view":"")}>
          <section className={"panel library"+(!authenticated?" guest-library":"")} ref={listRef}>
            <div className="panel-heading"><div><h2>{title}</h2><p>{view==="problems"?"Curated DSA practice · from foundations to advanced interview patterns.":view==="revision"?"Prioritize due problems and repeated mistakes.":"Find patterns in errors and prevention steps."}</p></div>{view==="mistakes"?<button className="btn secondary" disabled={!ready||saving||!data.problems.length} onClick={()=>open({type:"mistake"})}><Icon name="plus"/> Log mistake</button>:view==="problems"?<span className="count-badge">{filtered.length} problems</span>:<span className="count-badge">{filtered.length} to review</span>}</div>
            {view!=="mistakes"&&<div className="platform-banner"><span>Practice on</span><a className="platform-link lc" href={LC_PRACTICE} target="_blank" rel="noopener noreferrer">LeetCode</a><a className="platform-link gfg" href={GFG_PRACTICE} target="_blank" rel="noopener noreferrer">GeeksforGeeks</a><span className="platform-help">GFG links may be equivalent variants; “GFG practice” opens the problem bank.</span></div>}
            <div className="filters"><label className="search-field"><Icon name="search"/><input aria-label="Search" placeholder={view==="mistakes"?"Search mistakes…":"Search problems…"} value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button className="small-icon" aria-label="Clear search" onClick={()=>setSearch("")}><Icon name="close" size={15}/></button>}</label>
              <div className="filter-row">
                <select aria-label="Filter by topic" value={topic} onChange={e=>setTopic(e.target.value)}><option>All topics</option>{data.topics.map(t=><option key={t}>{t}</option>)}</select>
                {authenticated&&view==="problems"&&<select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select>}
                {view==="problems"&&<select aria-label="Filter by difficulty" value={level} onChange={e=>setLevel(e.target.value)}><option>All difficulties</option>{LEVELS.map(l=><option key={l}>{l}</option>)}</select>}
                {view==="revision"&&<select aria-label="Filter revision dates" value={reviewFilter} onChange={e=>setReviewFilter(e.target.value)}><option>Due now</option><option>Upcoming</option><option>All queued</option></select>}
                {authenticated&&<select aria-label="Filter by mistake category" value={category} onChange={e=>setCategory(e.target.value)}><option>All mistakes</option>{MISTAKES.map(c=><option key={c}>{c}</option>)}</select>}
                {view!=="mistakes"&&<select aria-label="Filter by platform" value={platform} onChange={e=>setPlatform(e.target.value)}><option>All platforms</option><option>LeetCode</option><option>Direct GFG</option><option>Both direct links</option></select>}
                {view==="problems"&&<><select aria-label="Filter by pattern" value={pattern} onChange={e=>setPattern(e.target.value)}><option>All patterns</option>{patterns.map(p=><option key={p}>{p}</option>)}</select>{authenticated&&<><select aria-label="Filter by confidence" value={confidenceFilter} onChange={e=>setConfidenceFilter(e.target.value)}><option>All confidence</option>{CONFIDENCES.map(c=><option key={c}>{c}</option>)}</select><button className={"btn small "+(bookmarkOnly?"selected-filter":"")} aria-pressed={bookmarkOnly} onClick={()=>setBookmarkOnly(!bookmarkOnly)}><Icon name="star" size={16}/> Bookmarked</button></>}</>}
                {view==="problems"&&<select aria-label="Sort problems" value={sort} onChange={e=>setSort(e.target.value)}><option>Topic order</option>{authenticated&&<><option>Recently practiced</option><option>Most mistakes</option></>}<option>Name</option></select>}
              </div>
              {authenticated&&view==="problems"&&<div className="action-wrap"><button className="btn small" disabled={!ready||!filtered.some(p=>p.status!=="Solved")} onClick={()=>pickRandom()}>Random from results</button><button className="btn small" disabled={!ready||!filtered.some(p=>p.status!=="Solved")} onClick={()=>pickRandom(true)}><Icon name="clock" size={15}/> Timed interview</button></div>}
            </div>
            {loading?<div className="empty"><span className="spinner"/><strong>Loading your practice tracker…</strong></div>:!ready?<div className="empty"><Icon name="lock" size={30}/><strong>Your tracker could not be loaded</strong><p>Retry to connect to your private saved data.</p><button className="btn secondary" onClick={()=>void load()}>Try again</button></div>:view==="mistakes"?(
              log.length?<div className="mistake-list">{log.map(m=>{const p=data.problems.find(p=>p.id===m.problemId);return <article className="mistake-card" key={m.id}><div className="mistake-top"><span className="mistake-chip">{m.category}</span><span className="muted">{displayDate(m.date)}</span><button className="icon-btn" aria-label={"Edit mistake for "+p?.name} disabled={saving} onClick={()=>open({type:"mistake",mistake:m})}><Icon name="edit" size={16}/></button></div><h3>{p?.name}</h3><p>{m.note}</p>{m.fix&&<div className="fix"><Icon name="check" size={17}/><span><strong>Next time: </strong>{m.fix}</span></div>}</article>})}</div>:<div className="empty"><div className="empty-icon"><Icon name="bug" size={28}/></div><strong>{data.mistakes.length?"No matching mistakes":"Start your mistake log"}</strong><p>{data.mistakes.length?"Try a different category or search.":"Record what went wrong and what you’ll do differently next time."}</p>{!data.mistakes.length&&<button className="btn secondary" disabled={!data.problems.length||saving} onClick={()=>open({type:"mistake"})}><Icon name="plus"/> Log your first mistake</button>}</div>
            ):filtered.length?(
              <div className="problem-list"><div className="list-head"><span>PROBLEM</span>{authenticated&&<><span>STATUS</span><span>{view==="revision"?"REVIEW":"ACTIONS"}</span></>}</div>{visibleProblems.map(p=>{const n=issueCount(data,p.id);return <article className="problem-row" key={p.id}><div className="problem-info"><div className="problem-name">{authenticated?<button className="problem-title-btn" onClick={()=>open({type:"problem",problem:p})}>{p.name}</button>:p.name}</div><div className="problem-meta"><span>{p.topic}</span><span className="meta-dot"/><span className={"difficulty "+p.level.toLowerCase()}>{p.level}</span>{n>0&&<><span className="meta-dot"/><button className="text-btn" onClick={()=>{setSection("mistakes");setSearch(p.name)}}>{n} {n===1?"mistake":"mistakes"}</button></>}</div><div className="pattern-tags">{patternsFor(p).slice(0,3).map(tag=><span key={tag}>{tag}</span>)}{p.learning.confidence!=="Not rated"&&<span className="confidence-tag">{p.learning.confidence}</span>}</div><div className="practice-links">{p.link&&<a className={"platform-link "+(lcSlug(p.link)?"lc":"other")} href={p.link} target="_blank" rel="noopener noreferrer" aria-label={(lcSlug(p.link)?"Solve on LeetCode: ":"Open problem: ")+p.name}>{lcSlug(p.link)?"LeetCode":"Problem link"}</a>}<a className={"platform-link "+(p.gfgLink?"gfg":"gfg-fallback")} href={p.gfgLink||GFG_PRACTICE} title={p.gfgLink?(p.link?"Comparable GFG practice problem; constraints may differ":"Open GeeksforGeeks practice problem"):"Open the GeeksforGeeks problem bank and search for "+p.name} target="_blank" rel="noopener noreferrer" aria-label={(p.gfgLink?(p.link?"Solve GFG variant: ":"Solve on GFG: "):"Browse GFG practice for: ")+p.name}>{p.gfgLink?"GFG":"GFG practice"}</a></div>{view==="revision"&&<div className="review-date">{due(p)?<span className="due-label">Due {p.reviewDate?displayDate(p.reviewDate):"now"}</span>:<span>Review {displayDate(p.reviewDate)}</span>}</div>}</div>
                {authenticated&&<><label className={"status-select "+statusClass(p.status)}><span className="status-dot"/><select aria-label={"Status for "+p.name} disabled={saving} value={p.status} onChange={e=>void changeProblem(p,{status:e.target.value as Problem["status"]},e.target.value==="Solved"?"Problem marked solved":"Progress updated")}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
                <div className="row-actions">{view==="revision"?<button className="btn small complete" disabled={saving} onClick={()=>open({type:"review",problem:p})} title="Mark revision complete"><Icon name="check" size={16}/><span>Reviewed</span></button>:<button title={queued(p)?"Remove from revision queue":"Add to revision queue"} aria-label={(queued(p)?"Remove from revision queue: ":"Add to revision queue: ")+p.name} aria-pressed={queued(p)} disabled={saving} className={"icon-btn bookmark "+(queued(p)?"selected":"")} onClick={()=>toggleReview(p)}><Icon name="bookmark" size={19}/></button>}
                <button className={"icon-btn star-btn "+(p.learning.bookmarked?"selected":"")} title={p.learning.bookmarked?"Remove bookmark":"Bookmark problem"} aria-label={(p.learning.bookmarked?"Remove bookmark: ":"Bookmark: ")+p.name} aria-pressed={p.learning.bookmarked} disabled={saving} onClick={()=>void changeProblem(p,{learning:{...p.learning,bookmarked:!p.learning.bookmarked}},p.learning.bookmarked?"Bookmark removed":"Problem bookmarked")}><Icon name="star" size={18}/></button>
                <button className="icon-btn" title="Log mistake" aria-label={"Log mistake for "+p.name} disabled={saving} onClick={()=>open({type:"mistake",problemId:p.id})}><Icon name="bug" size={19}/></button><button className="icon-btn" title="Edit problem" aria-label={"Edit "+p.name} disabled={saving} onClick={()=>open({type:"problem",problem:p})}><Icon name="edit" size={18}/></button></div></>}
              </article>})}{pageCount>1&&<div className="pagination"><span>Showing {(currentPage-1)*PAGE_SIZE+1}–{Math.min(currentPage*PAGE_SIZE,filtered.length)} of {filtered.length}</span><div><button className="btn small" disabled={currentPage<=1} onClick={()=>movePage(currentPage-1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button className="btn small" disabled={currentPage>=pageCount} onClick={()=>movePage(currentPage+1)}>Next</button></div></div>}</div>
            ):<div className="empty"><div className="empty-icon"><Icon name={view==="revision"?"repeat":"search"} size={28}/></div><strong>{view==="revision"?"No problems in this revision view":"No matching problems"}</strong><p>{view==="revision"?"Bookmark a problem or log a mistake to start a revision queue.":authenticated?"Try changing your filters or add a problem to this topic.":"Try changing your filters."}</p><button className="btn secondary" onClick={()=>view==="revision"?setSection("problems"):setSection("problems",topic)}>{view==="revision"?"Browse problems":"Clear filters"}</button></div>}
          </section>
          <aside className="right-column">
            {authenticated?<><section className="panel side-panel"><div className="side-title"><div className="side-icon amber-icon"><Icon name="repeat"/></div><h2>Revise next</h2></div><p className="muted">Due problems with the most logged mistakes come first.</p>{next.length?<div className="next-list">{next.map(p=><button key={p.id} className="next-item" onClick={()=>open({type:"problem",problem:p})}><strong>{p.name}</strong><span>{issueCount(data,p.id)} mistakes · {p.reviewDate?displayDate(p.reviewDate):"Due now"}</span></button>)}</div>:<div className="mini-empty"><Icon name="bookmark" size={20}/><span>No revisions due yet. Bookmark problems you want to revisit.</span></div>}<button className="link-btn" onClick={()=>setSection("revision")}>View revision queue</button></section>
            <section className="panel side-panel"><div className="side-title"><div className="side-icon rose-icon"><Icon name="bug"/></div><h2>Recurring mistakes</h2></div><p className="muted">Spot habits worth fixing before your next submission.</p>{categoryCounts.length?<div className="bars">{categoryCounts.slice(0,6).map(c=><button key={c.name} onClick={()=>{setSection("mistakes");setCategory(c.name)}} className="bar-item"><div><span>{c.name}</span><strong>{c.count}</strong></div><div className="bar-track"><span style={{width:c.count/categoryCounts[0].count*100+"%"}}/></div></button>)}</div>:<div className="quick-check">{["Bounds","Indexing","Initialization"].map(c=><div key={c}><span className="tiny-check"><Icon name="check" size={13}/></span>{c}</div>)}</div>}<button className="link-btn" onClick={()=>setSection("mistakes")}>Open mistake log</button></section></>:<section className="panel side-panel guest-cta"><div className="side-title"><div className="side-icon amber-icon"><Icon name="lock"/></div><h2>Your own practice tracker</h2></div><p className="muted">Sign in to get a fresh personal workspace with your own:</p><ul><li>Progress and daily streak</li><li>Problem notes and bookmarks</li><li>Smart revision queue</li><li>Mistake analytics and timed practice</li></ul><a className="btn primary" href={signInPath} target="_top">Sign in with ChatGPT</a><p className="muted">Other visitors cannot see your saved data.</p></section>}
            <section className="tip"><Icon name="book" size={21}/><div><strong>Before you submit</strong><p>Dry-run one small case, one edge case, then check loop bounds, indices and initial values.</p></div></section>
          </aside>
        </div>}
        <footer><span>Curated for DSA practice · <a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet?open=none" target="_blank" rel="noopener noreferrer">Striver A2Z</a> · <a href="https://leetcode.com/studyplan/top-interview-150/" target="_blank" rel="noopener noreferrer">Top Interview 150</a> · <a href="https://leetcode.com/studyplan/leetcode-75/" target="_blank" rel="noopener noreferrer">LeetCode 75</a></span><span>Catalog problems are suggestions, not completed work.</span></footer>
      </div>
    </main>
    {authenticated&&modal&&<Dialog title={modal.type==="topic"?"Add topic":modal.type==="review"?"Complete revision":modal.type==="interview"?"Timed interview":modal.type==="problem"?(modal.problem?"Problem notebook":"Add problem"):(modal.mistake?"Edit mistake":"Log a mistake")} desc={modal.type==="topic"?"Create your own category for practice.":modal.type==="review"?"Rate your recall and schedule the next review.":modal.type==="interview"?"Practice without hints; record your result at the end.":modal.type==="problem"?"Track your progress, approach and learning.":"Capture the error and the habit you want to change."} onClose={closeModal}>
      {formError&&<p role="alert" className="form-error">{formError}</p>}
      {modal.type==="review"?<form onSubmit={async e=>{e.preventDefault();if(await save(completeReview(data,modal.problem,reviewConfidence),"Review saved · next revision scheduled"))setModal(null)}}><h3>{modal.problem.name}</h3><label>How well did you remember the approach?<select value={reviewConfidence} onChange={e=>setReviewConfidence(e.target.value as Confidence)}>{CONFIDENCES.filter(c=>c!=="Not rated").map(c=><option key={c}>{c}</option>)}</select></label><div className="hint">Next revision: {shiftDate(localDate(),INTERVALS[reviewConfidence==="Need help"||reviewConfidence==="Partially understood"?0:Math.min(4,modal.problem.learning.reviewStage+1)])} · spaced repetition 1, 3, 7, 15, 30 days.</div><div className="dialog-actions"><button type="button" className="btn secondary" disabled={saving} onClick={async()=>{if(await changeProblem(modal.problem,{revise:false,reviewDate:""},"Removed from revision queue"))setModal(null)}}>Stop revising</button><button type="submit" className="btn primary" disabled={saving}>Save review</button></div></form>:modal.type==="interview"?<div className="interview"><h3>{modal.problem.name}</h3><p className="muted">{modal.problem.topic} · {modal.problem.level}</p><div className="timer-display" aria-live="off">{Math.floor(Math.max(0,timerLength*60-(timerStart===null?0:Math.floor((clock-timerStart)/1000)))/60).toString().padStart(2,"0")}:{(Math.max(0,timerLength*60-(timerStart===null?0:Math.floor((clock-timerStart)/1000)))%60).toString().padStart(2,"0")}</div>{timerStart===null?<><label>Time limit<select value={timerLength} onChange={e=>setTimerLength(Number(e.target.value))}>{[15,25,35,45,60].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label><button className="btn primary" onClick={()=>{const now=Date.now();setTimerStart(now);setClock(now)}}>Start timer</button></>:<><div className="hint">{clock-timerStart>=timerLength*60000?"Time is up! Record your result.":"Timer running. Focus on an independent solution."}</div><div className="action-wrap">{modal.problem.link&&<a className="btn secondary" href={modal.problem.link} target="_blank" rel="noopener noreferrer">Open LeetCode</a>}{modal.problem.gfgLink&&<a className="btn secondary" href={modal.problem.gfgLink} target="_blank" rel="noopener noreferrer">Open GFG</a>}</div><div className="dialog-actions"><button className="btn secondary" disabled={saving} onClick={()=>void finishInterview(modal.problem,false)}>Log attempt</button><button className="btn primary" disabled={saving} onClick={()=>void finishInterview(modal.problem,true)}>Mark solved</button></div></>}</div>:modal.type==="topic"?<form onSubmit={submitTopic}><label>Topic name<input required maxLength={60} autoFocus value={topicDraft} onChange={e=>setTopicDraft(e.target.value)} placeholder="e.g. Segment trees"/></label><div className="dialog-actions"><button type="button" className="btn secondary" disabled={saving} onClick={()=>setModal(null)}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Saving…":"Add topic"}</button></div></form>:modal.type==="problem"&&draft?<form onSubmit={submitProblem}><label>Problem name<input required maxLength={150} autoFocus value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="e.g. Longest increasing subsequence"/></label><div className="form-grid"><label>Topic<select value={draft.topic} onChange={e=>setDraft({...draft,topic:e.target.value})}>{data.topics.map(t=><option key={t}>{t}</option>)}</select></label><label>Difficulty<select value={draft.level} onChange={e=>setDraft({...draft,level:e.target.value as Problem["level"]})}>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></label></div><label>Progress<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as Problem["status"]})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>LeetCode or problem link (optional)<input type="url" value={draft.link} maxLength={500} onChange={e=>setDraft({...draft,link:e.target.value})} placeholder="https://leetcode.com/problems/…"/></label><label>GeeksforGeeks link (optional)<input type="url" value={draft.gfgLink} maxLength={500} onChange={e=>setDraft({...draft,gfgLink:e.target.value})} placeholder="https://www.geeksforgeeks.org/problems/…"/></label>{modal.problem&&<div className="action-wrap">{draft.link&&<a className="platform-link lc" href={draft.link} target="_blank" rel="noopener noreferrer">Solve on LeetCode / platform</a>}{draft.gfgLink&&<a className="platform-link gfg" href={draft.gfgLink} target="_blank" rel="noopener noreferrer">{draft.link?"Solve GFG variant":"Solve on GFG"}</a>}</div>}<label>Confidence<select value={draft.learning.confidence} onChange={e=>setDraft({...draft,learning:{...draft.learning,confidence:e.target.value as Confidence}})}>{CONFIDENCES.map(c=><option key={c}>{c}</option>)}</select></label><label>Approach / learning notes<textarea rows={3} maxLength={4000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} placeholder="Invariants, dry-run insights, or what to revisit…"/></label><div className="form-grid"><label>Time complexity<input maxLength={100} value={draft.learning.complexityTime} placeholder="e.g. O(n)" onChange={e=>setDraft({...draft,learning:{...draft.learning,complexityTime:e.target.value}})}/></label><label>Space complexity<input maxLength={100} value={draft.learning.complexitySpace} placeholder="e.g. O(1)" onChange={e=>setDraft({...draft,learning:{...draft.learning,complexitySpace:e.target.value}})}/></label></div><label>Edge cases & lessons<textarea rows={3} maxLength={4000} value={draft.learning.edgeCases} onChange={e=>setDraft({...draft,learning:{...draft.learning,edgeCases:e.target.value}})} placeholder="What should you remember next time?"/></label><label>Custom pattern tags (comma separated)<input defaultValue={draft.learning.patterns.join(", ")} maxLength={500} onChange={e=>setDraft({...draft,learning:{...draft.learning,patterns:[...new Set(e.target.value.split(",").map(x=>x.trim().slice(0,50)).filter(Boolean))].slice(0,12)}})}/></label><details className="notebook-detail"><summary>Your C++ solution notes / code</summary><label>Personal code scratchpad<textarea className="code-notes" rows={6} maxLength={12000} value={draft.learning.code} onChange={e=>setDraft({...draft,learning:{...draft.learning,code:e.target.value}})} placeholder="Paste your own solution for later review."/></label></details>{modal.problem&&<details className="notebook-detail"><summary>Guided mentor · hints, not solutions</summary><p className="muted">Local pattern-based coaching; no direct code. Use the prompts to think independently.</p>{hintsFor(draft).slice(0,hintLevel).map((h,i)=><div key={i} className="hint"><strong>Hint {i+1}:</strong> {h}</div>)}<button type="button" className="btn small" disabled={hintLevel>=3} onClick={()=>setHintLevel(n=>n+1)}>{hintLevel===0?"Reveal first hint":hintLevel===3?"All hints revealed":"Reveal next hint"}</button><p className="muted">For personalized AI coaching, copy this prompt and open ChatGPT.</p><textarea readOnly rows={3} value={"Help me solve "+draft.name+" in C++. Guide me through approach, algorithm, dry run and edge cases with progressive hints. Do not give direct code or a complete solution."}/><div className="action-wrap"><button type="button" className="btn small" onClick={async()=>{try{await navigator.clipboard.writeText("Help me solve "+draft.name+" in C++. Guide me through approach, algorithm, dry run and edge cases with progressive hints. Do not give direct code or a complete solution.");setCopyNotice("Prompt copied")}catch{setCopyNotice("Select and copy the prompt above manually.")}}}>Copy prompt</button><a className="btn small" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT</a></div>{copyNotice&&<p role="status" className="muted">{copyNotice}</p>}</details>}<label className="check-label"><input type="checkbox" checked={draft.learning.bookmarked} onChange={e=>setDraft({...draft,learning:{...draft.learning,bookmarked:e.target.checked}})}/> Bookmark problem</label><label className="check-label"><input type="checkbox" checked={draft.revise} onChange={e=>setDraft({...draft,revise:e.target.checked,reviewDate:e.target.checked?draft.reviewDate||localDate():""})}/> Add to revision queue</label><div className="muted">New solves automatically schedule a review in 1 day unless you choose a date. Existing dates are preserved.</div><label>Next revision date (optional)<div className="date-row"><input type="date" value={draft.reviewDate} onChange={e=>setDraft({...draft,reviewDate:e.target.value,revise:!!e.target.value||draft.revise})}/><button type="button" className="btn small" onClick={()=>setDraft({...draft,reviewDate:nextDate(3),revise:true})}>In 3 days</button><button type="button" className="btn small" onClick={()=>setDraft({...draft,reviewDate:nextDate(7),revise:true})}>In 7 days</button></div></label><div className="dialog-actions">{modal.problem&&<button className="delete-btn" type="button" disabled={saving} onClick={async()=>{if(confirm("Delete this problem and its associated mistake records?")){if(await save({...data,problems:data.problems.filter(p=>p.id!==draft.id),mistakes:data.mistakes.filter(m=>m.problemId!==draft.id),activity:data.activity.filter(a=>a.problemId!==draft.id)},"Problem removed"))setModal(null)}}}>Delete</button>}<button className="btn secondary" type="button" disabled={saving} onClick={()=>setModal(null)}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Saving…":"Save problem"}</button></div></form>:modal.type==="mistake"&&mistakeDraft?<form onSubmit={submitMistake}><label>Problem<select required value={mistakeDraft.problemId} onChange={e=>setMistakeDraft({...mistakeDraft,problemId:e.target.value})}>{data.problems.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Mistake category<select value={mistakeDraft.category} onChange={e=>setMistakeDraft({...mistakeDraft,category:e.target.value as Category})}>{MISTAKES.map(c=><option key={c}>{c}</option>)}</select></label><div className="hint">{catHint[mistakeDraft.category]}</div><label>What went wrong?<textarea required autoFocus rows={3} maxLength={2000} value={mistakeDraft.note} onChange={e=>setMistakeDraft({...mistakeDraft,note:e.target.value})} placeholder="e.g. read nums[i+1] when i was the last index"/></label><label>How will you prevent it?<textarea rows={3} maxLength={2000} value={mistakeDraft.fix} onChange={e=>setMistakeDraft({...mistakeDraft,fix:e.target.value})} placeholder="e.g. guard i+1 < n before accessing"/></label>{!modal.mistake&&<div className="hint"><Icon name="repeat" size={16}/> Logging a mistake adds this problem to today’s revision queue.</div>}<div className="dialog-actions">{modal.mistake&&<button className="delete-btn" type="button" disabled={saving} onClick={async()=>{if(confirm("Delete this mistake record?")){if(await save({...data,mistakes:data.mistakes.filter(m=>m.id!==mistakeDraft.id)},"Mistake removed"))setModal(null)}}}>Delete</button>}<button className="btn secondary" type="button" disabled={saving} onClick={()=>setModal(null)}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Saving…":"Save mistake"}</button></div></form>:null}
    </Dialog>}
  </div>
}
