"use client";
import {useEffect,useId,useState} from "react";
import {LESSONS,type Frame,type Graph,type Row,type PracticeTarget} from "../lib/concepts";
import {ArrowLeft,ArrowRight,BookOpen,Check,ChevronLeft,ChevronRight,Lightbulb,Pause,Play,RotateCcw,Search} from "lucide-react";

function GraphView({graph}:{graph:Graph}){
 const arrowId=useId().replace(/:/g,""),path=graph.path??[];
 const height=Math.max(150,...graph.nodes.map(n=>n.y+52));
 if(!graph.nodes.length)return <div className="concept-empty">The structure is empty.</div>;
 return <svg className="concept-graph" viewBox={`0 0 610 ${height}`} role="img" aria-label="Algorithm graph showing active, discovered and processed nodes">
 <defs><marker id={arrowId} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3L0 6Z" fill="#9db9b1"/></marker></defs>
 {graph.edges.map(e=>{const a=graph.nodes.find(n=>n.id===e.from)!,b=graph.nodes.find(n=>n.id===e.to)!;const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;const x1=a.x+dx*24/len,y1=a.y+dy*24/len,x2=b.x-dx*(e.directed?29:24)/len,y2=b.y-dy*(e.directed?29:24)/len;const i=path.indexOf(e.from),j=path.indexOf(e.to),highlight=i>=0&&j>=0&&Math.abs(i-j)===1;return <g key={e.from+"-"+e.to}><line x1={x1} y1={y1} x2={x2} y2={y2} className={highlight?"edge path":"edge"} markerEnd={e.directed?`url(#${arrowId})`:undefined}/>{e.weight!==undefined&&<text className="edge-weight" x={(a.x+b.x)/2} y={(a.y+b.y)/2-5} textAnchor="middle">{e.weight}</text>}</g>})}
 {graph.nodes.map(n=>{const tone=path.includes(n.id)?"done":graph.active===n.id?"active":graph.visited?.includes(n.id)?"done":graph.frontier?.includes(n.id)?"frontier":"plain";return <g key={n.id} className={`graph-node ${tone}`}><circle cx={n.x} cy={n.y} r="23"/><text x={n.x} y={n.y+5} className="node-value" textAnchor="middle">{n.label??n.id}</text>{graph.labels?.[n.id]&&<text x={n.x} y={n.y+39} className="node-label" textAnchor="middle">{graph.labels[n.id]}</text>}</g>})}
 </svg>
}
function VisualRow({row}:{row:Row}){
 const max=Math.max(1,...row.cells.map(c=>typeof c.value==="number"?c.value:0));
 return <div className="concept-visual-row"><div className="concept-row-label">{row.name}</div>{row.cells.length?<div className={"concept-cells"+(row.bars?" bars":"")}>{row.cells.map((c,i)=><div className="concept-cell-wrap" key={i}><div className={`concept-cell ${c.tone}`} style={row.bars?{height:`${32+Number(c.value)/max*100}px`}:undefined}>{c.value}</div><span>{c.label}</span></div>)}</div>:<div className="concept-empty">Empty</div>}</div>
}
function Visual({frame}:{frame:Frame}){return <div className="concept-stage">
 <div className="concept-stage-header"><span><span className="concept-live-dot"/> VISUAL DRY RUN</span><span>Interactive trace</span></div>
 {frame.graph&&<GraphView graph={frame.graph}/>}
 <div className="concept-rows">{frame.rows.map((r,i)=><VisualRow key={r.name+i} row={r}/>)}</div>
 {frame.facts?.length?<div className="concept-facts">{frame.facts.map(f=><span key={f}>{f}</span>)}</div>:null}
 <div className="concept-legend"><span><i className="active"/> Active</span><span><i className="done"/> Processed / result</span><span><i className="frontier"/> Frontier</span><span><i className="muted"/> Excluded</span></div>
 </div>}
