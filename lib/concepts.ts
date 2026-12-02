/** Small, deterministic algorithm traces for learning, not full problem solutions. */
export type Tone = "plain" | "active" | "done" | "muted" | "frontier";
export type Cell = {value:string|number; label?:string; tone:Tone};
export type Row = {name:string; cells:Cell[]; bars?:boolean};
export type Node = {id:string;x:number;y:number;label?:string};
export type Edge = {from:string;to:string;weight?:number;directed?:boolean};
export type Graph = {nodes:Node[];edges:Edge[];active?:string;visited?:string[];frontier?:string[];path?:string[];labels?:Record<string,string>};
export type Frame = {title:string;detail:string;rows:Row[];graph?:Graph;facts?:string[]};
export type Variant = {name:string;frames:Frame[];complexity:string;space:string;result:string};
export type PracticeTarget = {topic:string;pattern?:string};
export type Lesson = {id:string;name:string;category:string;level:"Foundation"|"Intermediate"|"Advanced";summary:string;why:string;rule:string;mistake:string;variants:Variant[];practice:PracticeTarget;quiz:{question:string;options:string[];answer:number;explanation:string}};
const row=(name:string,values:(string|number)[],active:number[]=[],done:number[]=[],opts:{bars?:boolean;labels?:string[];muted?:number[]}={}):Row=>({name,bars:opts.bars,cells:values.map((value,i)=>({value,label:opts.labels?.[i]??String(i),tone:active.includes(i)?"active":done.includes(i)?"done":opts.muted?.includes(i)?"muted":"plain"}))});
const frame=(title:string,detail:string,rows:Row[]=[],facts?:string[],graph?:Graph):Frame=>({title,detail,rows,facts,graph});
const all=(n:number)=>Array.from({length:n},(_,i)=>i);
const variant=(name:string,frames:Frame[],complexity:string,space:string,result:string):Variant=>({name,frames,complexity,space,result});
const lesson=(id:string,name:string,category:string,level:Lesson["level"],summary:string,why:string,rule:string,mistake:string,variants:Variant[],topic:string,pattern:string|undefined,question:string,options:string[],answer:number,explanation:string):Lesson=>({id,name,category,level,summary,why,rule,mistake,variants,practice:{topic,pattern},quiz:{question,options,answer,explanation}});

