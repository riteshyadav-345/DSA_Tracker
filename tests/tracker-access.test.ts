import assert from "node:assert/strict";
import { test } from "node:test";
import { createTrackerHandlers,type TrackerStore,type StoredTracker,type TrackerIdentity } from "../lib/tracker-access";
import { initialTracker } from "../lib/tracker";
function fixtures(){
  const records=new Map<string,StoredTracker>();
  const calls:string[]=[];
  const store:TrackerStore={
    async read(id){calls.push("read:"+id);return records.get(id)},
    async insert(id,data,revision){calls.push("insert:"+id);if(records.has(id))return false;records.set(id,{data,revision});return true},
    async update(id,data,revision,expected){calls.push("update:"+id);if(records.get(id)?.revision!==expected)return false;records.set(id,{data,revision});return true},
  };
  const handler=(user:TrackerIdentity|null)=>createTrackerHandlers({user:async()=>user,store:()=>{calls.push("store");return store},signInPath:"/signin-with-chatgpt?return_to=%2F",signOutPath:"/signout-with-chatgpt?return_to=%2F"});
  return {records,calls,handler};
}
const owner={userId:"owner-A",fullName:"Ritx Owner"};
const visitor={userId:"visitor-B",fullName:"Another Student"};
function put(input:unknown,origin="https://dsa.example"){
  return new Request("https://dsa.example/api/tracker",{method:"PUT",headers:{"Content-Type":"application/json",Origin:origin},body:JSON.stringify(input)});
}
test("public catalog is readable without identity but anonymous write requests are rejected without touching storage",async()=>{
  const {handler,records,calls}=fixtures();
  const saved=initialTracker();saved.problems[0].notes="private owner explanation";saved.problems[0].status="Solved";
  records.set(owner.userId,{data:JSON.stringify(saved),revision:9});
  const guest=handler(null);
  const response=await guest.GET();assert.equal(response.status,200);assert.equal(response.headers.get("cache-control"),"private, no-store");
  const body=await response.json() as any;
  assert.equal(body.authenticated,false);assert.equal(body.displayName,null);assert.equal(body.revision,0);assert.equal(body.data.problems.length,579);
  assert.equal(body.data.problems[0].notes,"");assert.equal(body.data.problems[0].status,"Not started");assert.equal(body.data.activity.length,0);assert.equal(body.data.mistakes.length,0);
  assert.match(body.signInPath,/^\/signin-with-chatgpt\?/);
  assert.equal((await guest.PUT(put({data:initialTracker(),revision:0,userId:owner.userId}))).status,401);
  assert.deepEqual(calls,[]);
  assert.equal(records.get(owner.userId)?.revision,9);
});
test("signed-in visitors have independent records; spoofed body IDs cannot access or edit the owner's tracker",async()=>{
  const {handler,records}=fixtures();
  const a=handler(owner),b=handler(visitor);
  const secret=initialTracker();secret.problems[0].notes="private owner approach";secret.problems[0].status="Solved";secret.settings={dailyGoal:8,theme:"dark"};
  const first=await a.PUT(put({data:secret,revision:0}));assert.equal(first.status,200);
  const before=records.get(owner.userId);assert.ok(before);
  const ownerGet=await (await a.GET()).json() as any;
  assert.equal(ownerGet.authenticated,true);assert.equal(ownerGet.displayName,"Ritx");assert.equal(ownerGet.data.problems[0].notes,"private owner approach");assert.equal(ownerGet.revision,1);
  assert.equal(ownerGet.userId,undefined);
  const guestGet=await (await b.GET()).json() as any;
  assert.equal(guestGet.authenticated,true);assert.equal(guestGet.displayName,"Another");assert.equal(guestGet.revision,0);assert.equal(guestGet.data.problems[0].notes,"");assert.equal(guestGet.data.problems[0].status,"Not started");
  const visitorData=initialTracker();visitorData.problems[0].notes="My own notes";
  const attack=await b.PUT(put({data:visitorData,revision:1,userId:owner.userId}));assert.equal(attack.status,409);
  const saved=await b.PUT(put({data:visitorData,revision:0,userId:owner.userId}));assert.equal(saved.status,200);
  assert.deepEqual(records.get(owner.userId),before);assert.ok(records.get(visitor.userId));
  const again=await (await b.GET()).json() as any;assert.equal(again.data.problems[0].notes,"My own notes");
  const aAgain=await (await a.GET()).json() as any;assert.equal(aAgain.data.problems[0].notes,"private owner approach");
  assert.equal((await b.PUT(put({data:visitorData,revision:0}))).status,409);
  assert.equal((await b.PUT(put({data:visitorData,revision:1},"https://unrelated.example"))).status,403);
  assert.equal((await b.PUT(put({data:visitorData,revision:1}))).status,200);
});
