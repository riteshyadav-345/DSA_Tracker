import assert from "node:assert/strict";
import { test } from "node:test";
import { initialTracker, trackerSchema, upgradeTracker, lcSlug, gfgSlug } from "../lib/tracker";
import { CATALOG_VERSION, EXTRA_PROBLEMS, EXTRA_TOPICS, GFG_PRACTICE } from "../lib/catalog";
import { EXPANSION_PROBLEMS } from "../lib/catalog-expansion";

test("catalog has unique problems and valid direct practice destinations",()=>{
  const tracker=initialTracker();
  assert.equal(tracker.catalogVersion,CATALOG_VERSION);
  assert.equal(tracker.problems.length,25+EXTRA_PROBLEMS.length+EXPANSION_PROBLEMS.length);
  assert.ok(tracker.problems.length>=500);
  assert.equal(tracker.topics.length,14+EXTRA_TOPICS.length);
  const keys=tracker.problems.map(p=>lcSlug(p.link)?"lc:"+lcSlug(p.link):"gfg:"+gfgSlug(p.gfgLink));
  assert.equal(new Set(keys).size,tracker.problems.length);
  assert.equal(new Set(tracker.problems.map(p=>p.name.trim().toLowerCase())).size,tracker.problems.length);
  assert.equal(new Set(tracker.problems.map(p=>p.id)).size,tracker.problems.length);
  assert.equal(tracker.problems.filter(p=>lcSlug(p.link)).length,540);
  assert.equal(tracker.problems.filter(p=>!lcSlug(p.link)&&gfgSlug(p.gfgLink)).length,39);
  assert.ok(trackerSchema.safeParse(tracker).success);
  assert.ok(tracker.problems.every(p=>p.status==="Not started"&&!p.revise));
  for(const p of tracker.problems){
    assert.ok(lcSlug(p.link)||gfgSlug(p.gfgLink),p.name+" direct practice route");
    if(p.link)assert.match(new URL(p.link).pathname,/^\/problems\/[a-z0-9-]+\/$/);
    const gfg=new URL(p.gfgLink||GFG_PRACTICE);
    assert.equal(gfg.hostname,"www.geeksforgeeks.org");
    if(p.gfgLink)assert.match(gfg.pathname,/^\/problems\/[^/]+\/[01]$/);
  }
  console.log("Catalog:",tracker.problems.length,"problems;",tracker.topics.length,"topics;",tracker.problems.filter(p=>p.gfgLink).length,"direct GFG links");
});
test("one-time upgrade preserves existing status, notes, review dates, custom topics and mistake references",()=>{
  const initial=initialTracker();
  const old={topics:[...initial.topics.slice(0,14),"My custom topic"],problems:initial.problems.slice(0,25).filter(p=>p.id!=="starter-2").map(({gfgLink,...p})=>p),mistakes:[{id:"old-error",problemId:"starter-1",category:"Bounds",note:"Retain my mistake",fix:"Guard access",date:"2026-12-02"}]};
  Object.assign(old.problems[0],{status:"Solved",notes:"Retain my notes",revise:true,reviewDate:"2026-12-15",updatedAt:"2026-12-02T04:00:00Z"});
  // Custom duplicate of a new catalog problem must be retained rather than doubled.
  const duplicate={...initial.problems[25],id:"custom-problem",topic:"My custom topic",status:"In progress" as const,notes:"Custom attempt"};
  old.problems.push(duplicate);
  const upgraded=upgradeTracker(trackerSchema.parse(old));
  assert.ok(trackerSchema.safeParse(upgraded).success);
  assert.deepEqual(upgraded.mistakes,old.mistakes);
  assert.equal(upgraded.problems.find(p=>p.id==="starter-1")?.status,"Solved");
  assert.equal(upgraded.problems.find(p=>p.id==="starter-1")?.notes,"Retain my notes");
  assert.equal(upgraded.problems.find(p=>p.id==="starter-1")?.reviewDate,"2026-12-15");
  assert.ok(upgraded.problems.find(p=>p.id==="starter-1")?.gfgLink);
  assert.ok(!upgraded.problems.some(p=>p.id==="starter-2"),"Do not restore deliberately removed old catalog problems");
  assert.equal(upgraded.problems.filter(p=>p.link===duplicate.link).length,1);
  assert.equal(upgraded.problems.find(p=>p.id==="custom-problem")?.status,"In progress");
  assert.ok(upgraded.topics.includes("My custom topic"));
  assert.deepEqual(upgradeTracker(upgraded),upgraded);
  assert.ok(upgraded.problems.filter(p=>p.id.startsWith("lc-")).every(p=>!p.revise&&p.status==="Not started"));
});

test("v2 upgrade adds only the new batch and preserves all personal learning data",()=>{
  const initial=initialTracker();
  const v2={...initial,catalogVersion:2,problems:initial.problems.slice(0,25+EXTRA_PROBLEMS.length)};
  const removed=v2.problems[25];
  v2.problems=v2.problems.filter(p=>p.id!==removed.id);
  v2.problems[0]={...v2.problems[0],status:"Solved",notes:"Saved approach",revise:true,reviewDate:"2026-12-16",learning:{...v2.problems[0].learning,bookmarked:true,confidence:"Mastered",code:"my own code",complexityTime:"O(n)"}};
  v2.settings={theme:"dark",dailyGoal:8};
  v2.mistakes=[{id:"m1",problemId:v2.problems[0].id,category:"Bounds",note:"Check first and last",fix:"Guard index",date:"2026-12-02"}];
  v2.activity=[{id:"act1",problemId:v2.problems[0].id,kind:"solve",date:"2026-12-02",minutes:8}];
  const existingGfg=initial.problems.find(p=>p.id.startsWith("gfg-"))!;
  const custom={...existingGfg,id:"my-gfg-entry",link:existingGfg.gfgLink,gfgLink:"",name:"My personalized name",status:"In progress" as const,notes:"My existing GFG practice"};
  v2.problems.push(custom);
  const existingLc=initial.problems.slice(25+EXTRA_PROBLEMS.length).find(p=>p.link)!;
  const customLC={...existingLc,id:"my-lc-entry",name:"My personalized LC name",status:"In progress" as const};
  v2.problems.push(customLC);
  const upgraded=upgradeTracker(trackerSchema.parse(v2));
  assert.ok(trackerSchema.safeParse(upgraded).success);
  assert.equal(upgraded.catalogVersion,3);
  assert.deepEqual(upgraded.problems.slice(0,v2.problems.length),v2.problems);
  assert.ok(!upgraded.problems.some(p=>p.id===removed.id),"Do not restore deleted v2 problems");
  assert.equal(upgraded.problems.filter(p=>p.id===custom.id||p.id===existingGfg.id).length,1);
  assert.equal(upgraded.problems.filter(p=>p.id===customLC.id||p.id===existingLc.id).length,1);
  assert.equal(upgraded.problems.length,initial.problems.length-1);
  assert.deepEqual(upgraded.settings,v2.settings);
  assert.deepEqual(upgraded.mistakes,v2.mistakes);
  assert.deepEqual(upgraded.activity,v2.activity);
  assert.deepEqual(upgradeTracker(upgraded),upgraded);
});