function bubble(){
 const a=[6,3,7,2,5,1],f:Frame[]=[];let comparisons=0,swaps=0;
 const shot=(title:string,detail:string,active:number[]=[],end=a.length)=>f.push(frame(title,detail,[row("Array",a,active,all(a.length).filter(i=>i>=end),{bars:true})],[`Comparisons: ${comparisons}`,`Swaps: ${swaps}`]));
 shot("Start with an unsorted array","Compare neighboring values. Larger values move toward the right.");
 for(let end=a.length-1;end>0;end--){let moved=false;for(let j=0;j<end;j++){comparisons++;shot("Compare neighbors",`${a[j]} > ${a[j+1]}? If yes, swap the pair.`,[j,j+1],end+1);if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];moved=true;swaps++;shot("Swap the pair","The larger value moves one position right.",[j,j+1],end+1)}}shot("Pass complete",`${a[end]} is now in its final position.`,[],end);if(!moved)break}
 shot("Sorted!","Every value is in nondecreasing order.",[],0);
 return variant("Bubble sort",f,"O(n²) worst; O(n) best","O(1)",a.join(", "));
}
function merge(){
 const a=[8,3,6,2,5,1],f=[frame("Start","Divide until every block has one element.",[row("Array",a,[],[],{bars:true})])];
 function sort(l:number,r:number){if(l>=r)return;const m=Math.floor((l+r)/2);f.push(frame("Split",`Split indices ${l}…${r} at ${m}.`,[row("Array",a,all(a.length).filter(i=>i>=l&&i<=r),[],{bars:true})]));sort(l,m);sort(m+1,r);const left=a.slice(l,m+1),right=a.slice(m+1,r+1),buffer:number[]=[];let i=0,j=0;while(i<left.length||j<right.length){const pick=j===right.length||(i<left.length&&left[i]<=right[j]);const value=pick?left[i++]:right[j++];buffer.push(value);f.push(frame("Merge sorted halves",`Take ${value}, the smallest remaining front value.`,[row("Left remaining",left.slice(i)),row("Right remaining",right.slice(j)),row("Merge buffer",buffer,[],all(buffer.length))]));}a.splice(l,buffer.length,...buffer);f.push(frame("Write merged block",`Indices ${l}…${r} are sorted.`,[row("Array",a,[],all(a.length).filter(i=>i>=l&&i<=r),{bars:true})]));}
 sort(0,a.length-1);f.push(frame("Sorted!","The final merge combines both sorted halves.",[row("Array",a,[],all(a.length),{bars:true})]));return variant("Merge sort",f,"O(n log n)","O(n)",a.join(", "));
}
function binary(){
 const a=[3,7,12,18,23,29,35],f:Frame[]=[];let l=0,r=a.length-1,result=-1;while(l<=r){const m=l+Math.floor((r-l)/2);f.push(frame("Check the middle",`Target 23 vs ${a[m]}. ${a[m]===23?"We found it.":a[m]<23?"Discard the left half including mid.":"Discard the right half including mid."}`,[row("Sorted array",a,[m],[],{labels:a.map((_,i)=>i===m?"mid":i===l?"left":i===r?"right":String(i)),muted:all(a.length).filter(i=>i<l||i>r)})],[`left = ${l}`,`right = ${r}`,`mid = ${m}`]));if(a[m]===23){result=m;break}if(a[m]<23)l=m+1;else r=m-1}f.push(frame("Found the target",`23 is at zero-based index ${result}.`,[row("Sorted array",a,[],[result])]));
 return variant("Binary search",f,"O(log n)","O(1)",`Index ${result}`);
}
function pointers(){
 const a=[1,3,5,7,10,13],f:Frame[]=[];let l=0,r=a.length-1;while(l<r){const sum=a[l]+a[r];f.push(frame("Compare the pair",`${a[l]} + ${a[r]} = ${sum}. ${sum===12?"Target reached!":sum<12?"Too small: move left rightward.":"Too large: move right leftward."}`,[row("Sorted array",a,[l,r],[],{labels:a.map((_,i)=>i===l?"left":i===r?"right":String(i)),muted:all(a.length).filter(i=>i<l||i>r)})],[`Target = 12`,`Sum = ${sum}`]));if(sum===12)break;if(sum<12)l++;else r--}f.push(frame("Pair found","The two values are 5 and 7.",[row("Sorted array",a,[],[l,r])]));return variant("Opposite-end pointers",f,"O(n)","O(1)",`${a[l]} + ${a[r]} = 12`);
}
function windowTrace(){
 const a=[2,3,1,2,4,3],f:Frame[]=[];let l=0,sum=0,best=Infinity,bestRange:number[]=[];
 const shot=(title:string,detail:string,r:number)=>f.push(frame(title,detail,[row("Window",a,all(a.length).filter(i=>i>=l&&i<=r),[],{labels:a.map((_,i)=>i===l&&i===r?"L/R":i===l?"L":i===r?"R":String(i)),muted:all(a.length).filter(i=>i<l||i>r)})],[`Sum: ${sum}`,`Target: 7`,`Best length: ${Number.isFinite(best)?best:"—"}`]));
 shot("Empty window","Grow the right edge. All numbers are positive.",-1);
 for(let r=0;r<a.length;r++){sum+=a[r];shot("Expand right",`Add ${a[r]}. ${sum>=7?"The window meets the target.":"Keep expanding."}`,r);while(sum>=7){if(r-l+1<best){best=r-l+1;bestRange=all(a.length).filter(i=>i>=l&&i<=r)}shot("Record a valid window",`Length = ${r-l+1}. Now try shrinking without losing validity.`,r);const removed=a[l++];sum-=removed;shot("Shrink left",`Remove ${removed} from the current sum.`,r)}}
 f.push(frame("Shortest valid window","The minimum length is 2, using 4 and 3.",[row("Array",a,[],bestRange)],[`Minimum length: ${best}`]));return variant("Variable-size window",f,"O(n)","O(1)",String(best));
}
function prefix(){
 const a=[2,4,1,7,3],p=[0],f:Frame[]=[frame("Start at zero","P[0] = 0 represents the empty prefix.",[row("Array",a),row("Prefix",p)])];
 for(let i=0;i<a.length;i++){p.push(p[i]+a[i]);f.push(frame("Extend prefix",`P[${i+1}] = ${p[i]} + ${a[i]} = ${p[i+1]}.`,[row("Array",a,[i]),row("Prefix",p,[i+1])]))}
 f.push(frame("Answer a range query","For inclusive indices 1…3, subtract P[1] from P[4].",[row("Array",a,[],[1,2,3]),row("Prefix",p,[1,4])],[`14 − 2 = ${p[4]-p[1]}`]));return variant("Prefix sums",f,"O(n) build; O(1) query","O(n)","12");
}
function mono(){
 const a=[73,74,75,71,69,72,76,73],st:number[]=[],ans=Array(a.length).fill(0),resolved:number[]=[],f:Frame[]=[];
 const shot=(t:string,d:string,i:number)=>f.push(frame(t,d,[row("Temperatures",a,[i]),row("Stack (indices)",st),row("Days to warmer",ans,[],resolved)]));
 shot("Waiting for warmer days","The stack holds indices still waiting for a warmer temperature.",-1);
 for(let i=0;i<a.length;i++){shot("Read today's temperature",`Day ${i}: ${a[i]}°.`,i);while(st.length&&a[i]>a[st[st.length-1]]){const j=st.pop()!;ans[j]=i-j;resolved.push(j);shot("Resolve the top",`${a[i]}° is warmer than ${a[j]}°. Day ${j} waits ${i-j} day(s).`,i)}st.push(i);shot("Push unresolved day","Keep the current index on the decreasing stack.",i)}
 f.push(frame("Finished","Indices still on the stack have no warmer day later, so their answers remain zero.",[row("Days to warmer",ans,[],all(a.length)),row("Unresolved indices",st)]));return variant("Decreasing stack",f,"O(n)","O(n)",ans.join(", "));
}
function linked(){
 const nodes:Node[]=["A","B","C","D"].map((id,i)=>({id,x:65+145*i,y:95})),next:Record<string,string|null>={A:"B",B:"C",C:"D",D:null},f:Frame[]=[];let prev:string|null=null,curr:string|null="A";
 const shot=(t:string,d:string,saved?:string|null)=>f.push(frame(t,d,[],[`prev: ${prev??"null"}`,`curr: ${curr??"null"}`,...(saved!==undefined?[`saved next: ${saved??"null"}`]:[])],{nodes,edges:Object.entries(next).filter(([,v])=>v!==null).map(([from,to])=>({from,to:to!,directed:true})),active:curr??undefined,visited:prev?[prev]:[]}));
 shot("Start with the head","Keep prev at null and curr at A.");
 while(curr){const saved:string|null=next[curr];shot("Save the next pointer","Save the original next before changing a link.",saved);next[curr]=prev;shot("Reverse one link",`${curr}.next now points to ${prev??"null"}.`,saved);prev=curr;curr=saved;shot("Advance both pointers","Move prev to the processed node and curr to the saved node.");}
 shot("New head: D","All links reversed; return prev.");return variant("Iterative reversal",f,"O(n)","O(1)","D → C → B → A");
}
const network:Node[]=[{id:"A",x:300,y:48},{id:"B",x:150,y:150},{id:"C",x:450,y:150},{id:"D",x:60,y:265},{id:"E",x:240,y:265},{id:"F",x:480,y:265},{id:"G",x:360,y:350}];
const networkEdges:Edge[]=[["A","B"],["A","C"],["B","D"],["B","E"],["C","F"],["E","G"],["F","G"]].map(([from,to])=>({from,to}));
function traversal(dfs:boolean){
 const discovered=new Set(["A"]),pending=["A"],visited:string[]=[],f:Frame[]=[];
 const shot=(t:string,d:string,active?:string)=>f.push(frame(t,d,[row(dfs?"Stack (top right)":"Queue (front left)",pending),row("Visit order",visited,[],all(visited.length))],undefined,{nodes:network,edges:networkEdges,visited:[...visited],frontier:[...pending],active}));
 shot("Start at A",dfs?"A stack explores deeper first.":"A queue explores layer by layer.");
 while(pending.length){const n=(dfs?pending.pop():pending.shift())!;visited.push(n);shot("Visit "+n,`Remove ${n} from the ${dfs?"stack":"queue"}.`,n);const neighbors=networkEdges.flatMap(e=>e.from===n?[e.to]:e.to===n?[e.from]:[]).sort();if(dfs)neighbors.reverse();for(const m of neighbors){if(discovered.has(m))continue;discovered.add(m);pending.push(m);shot("Discover "+m,`Add ${m} once; mark it discovered immediately.`,n)}}shot("Traversal complete","Every reachable vertex has been visited exactly once.");return variant(dfs?"Depth-first search":"Breadth-first search",f,"O(V + E)","O(V)",visited.join(" → "));
}
export const routeNodes:Node[]=[{id:"S",x:55,y:200},{id:"A",x:180,y:200},{id:"B",x:180,y:48},{id:"C",x:305,y:200},{id:"D",x:305,y:124},{id:"E",x:430,y:200},{id:"F",x:430,y:48},{id:"G",x:555,y:200},{id:"H",x:305,y:276},{id:"I",x:555,y:48}];
export const routeEdges:Edge[]=[["S","A",1],["S","B",3],["S","H",4],["A","C",1],["A","D",2],["B","D",2],["B","F",2],["D","F",2],["D","C",1],["C","E",1],["C","H",1],["H","E",2],["E","G",1],["E","I",3],["F","I",1],["I","G",2]].map(([from,to,weight])=>({from:String(from),to:String(to),weight:Number(weight)}));
export function routeTrace(astar:boolean){
 const dist:Record<string,number>=Object.fromEntries(routeNodes.map(n=>[n.id,Infinity])),parent:Record<string,string>={},closed:string[]=[],open=new Set(["S"]),f:Frame[]=[];dist.S=0;
 const h=(id:string)=>{const n=routeNodes.find(x=>x.id===id)!;return Math.abs(555-n.x)/125+Math.abs(200-n.y)/76};
 const score=(n:string)=>dist[n]+(astar?h(n):0);let active:string|undefined;
 const shot=(t:string,d:string,path?:string[])=>f.push(frame(t,d,[row("Frontier (next priority first)",[...open].sort((a,b)=>score(a)-score(b)||(astar?h(a)-h(b):0)).map(n=>`${n}: ${score(n)}`))],[`Expanded: ${closed.length}`,`Goal cost: ${Number.isFinite(dist.G)?dist.G:"∞"}`,astar?"Priority = g + h":"Priority = g"],{nodes:routeNodes,edges:routeEdges,active,visited:[...closed],frontier:[...open],path,labels:Object.fromEntries(routeNodes.map(n=>[n.id,Number.isFinite(dist[n.id])?(astar?`g:${dist[n.id]} h:${h(n.id)}`:`g:${dist[n.id]}`):"∞"]))}));
 shot("Plan a route from S to G",astar?"A* estimates remaining distance using Manhattan distance.":"Dijkstra starts by considering the cheapest known path from S.");
 while(open.size){const n=[...open].sort((a,b)=>score(a)-score(b)||(astar?h(a)-h(b):0)||a.localeCompare(b))[0];open.delete(n);closed.push(n);active=n;shot("Expand "+n,`Choose ${n} with minimum ${astar?"g + h":"g"} = ${score(n)}.`);if(n==="G")break;
 for(const e of routeEdges){const m=e.from===n?e.to:e.to===n?e.from:null;if(!m||closed.includes(m))continue;const cost=dist[n]+e.weight!;if(cost<dist[m]){dist[m]=cost;parent[m]=n;open.add(m);shot("Relax edge "+n+" → "+m,`New best known cost to ${m}: ${dist[n]} + ${e.weight} = ${cost}.`)}}}
 const path=["G"];while(path[0]!=="S"&&parent[path[0]])path.unshift(parent[path[0]]);active=undefined;shot("Shortest path found",`Both algorithms find a path of cost ${dist.G}. This run expanded ${closed.length} vertices (including the goal).`,path);
 return {variant:variant(astar?"A* search":"Dijkstra",f,"O((V + E) log V) with a heap","O(V + E) including graph",path.join(" → ")+` · cost ${dist.G}`),cost:dist.G,path,expanded:closed.length};
}
function coin(){
 const coins=[1,3,4],dp=[0,...Array(6).fill(Infinity)],f:Frame[]=[];
 const shot=(t:string,d:string,i:number)=>f.push(frame(t,d,[row("Minimum coins for each amount",dp.map(v=>Number.isFinite(v)?v:"∞"),[i],all(dp.length).filter(j=>j<i)),row("Coin choices",coins)],[`Target = 6`]));
 shot("Base case","Zero coins make amount zero; all other states begin unreachable.",0);
 for(let i=1;i<=6;i++){for(const c of coins){if(c>i)continue;const candidate=dp[i-c]+1;if(candidate<dp[i]){dp[i]=candidate;shot("Improve a subproblem",`dp[${i}] = 1 + dp[${i-c}] = ${candidate}, using coin ${c}.`,i)}}}
 shot("Optimal answer","Two 3-value coins make 6. Greedy 4 + 1 + 1 would use three coins.",6);return variant("Bottom-up coin change",f,"O(amount × coins)","O(amount)",String(dp[6]));
}
function subsets(){
 const a=[1,2,3],selected:number[]=[],results:string[]=[],f:Frame[]=[];
 const shot=(t:string,d:string,i:number)=>f.push(frame(t,d,[row("Choices",a,[i]),row("Current subset",selected),row("Subsets found",results)]));
 function visit(i:number){if(i===a.length){results.push(selected.length?selected.join(","):"∅");shot("Record a subset","At a leaf, save a copy of the current selection.",-1);return}selected.push(a[i]);shot("Include "+a[i],"Explore the branch with this value included.",i);visit(i+1);selected.pop();shot("Undo the choice","Backtrack; remove the last choice before exploring the other branch.",i);shot("Exclude "+a[i],"Continue without the current value.",i);visit(i+1)}
 shot("Decision tree","At each index: include or exclude.",0);visit(0);shot("All subsets found","Three binary choices create 2³ = 8 subsets.",-1);return variant("Include / exclude",f,"O(n × 2ⁿ) including copying","O(n) auxiliary; O(n × 2ⁿ) output",String(results.length)+" subsets");
}
function dsu(){
 const p=all(6),sizes=Array(6).fill(1),f:Frame[]=[];let components=6;
 const shot=(t:string,d:string,active:number[]=[])=>f.push(frame(t,d,[row("Parent",p,active),row("Size at roots",sizes.map((s,i)=>p[i]===i?s:"—"),active)],[`Components = ${components}`],{nodes:p.map((_,i)=>({id:String(i),x:55+100*i,y: p[i]===i?75:205})),edges:p.flatMap((v,i)=>v!==i?[{from:String(i),to:String(v),directed:true}]:[]),active:active.length?String(active[0]):undefined}));
 function find(x:number):number{if(p[x]!==x)p[x]=find(p[x]);return p[x]}
 shot("Each element is its own group","Every parent starts at itself.");
 for(const [a,b] of [[0,1],[2,3],[1,2],[4,5],[3,5]]){let x=find(a),y=find(b);shot("Find roots",`Find(${a}) = ${x}; find(${b}) = ${y}. Path compression shortens parent chains.`,[a,b]);if(x===y)continue;if(sizes[x]<sizes[y])[x,y]=[y,x];p[y]=x;sizes[x]+=sizes[y];components--;shot("Union by size",`Attach root ${y} to root ${x} and update its size.`,[x,y])}
 for(let i=0;i<p.length;i++)find(i);shot("Compress all paths","All six elements now belong to one component.");return variant("Union-find",f,"Amortized O(α(n)) per operation","O(n)",String(components)+" component");
}
function heap(){
 const a:number[]=[],f:Frame[]=[];
 const shot=(t:string,d:string,i:number[]=[])=>
 f.push(frame(t,d,[row("Heap array",a,i)],a.length?[`Root (minimum) = ${a[0]}`]:undefined,{nodes:a.map((v,k)=>({id:String(k),label:String(v),x:[305,155,455,80,230][k],y:[52,150,150,248,248][k]})),edges:a.flatMap((_,k)=>k?[{from:String(Math.floor((k-1)/2)),to:String(k)}]:[]),active:i.length?String(i[0]):undefined}));
 shot("Empty heap","A min heap keeps every parent no larger than its children.");
 for(const v of [7,3,5,1,4]){a.push(v);let i=a.length-1;shot("Insert "+v,"Append at the next available position.",[i]);while(i>0){const p=Math.floor((i-1)/2);if(a[p]<=a[i])break;[a[p],a[i]]=[a[i],a[p]];shot("Sift up","Swap with the parent to restore the min-heap rule.",[p,i]);i=p}}
 shot("Heap ready","Only parent-child order is required. The entire array need not be sorted.");return variant("Min-heap insertion",f,"O(log n) insert; O(1) peek","O(n)","Minimum = "+a[0]);
}
function xor(){
 const a=[4,1,2,1,2],f:Frame[]=[];let x=0;const bits=(v:number)=>v.toString(2).padStart(3,"0").split("");
 f.push(frame("Start at zero","XOR cancels equal values: x XOR x = 0 and x XOR 0 = x.",[row("Array",a),row("Accumulator bits",bits(x))]));
 a.forEach((v,i)=>{const prev=x;x^=v;f.push(frame("XOR the next value",`${prev} XOR ${v} = ${x}.`,[row("Array",a,[i],all(i)),row("Previous bits",bits(prev)),row("Value bits",bits(v)),row("Result bits",bits(x),[],[0,1,2])]))});
 f.push(frame("Only the unique value remains","The pairs of 1 and 2 cancel; 4 remains.",[row("Result",[x],[],[0])]));return variant("XOR cancellation",f,"O(n)","O(1)",String(x));
}
function kmp(){
 const a="ababaca".split(""),lps=Array(a.length).fill(0),f:Frame[]=[];let i=1,len=0;
 const shot=(t:string,d:string)=>f.push(frame(t,d,[row("Pattern",a,[len,i]),row("LPS table",lps,[i],all(a.length).filter(j=>j<i))],[`i = ${i}`,`matched prefix length = ${len}`]));
 shot("Longest proper prefix / suffix","LPS[0] = 0; compare the current character with the next prefix character.");
 while(i<a.length){if(a[i]===a[len]){len++;lps[i]=len;shot("Extend matching prefix",`LPS[${i}] = ${len}.`);i++}else if(len){const prev=len;len=lps[len-1];shot("Fallback without restarting",`Mismatch: reduce prefix length from ${prev} to ${len} using the LPS table.`)}else{lps[i]=0;shot("No prefix matches",`LPS[${i}] = 0; advance i.`);i++}}
 f.push(frame("LPS ready","Use these prefix lengths to skip redundant comparisons during KMP search.",[row("Pattern",a),row("LPS table",lps,[],all(a.length))]));return variant("KMP prefix table",f,"O(m) build; O(n + m) search","O(m)",lps.join(", "));
}
function topo(){
 const nodes:Node[]=[{id:"A",x:160,y:55},{id:"B",x:440,y:55},{id:"C",x:160,y:170},{id:"D",x:440,y:170},{id:"E",x:300,y:285}],edges:Edge[]=[["A","C"],["A","D"],["B","D"],["C","E"],["D","E"]].map(([from,to])=>({from,to,directed:true})),degree:Record<string,number>={A:0,B:0,C:1,D:2,E:2},q=["A","B"],out:string[]=[],f:Frame[]=[];
 const shot=(t:string,d:string,active?:string)=>f.push(frame(t,d,[row("Zero-indegree queue",q),row("Topological order",out,[],all(out.length))],undefined,{nodes,edges,active,visited:[...out],frontier:[...q],labels:Object.fromEntries(Object.entries(degree).map(([k,v])=>[k,"in: "+v]))}));
 shot("Find tasks with no prerequisites","Only vertices with indegree zero may be removed.");
 while(q.length){const n=q.shift()!;out.push(n);shot("Complete task "+n,"Add it to the ordering.",n);for(const e of edges.filter(e=>e.from===n)){degree[e.to]--;if(degree[e.to]===0)q.push(e.to);shot("Release prerequisite",`${e.to} has ${degree[e.to]} prerequisites remaining.`,n)}}shot("Valid order","Every dependency comes before the task that needs it.");return variant("Kahn's algorithm",f,"O(V + E)","O(V + E) including graph",out.join(" → "));
}
export const LESSONS:Lesson[]=[
 lesson("bubble","Bubble Sort","Sorting","Foundation","Watch adjacent values swap until the array is sorted.","A gentle introduction to comparisons, swaps and loop invariants.","After a complete pass, the largest remaining value is fixed at the right.","Do not compare beyond the unsorted boundary.",[bubble()],"Sorting & intervals","Bubble sort","What is guaranteed after the first complete pass?",["The entire array is sorted","The largest value is at the end","The smallest value is at the end"],1,"Every adjacent swap pushes a larger value to the right, so the largest reaches the end."),
 lesson("routes","Dijkstra vs A*","Graphs","Advanced","Explore the same weighted map with two shortest-path strategies.","Understand priority queues, relaxation and how a useful heuristic guides search.","Dijkstra prioritizes g; A* prioritizes g + h with a consistent heuristic.","A* does not always expand fewer nodes; choose a valid heuristic and nonnegative weights.",[routeTrace(false).variant,routeTrace(true).variant],"Graphs","Shortest path","What does h estimate in A*?",["Cost already traveled","Remaining cost to the goal","Number of vertices visited"],1,"g measures known travel cost; h estimates remaining cost. In this map Manhattan distance is consistent."),
 lesson("binary","Binary Search","Searching","Foundation","Shrink a sorted search space by half at every check.","Useful for sorted arrays and monotonic answer spaces.","Keep the target inside the remaining search interval.","After eliminating mid, update left = mid + 1 or right = mid − 1.",[binary()],"Binary search",undefined,"When the middle value is smaller than the target, where should you look?",["Right half","Left half","Restart from index 0"],0,"Sorted order means all values at or before mid are too small."),
 lesson("window","Sliding Window","Arrays & strings","Intermediate","Grow and shrink a window without recomputing its sum.","Recognize contiguous subarray and substring patterns.","Expand to find validity; shrink to improve the answer when monotonicity allows.","This minimum-sum window relies on positive values; negative numbers may break it.",[windowTrace()],"Sliding window",undefined,"When the current sum reaches the target, what comes next?",["Reset the whole array","Record length and shrink from the left","Ignore the valid window"],1,"Shrinking a valid window tests whether a shorter valid answer exists."),
 lesson("merge","Merge Sort","Sorting","Intermediate","Split, solve and merge the sorted halves.","Learn divide-and-conquer and stable sorting.","Merge by repeatedly taking the smaller front value.","Do not forget leftover elements after one half becomes empty.",[merge()],"Sorting & intervals","Merge sort","Why is merging two sorted halves linear?",["Each element is consumed once","Every pair is compared","The halves must be sorted again"],0,"Two advancing pointers consume each element exactly once."),
 lesson("pointers","Two Pointers","Arrays & strings","Foundation","Find a target sum using opposite ends of a sorted array.","Avoid nested loops when movement can rule out candidates.","If sum is too small move left up; if too large move right down.","This direction rule depends on sorted input.",[pointers()],"Two pointers",undefined,"If the sum is too large, which pointer moves?",["Left pointer to the right","Right pointer to the left","Both pointers randomly"],1,"The right pointer moves to a smaller value, lowering the sum."),
 lesson("prefix","Prefix Sums","Arrays & strings","Foundation","Build cumulative sums and answer ranges instantly.","Turn repeated range sums into constant-time queries.","With an empty prefix P[0], sum(L…R) = P[R+1] − P[L].","Mixing prefix and array indices causes off-by-one errors.",[prefix()],"Prefix sums",undefined,"For inclusive indices 1…3, which expression is correct?",["P[3] − P[1]","P[4] − P[1]","P[4] − P[0]"],1,"P[4] includes the first four elements; subtract the first one."),
 lesson("stack","Monotonic Stack","Data structures","Advanced","Resolve next-warmer-day queries using a decreasing stack.","Find next greater or smaller values efficiently.","Pop indices that the current value resolves; push the current index.","Store indices, not just values, when distances are needed.",[mono()],"Stack & queue","Monotonic stack","Why store indices for daily temperatures?",["To calculate the waiting distance","To sort all temperatures","To use more memory"],0,"The distance is current index minus the resolved index."),
 lesson("linked","Reverse a Linked List","Data structures","Intermediate","Reverse pointers one at a time without losing the remaining list.","Build confidence working with prev, curr and next.","Save next, reverse curr.next, advance prev and curr.","Never overwrite curr.next before saving it.",[linked()],"Linked lists",undefined,"What must you save before reversing curr.next?",["The list length","The original next pointer","The last node's value"],1,"Otherwise the unprocessed remainder may become unreachable."),
 lesson("traversal","BFS vs DFS","Graphs","Intermediate","Compare breadth-first layers with depth-first exploration.","Choose a traversal based on the problem structure.","BFS uses a queue; DFS uses a stack or recursion.","Track discovered vertices to prevent repeated visits.",[traversal(false),traversal(true)],"Graphs","DFS / BFS","Which gives shortest paths by edge count on an unweighted graph?",["DFS","BFS","Either, always"],1,"BFS visits vertices in nondecreasing distance from the source."),
 lesson("dp","Dynamic Programming","Dynamic programming","Advanced","Build a minimum-coin answer from smaller solved states.","Understand state definitions, transitions and base cases.","dp[x] = min(1 + dp[x − coin]) for usable coins.","Greedy is not valid for every coin system.",[coin()],"Dynamic programming",undefined,"Why initialize dp[0] to zero?",["Zero coins are needed for amount zero","It means every amount is reachable","It excludes coin 1"],0,"The zero state is a valid starting subproblem."),
 lesson("backtracking","Backtracking","Recursion","Intermediate","Explore include/exclude decisions and undo each choice.","Learn how to search decision trees without stale state.","Choose → explore → undo → explore alternatives.","Save a copy at a completed choice, not the changing working list.",[subsets()],"Recursion & backtracking",undefined,"What should happen after the include branch returns?",["Keep the last chosen value","Undo the choice before exploring exclude","End all recursion"],1,"Undoing restores the state for the next branch."),
 lesson("dsu","Disjoint Set Union","Graphs","Advanced","Connect components with union by size and path compression.","Useful for connectivity and Kruskal's MST.","Find both roots; attach the smaller group to the larger.","Compare roots, not arbitrary immediate parents.",[dsu()],"Graphs","Disjoint-set union","What does path compression change?",["The group membership","Parent links toward the root","The input edges"],1,"It makes future finds faster without changing the partition."),
 lesson("heap","Min Heap & Priority Queue","Data structures","Intermediate","Insert values and watch the heap restore its order.","Efficient minimums, top-k and priority-based search.","Every parent is no greater than its children in a min heap.","A heap is not a fully sorted array.",[heap()],"Heap & priority queue",undefined,"Where is the minimum in a min heap?",["Any leaf","The root","Always the last index"],1,"The heap property makes the root no larger than any descendant."),
 lesson("xor","Bit Manipulation · XOR","Bits","Foundation","See equal pairs cancel bit by bit.","Recognize uniqueness, parity and prefix-XOR patterns.","x XOR x = 0; x XOR 0 = x; order does not matter.","The single-number cancellation trick assumes the other numbers occur in pairs.",[xor()],"Bit manipulation",undefined,"What is 7 XOR 7?",["7","14","0"],2,"Each pair of equal bits XORs to zero."),
 lesson("kmp","KMP String Matching","Arrays & strings","Advanced","Build the prefix table that avoids restarting a string search.","Translate repeated prefixes into efficient matching.","LPS stores the longest proper prefix that is also a suffix.","On a mismatch with len > 0, fall back to LPS[len − 1] before advancing i.",[kmp()],"Strings","String matching","What makes a prefix proper?",["It must equal the full string","It is shorter than the full string","It must contain a unique character"],1,"A proper prefix excludes the entire string."),
 lesson("topo","Topological Sort","Graphs","Advanced","Release tasks when all their prerequisites are complete.","Order dependencies in directed acyclic graphs.","Kahn's algorithm starts with all indegree-zero vertices.","If fewer than V vertices are processed, a directed cycle prevents a full order.",[topo()],"Graphs","Topological sort","Which vertices enter Kahn's queue?",["Vertices with indegree zero","Vertices with maximum indegree","All vertices at once"],0,"Indegree zero means no remaining prerequisites.")
];