export function ConceptLab({onPractice}:{onPractice:(target:PracticeTarget)=>void}){
 const [id,setId]=useState(LESSONS[0].id),[mode,setMode]=useState(0),[step,setStep]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[query,setQuery]=useState(""),[category,setCategory]=useState("All concepts"),[answers,setAnswers]=useState<Record<string,number>>({}),[explored,setExplored]=useState<string[]>([]);
 const lesson=LESSONS.find(l=>l.id===id)??LESSONS[0],variant=lesson.variants[mode]??lesson.variants[0],last=variant.frames.length-1,frame=variant.frames[step]??variant.frames[0];
 const choose=(next:string)=>{setId(next);setMode(0);setStep(0);setPlaying(false);document.getElementById("concept-lesson")?.scrollIntoView({block:"start",behavior:"instant"})};
 const seek=(n:number)=>{setPlaying(false);setStep(Math.max(0,Math.min(last,n)))};
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setStep(s=>Math.min(last,s+1)),850/speed);return()=>clearInterval(timer)},[playing,last,speed]);
 useEffect(()=>{if(step===last){setPlaying(false);setExplored(prev=>prev.includes(id)?prev:[...prev,id])}},[step,last,id]);
 const categories=["All concepts",...new Set(LESSONS.map(l=>l.category))],filtered=LESSONS.filter(l=>(category==="All concepts"||l.category===category)&&[l.name,l.summary,l.category,l.level].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
 const answer=answers[id],index=LESSONS.findIndex(l=>l.id===id);
 return <div className="concept-lab">
 <div className="concept-intro"><div className="concept-intro-icon"><BookOpen size={26}/></div><div><h2>Concept Lab</h2><p>Understand the logic first. Watch it happen, step through it yourself, then practice.</p></div><div className="concept-progress"><strong>{explored.length} / {LESSONS.length}</strong><span>explored in this lab visit</span><div><i style={{width:(explored.length/LESSONS.length*100)+"%"}}/></div></div></div>
 <div className="concept-layout">
 <aside className="panel concept-picker" aria-label="Concept library"><div className="concept-picker-heading"><h2>Explore concepts</h2><span>{filtered.length} lessons</span></div><label className="concept-search"><Search size={16}/><input aria-label="Search concepts" placeholder="Find a concept…" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Concept category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><div className="concept-list">{filtered.map(l=><button key={l.id} className={"concept-choice"+(l.id===id?" selected":"")} aria-pressed={l.id===id} onClick={()=>choose(l.id)}><span className="concept-choice-icon">{explored.includes(l.id)?<Check size={17}/>:<span>{String(LESSONS.indexOf(l)+1).padStart(2,"0")}</span>}</span><span><strong>{l.name}</strong><small>{l.level} · {l.category}</small></span><ChevronRight size={15}/></button>)}{!filtered.length&&<p className="concept-no-results">No matching concepts. Try another search.</p>}</div></aside>
 <section className="concept-main" aria-label="Interactive concept lesson">
 <article id="concept-lesson" className="panel concept-lesson">
 <div className="concept-lesson-title"><div><div className="concept-kicker">{lesson.category} <span>•</span> {lesson.level}</div><h2>{lesson.name}</h2><p>{lesson.summary}</p></div><span className="count-badge">Lesson {index+1} / {LESSONS.length}</span></div>
 {lesson.variants.length>1&&<div className="concept-variants" aria-label="Choose algorithm">{lesson.variants.map((v,i)=><button key={v.name} aria-pressed={mode===i} className={mode===i?"chosen":""} onClick={()=>{setMode(i);setStep(0);setPlaying(false)}}>{v.name}</button>)}</div>}
 <Visual frame={frame}/>
 <div className="concept-player"><div className="concept-slider-label"><strong>Step {step+1} of {last+1}</strong><span>{Math.round((step+1)/(last+1)*100)}%</span></div><input className="concept-range" aria-label="Animation step" type="range" min={0} max={last} value={step} onChange={e=>seek(Number(e.target.value))}/><div className="concept-controls"><button className="btn small" aria-label="Reset animation" title="Reset" onClick={()=>seek(0)}><RotateCcw size={17}/></button><button className="btn small" aria-label="Previous step" disabled={step===0} onClick={()=>seek(step-1)}><ChevronLeft size={18}/></button><button className="btn primary concept-play" aria-label={playing?"Pause animation":"Play animation"} onClick={()=>{if(playing){setPlaying(false);return}if(step===last)setStep(0);setPlaying(true)}}>{playing?<Pause size={17}/>:<Play size={17}/>} {playing?"Pause":step===last?"Replay":"Play"}</button><button className="btn small" aria-label="Next step" disabled={step===last} onClick={()=>seek(step+1)}><ChevronRight size={18}/></button><label className="concept-speed">Speed <select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[0.5,1,1.5,2].map(s=><option key={s} value={s}>{s}×</option>)}</select></label></div></div>
 <div className="concept-explanation" aria-live={playing?"off":"polite"}><div className="concept-step-number">{String(step+1).padStart(2,"0")}</div><div><h3>{frame.title}</h3><p>{frame.detail}</p></div></div>
 {step===last&&<div className="concept-result"><Check size={17}/><span><strong>Result:</strong> {variant.result}</span></div>}
 <div className="concept-complexity"><div><span>TIME COMPLEXITY</span><strong>{variant.complexity}</strong></div><div><span>SPACE COMPLEXITY</span><strong>{variant.space}</strong></div></div>
 </article>
 <div className="concept-details"><article className="panel concept-tip"><h3><Lightbulb size={18}/> Key intuition</h3><p>{lesson.why}</p><strong>{lesson.rule}</strong><div className="concept-mistake"><b>Common mistake</b><p>{lesson.mistake}</p></div></article>
 <article className="panel concept-quiz"><div className="concept-kicker">QUICK CHECK</div><h3>{lesson.quiz.question}</h3><div>{lesson.quiz.options.map((option,i)=><button key={option} className={"concept-answer"+(answer===i?i===lesson.quiz.answer?" correct":" incorrect":"")} onClick={()=>setAnswers(prev=>({...prev,[id]:i}))} aria-pressed={answer===i}><span>{String.fromCharCode(65+i)}.</span>{option}{answer===i&&i===lesson.quiz.answer&&<Check size={16}/>}</button>)}</div>{answer!==undefined&&<div className={"concept-feedback "+(answer===lesson.quiz.answer?"correct":"incorrect")} role="status"><strong>{answer===lesson.quiz.answer?"Exactly right!":"Not quite — try again."}</strong><p>{lesson.quiz.explanation}</p></div>}</article></div>
 <div className="panel concept-practice"><div><h3>Put the concept into practice</h3><p>Open the related problems in your existing DSA library.</p></div><button className="btn primary" onClick={()=>onPractice(lesson.practice)}>Practice related problems <ArrowRight size={17}/></button></div>
 <div className="concept-navigation"><button className="btn small" disabled={index===0} onClick={()=>choose(LESSONS[index-1].id)}><ArrowLeft size={16}/> Previous lesson</button><button className="btn small" disabled={index===LESSONS.length-1} onClick={()=>choose(LESSONS[index+1].id)}>Next lesson <ArrowRight size={16}/></button></div>
 </section></div></div>
}
