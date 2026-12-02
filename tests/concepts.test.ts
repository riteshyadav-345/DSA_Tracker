import assert from "node:assert/strict";
import {test} from "node:test";
import {LESSONS,routeTrace,routeEdges,routeNodes} from "../lib/concepts";
import {initialTracker} from "../lib/tracker";
import {patternsFor} from "../lib/practice";
const byId=(id:string)=>LESSONS.find(l=>l.id===id)!;
test("17 unique lessons have deterministic frames, valid graph endpoints, quizzes and linked practice",()=>{
 const catalog=initialTracker().problems;
 assert.equal(LESSONS.length,17);assert.equal(new Set(LESSONS.map(l=>l.id)).size,17);
 for(const l of LESSONS){
  assert.ok(l.quiz.options[l.quiz.answer],l.id);
  assert.ok(catalog.some(p=>p.topic===l.practice.topic&&(!l.practice.pattern||patternsFor(p).includes(l.practice.pattern))),"No practice matches "+l.id);
  for(const v of l.variants){assert.ok(v.frames.length>=3,l.id);assert.ok(v.result&&v.space&&v.complexity);for(const f of v.frames){assert.ok(f.title&&f.detail);if(f.graph)for(const e of f.graph.edges)assert.ok(f.graph.nodes.some(n=>n.id===e.from)&&f.graph.nodes.some(n=>n.id===e.to),l.id)}}
 }
});
test("array, search, window and prefix traces return correct sample results and immutable snapshots",()=>{
 const want:Record<string,string>={bubble:"1, 2, 3, 5, 6, 7",merge:"1, 2, 3, 5, 6, 8",binary:"Index 4",pointers:"5 + 7 = 12",window:"2",prefix:"12",stack:"1, 1, 4, 2, 1, 1, 0, 0",xor:"4",kmp:"0, 0, 1, 2, 3, 0, 1"};
 for(const [id,result] of Object.entries(want))assert.equal(byId(id).variants[0].result,result,id);
 assert.deepEqual(byId("bubble").variants[0].frames[0].rows[0].cells.map(c=>c.value),[6,3,7,2,5,1]);
});
test("Dijkstra and A* find the same minimum path; Manhattan heuristic is consistent on all edges",()=>{
 const d=routeTrace(false),a=routeTrace(true);
 assert.deepEqual(d.path,["S","A","C","E","G"]);assert.deepEqual(a.path,d.path);assert.equal(d.cost,4);assert.equal(a.cost,d.cost);assert.ok(a.expanded<d.expanded);
 const h=(id:string)=>{const n=routeNodes.find(x=>x.id===id)!;return Math.abs(555-n.x)/125+Math.abs(200-n.y)/76};
 for(const e of routeEdges)assert.ok(Math.abs(h(e.from)-h(e.to))<=e.weight!,e.from+" "+e.to);
});
test("data structure traces, DP, traversal and backtracking end in valid answers",()=>{
 assert.equal(byId("linked").variants[0].result,"D → C → B → A");
 assert.equal(byId("dp").variants[0].result,"2");
 assert.equal(byId("backtracking").variants[0].result,"8 subsets");
 assert.equal(byId("dsu").variants[0].result,"1 component");
 assert.equal(byId("heap").variants[0].result,"Minimum = 1");
 const bfs=byId("traversal").variants[0].result.split(" → ");assert.deepEqual(bfs,["A","B","C","D","E","F","G"]);
 assert.equal(new Set(byId("traversal").variants[1].result.split(" → ")).size,7);
 const order=byId("topo").variants[0].result.split(" → ");for(const [a,b] of [["A","C"],["A","D"],["B","D"],["C","E"],["D","E"]])assert.ok(order.indexOf(a)<order.indexOf(b));
});
