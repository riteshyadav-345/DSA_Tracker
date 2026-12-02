import type { Problem, Tracker, Activity, Confidence } from "./tracker";
import { localDate, due, lcSlug, gfgSlug } from "./tracker";

export const INTERVALS=[1,3,7,15,30] as const;
export const ROADMAP = [
  {name:"Foundations",desc:"Build fluency with indexing, data access and complexity.",topics:["Arrays","Strings","Math & number theory","Hashing"]},
  {name:"Search & array patterns",desc:"Learn reusable techniques for linear scans and sorted search.",topics:["Two pointers","Prefix sums","Sliding window","Binary search","Sorting & intervals","Matrix","Bit manipulation"]},
  {name:"Core data structures",desc:"Practice traversal, state and ordering.",topics:["Linked lists","Stack & queue","Trees","Heap & priority queue","Tries"]},
  {name:"Advanced problem solving",desc:"Combine recursion, state transitions and graph exploration.",topics:["Recursion & backtracking","Greedy","Graphs","Dynamic programming"]},
];
export const TOPIC_PATTERNS:Record<string,string[]> = {
  Arrays:["Array traversal"], Strings:["String manipulation"], "Binary search":["Binary search"], "Sliding window":["Sliding window"], "Prefix sums":["Prefix sum"], Matrix:["Matrix traversal"], "Bit manipulation":["Bitwise operations"], "Linked lists":["Pointer manipulation"], Trees:["Tree traversal"], Graphs:["Graph traversal"], Greedy:["Greedy"], "Dynamic programming":["Dynamic programming"], "Stack & queue":["Stack / queue"], "Recursion & backtracking":["Backtracking"], Hashing:["Hash map / set"], "Two pointers":["Two pointers"], "Sorting & intervals":["Sorting / intervals"], "Heap & priority queue":["Heap"], Tries:["Trie"], "Math & number theory":["Math"],
};
const specific:Record<string,string[]> = {
  // Binary search on a monotonic answer space.
  "minimum-number-of-days-to-make-m-bouquets":["Binary search on answer"],
  "find-the-smallest-divisor-given-a-threshold":["Binary search on answer"],
  "magnetic-force-between-two-balls":["Binary search on answer"],
  "minimum-limit-of-balls-in-a-bag":["Binary search on answer"],
  "maximum-running-time-of-n-computers":["Binary search on answer"],
  "minimized-maximum-of-products-distributed-to-any-store":["Binary search on answer"],
  "kth-smallest-number-in-multiplication-table":["Binary search on answer"],
  "aggressive-cows":["Binary search on answer"],
  "floor-in-a-sorted-array-1587115620":["Binary search"],
  "ceil-in-a-sorted-array":["Binary search"],
  "k-th-element-of-two-sorted-array1317":["Binary search"],
  "maximum-points-you-can-obtain-from-cards":["Sliding window"],
  "binary-subarrays-with-sum":["Prefix sum","Sliding window"],
  "count-number-of-nice-subarrays":["Prefix sum","Sliding window"],
  "subarrays-with-k-different-integers":["Sliding window","Hash map / set"],
  "longest-k-unique-characters-substring0853":["Sliding window","Hash map / set"],
  "subarray-sums-divisible-by-k":["Prefix sum","Hash map / set"],
  "shortest-subarray-with-sum-at-least-k":["Prefix sum","Monotonic queue"],
  "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit":["Monotonic queue","Sliding window"],
  "sum-of-subarray-minimums":["Monotonic stack"],
  "sum-of-subarray-ranges":["Monotonic stack"],
  "remove-k-digits":["Monotonic stack"],
  "132-pattern":["Monotonic stack"],
  "maximal-rectangle":["Monotonic stack"],
  "count-of-smaller-numbers-after-self":["Merge sort","Divide and conquer"],
  "reverse-pairs":["Merge sort","Divide and conquer"],
  "inversion-of-array-1587115620":["Merge sort","Divide and conquer"],
  "merge-sort":["Merge sort","Divide and conquer"],
  "quick-sort":["Quick sort","Divide and conquer"],
  "selection-sort":["Selection sort"],
  "bubble-sort":["Bubble sort"],
  "insertion-sort":["Insertion sort"],
  // Graph traversal, shortest paths, disjoint-set union and minimum spanning trees.
  "shortest-path-in-binary-matrix":["DFS / BFS","Shortest path"],
  "word-ladder-ii":["DFS / BFS","Shortest path"],
  "cheapest-flights-within-k-stops":["Shortest path"],
  "path-with-minimum-effort":["Shortest path","Heap"],
  "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance":["Shortest path"],
  "number-of-ways-to-arrive-at-destination":["Shortest path","Heap"],
  "implementing-dijkstra-set-1-adjacency-matrix":["Shortest path","Heap"],
  "distance-from-the-source-bellman-ford-algorithm":["Shortest path"],
  "implementing-floyd-warshall2042":["Shortest path"],
  "shortest-path-in-undirected-graph":["Topological sort","Shortest path"],
  "minimum-multiplications-to-reach-end":["DFS / BFS","Shortest path"],
  "minimum-spanning-tree":["Minimum spanning tree","Disjoint-set union"],
  "min-cost-to-connect-all-points":["Minimum spanning tree","Disjoint-set union"],
  "number-of-operations-to-make-network-connected":["Disjoint-set union"],
  "most-stones-removed-with-same-row-or-column":["Disjoint-set union"],
  "making-a-large-island":["Disjoint-set union","DFS / BFS"],
  "find-eventual-safe-states":["DFS / BFS","Topological sort"],
  "max-area-of-island":["DFS / BFS"],
  "number-of-closed-islands":["DFS / BFS"],
  "find-if-path-exists-in-graph":["DFS / BFS","Disjoint-set union"],
  "01-matrix":["DFS / BFS"],
  // BST, tree construction, memoization, and DP families.
  "search-in-a-binary-search-tree":["Binary search tree"],
  "insert-into-a-binary-search-tree":["Binary search tree"],
  "delete-node-in-a-bst":["Binary search tree"],
  "recover-binary-search-tree":["Binary search tree"],
  "kth-largest-element-in-bst":["Binary search tree"],
  "implementing-ceil-in-bst":["Binary search tree"],
  "lowest-common-ancestor-of-a-binary-search-tree":["Binary search tree"],
  "0-1-knapsack-problem0945":["Knapsack"],
  "partition-equal-subset-sum":["Knapsack"],
  "target-sum":["Knapsack"],
  "ones-and-zeroes":["Knapsack"],
  "last-stone-weight-ii":["Knapsack"],
  "rod-cutting0840":["Knapsack"],
  "burst-balloons":["Interval DP"],
  "matrix-chain-multiplication0303":["Interval DP"],
  "minimum-cost-to-cut-a-stick":["Interval DP"],
  "longest-common-substring1452":["String DP"],
  "longest-common-subsequence":["String DP"],
  "distinct-subsequences":["String DP"],
  "shortest-common-supersequence":["String DP"],
  "minimum-insertion-steps-to-make-a-string-palindrome":["String DP"],
  "regular-expression-matching":["String DP"],
  "wildcard-matching":["String DP"],
  "shortest-palindrome":["String matching"],
  "repeated-substring-pattern":["String matching"],
  "longest-happy-prefix":["String matching"],

  "two-sum":["Hash map / set"], "product-of-array-except-self":["Prefix sum"], "maximum-subarray":["Kadane's algorithm"], "maximum-sum-circular-subarray":["Kadane's algorithm"], "group-anagrams":["Hash map / set"], "longest-palindromic-substring":["Two pointers"], "palindromic-substrings":["Two pointers"], "subarray-sum-equals-k":["Prefix sum","Hash map / set"], "search-in-rotated-sorted-array":["Binary search"], "koko-eating-bananas":["Binary search on answer"], "capacity-to-ship-packages-within-d-days":["Binary search on answer"], "split-array-largest-sum":["Binary search on answer"], "linked-list-cycle":["Fast / slow pointers"], "linked-list-cycle-ii":["Fast / slow pointers"], "middle-of-the-linked-list":["Fast / slow pointers"], "merge-two-sorted-lists":["Two pointers"], "number-of-islands":["DFS / BFS"], "rotting-oranges":["DFS / BFS"], "course-schedule":["Topological sort"], "course-schedule-ii":["Topological sort"], "network-delay-time":["Shortest path","Heap"], "daily-temperatures":["Monotonic stack"], "largest-rectangle-in-histogram":["Monotonic stack"], "next-greater-element-i":["Monotonic stack"], "sliding-window-maximum":["Monotonic queue"], "longest-increasing-subsequence":["Dynamic programming","Binary search"], "coin-change":["Dynamic programming"], "combination-sum":["Backtracking"], "merge-intervals":["Sorting / intervals"], "insert-interval":["Sorting / intervals"],
};
export function patternsFor(p:Problem):string[] {
  const slug=lcSlug(p.link)||gfgSlug(p.gfgLink)||gfgSlug(p.link)||"";
  return [...new Set([...(TOPIC_PATTERNS[p.topic]||[p.topic]),...(specific[slug]||[]),...p.learning.patterns])];
}
export function shiftDate(date:string,days:number) {
  const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+days);return localDate(d);
}
export function eventFor(p:Problem,kind:Activity["kind"],date=localDate(),minutes=0):Activity {
  return {id:crypto.randomUUID(),problemId:p.id,kind,date,minutes};
}
export function applyProblemChange(data:Tracker,value:Problem,today=localDate()):Tracker {
  const previous=data.problems.find(p=>p.id===value.id);
  const justSolved=value.status==="Solved"&&previous?.status!=="Solved";
  const p={...value,learning:{...value.learning}};
  let activity=data.activity;
  if(justSolved){
    const firstRecordedSolve=!p.learning.solvedOn;
    if(firstRecordedSolve)p.learning.solvedOn=today;
    if(!p.reviewDate){p.revise=true;p.reviewDate=shiftDate(today,1);p.learning.reviewStage=0;}
    if(firstRecordedSolve&&!activity.some(a=>a.kind==="solve"&&a.problemId===p.id))activity=[...activity,eventFor(p,"solve",today)];
  }
  return {...data,activity,problems:previous?data.problems.map(q=>q.id===p.id?p:q):[...data.problems,p]};
}
export function completeReview(data:Tracker,p:Problem,confidence:Confidence,today=localDate()):Tracker {
  const needsHelp=confidence==="Need help"||confidence==="Partially understood";
  const stage=needsHelp?0:Math.min(INTERVALS.length-1,p.learning.reviewStage+1);
  const next={...p,revise:true,reviewDate:shiftDate(today,INTERVALS[stage]),updatedAt:new Date().toISOString(),learning:{...p.learning,reviewStage:stage,confidence}};
  return {...data,problems:data.problems.map(q=>q.id===p.id?next:q),activity:[...data.activity,eventFor(p,"review",today)]};
}
export function activityStats(data:Tracker,today=localDate()){
  const daily:Record<string,{solves:number;reviews:number;attempts:number;minutes:number}> = {};
  for(const a of data.activity){
    if(!daily[a.date])daily[a.date]={solves:0,reviews:0,attempts:0,minutes:0};
    const entry=daily[a.date];
    if(a.kind==="solve")entry.solves++;else if(a.kind==="review")entry.reviews++;else entry.attempts++;
    entry.minutes+=a.minutes;
  }
  const dates=Object.keys(daily).filter(d=>d<=today).sort();
  let longest=0,run=0,prev="";
  for(const d of dates){run=prev&&shiftDate(prev,1)===d?run+1:1;longest=Math.max(longest,run);prev=d;}
  let current=0;let d=daily[today]?today:shiftDate(today,-1);
  while(daily[d]){current++;d=shiftDate(d,-1);}
  return {daily,current,longest,todaySolves:daily[today]?.solves||0,weekly:Array.from({length:7},(_,i)=>{const date=shiftDate(today,i-6);return {date,...(daily[date]||{solves:0,reviews:0,attempts:0,minutes:0})};})};
}
export function topicStats(data:Tracker) {
  return data.topics.map(topic=>{
    const problems=data.problems.filter(p=>p.topic===topic),solved=problems.filter(p=>p.status==="Solved").length;
    const ids=new Set(problems.map(p=>p.id));
    const mistakes=data.mistakes.filter(m=>ids.has(m.problemId)).length;
    return {topic,total:problems.length,solved,mistakes,percent:problems.length?Math.round(solved/problems.length*100):0};
  });
}
export function recommended(data:Tracker,today=localDate()):Problem|undefined {
  const dueProblems=data.problems.filter(p=>due(p,today)).sort((a,b)=>data.mistakes.filter(m=>m.problemId===b.id).length-data.mistakes.filter(m=>m.problemId===a.id).length||a.reviewDate.localeCompare(b.reviewDate));
  if(dueProblems.length)return dueProblems[0];
  return dailyChallenge(data,today);
}
export function dailyChallenge(data:Tracker,today=localDate()):Problem|undefined{
  const candidates=data.problems.filter(p=>p.status!=="Solved");
  if(!candidates.length)return undefined;
  const topics=topicStats(data);
  const focus=topics.filter(t=>candidates.some(p=>p.topic===t.topic)).sort((a,b)=>b.mistakes-a.mistakes||a.percent-b.percent)[0];
  const all=candidates.filter(p=>p.topic===focus.topic);
  const easier=all.filter(p=>p.level!=="Hard");
  const pool=easier.length?easier:all;
  const seed=Number(today.replaceAll("-",""));
  return pool[seed%pool.length];
}
export const GUIDE:Record<string,string[]> = {
  "Shortest path":["Can edges have weights? Can any weight be negative?","Choose the correct shortest-path method for those conditions; define the distance and relaxation rule.","Check an unreachable vertex, repeated relaxations, and possible distance overflow."],
  "Disjoint-set union":["What objects belong to the same connected component?","Think about how to combine sets and how to find a representative efficiently.","Trace a repeated union and an isolated component."],
  "Minimum spanning tree":["What must be true of the selected edges to form a spanning tree?","Consider processing edges in increasing weight or expanding from a current tree.","Check disconnected graphs and cycles; distinguish a spanning tree from a shortest path."],
  "Binary search tree":["Which ordering property must hold at each node?","Use the ordering to decide which subtree to explore or how to restructure nodes.","Trace deletion or traversal at leaves, roots and single-child nodes."],
  "Knapsack":["What information describes the items considered and the remaining budget?","Decide whether each item can be taken once or repeatedly, and express the include/exclude transition.","Trace zero capacity, an oversized item and repeated items; check update order."],
  "Interval DP":["Can an answer over an interval be split into smaller intervals?","Identify possible split positions, base cases and the order of increasing interval lengths.","Trace an interval of length one and validate its boundary costs."],
  "String DP":["What do prefixes of the two strings tell you about the current state?","Consider how matching and mismatching characters change the recurrence.","Test empty prefixes, duplicate characters and index offsets."],
  "Monotonic stack":["Which nearest earlier or later positions matter?","Decide when to remove a stack item to keep values increasing or decreasing.","Trace equal values, boundaries and remaining stack elements."],
  "Monotonic queue":["Which values can never become the best candidate after a new element arrives?","Track candidates in order; remove expired indices from the front and dominated candidates from the back.","Check the first full window, duplicates and the final index."],
  "Divide and conquer":["Can you split the input into independent subproblems?","Explain what needs to be combined after recursive calls finish.","Trace the smallest subproblem and ensure that recursive calls strictly shrink."],
  "String matching":["What part of a previous pattern match can be reused after a mismatch?","Think about how to represent proper prefix/suffix matches rather than restarting entirely.","Trace overlapping matches and repeated characters."],

  "Array traversal":["What information do you need to keep while traversing each element?","Can you derive a running invariant or use a separate pass instead of nested loops?","Dry-run first, last and duplicate elements. Check whether an index or value is needed."],
  "Hash map / set":["Which information must be looked up repeatedly?","Could a frequency map or set replace a nested search? Decide what the key and value represent.","Trace a duplicate and a missing key; verify when to update the map."],
  "Sliding window":["Is the condition maintained over a contiguous range?","Define the window state and how adding or removing one element changes it. When should the left pointer advance?","Check the invariant after each shrink. Trace a one-element and whole-array window."],
  "Binary search":["What property of the search space is monotonic?","Choose whether the boundaries are inclusive. Ask which half can be safely discarded.","Trace an absent target, a singleton and the final two candidates."],
  "Binary search on answer":["Can you test whether a candidate answer is feasible?","Find lower and upper bounds and determine whether feasibility is monotonic.","Trace the smallest feasible and largest infeasible candidate; verify midpoint and overflow."],
  "Prefix sum":["Can a cumulative quantity help answer a range query?","Decide whether prefix includes the current element. Express the range in terms of two prefixes.","Test the first element, a range beginning at zero, and negative values when allowed."],
  "Two pointers":["Can two positions describe the remaining search space?","Which condition lets you move one pointer without skipping a valid answer?","Trace duplicates, equal pointers, and crossing pointers."],
  "Pointer manipulation":["Which connections must remain valid after each pointer move?","Keep a reference to the next node before changing links. Consider a dummy node.","Dry-run empty and one-node lists; guard null before dereferencing."],
  "Dynamic programming":["What state captures a smaller subproblem?","Define the recurrence, base cases and order. Ask which earlier states each transition needs.","Dry-run the smallest states and unreachable cases. Check whether memory can be reduced."],
  "Graph traversal":["How will you represent nodes and adjacency?","Decide between depth-first and breadth-first exploration. Define when a node becomes visited.","Trace disconnected components and cycles; avoid repeated visits."],
  "Tree traversal":["What does a recursive call need to return?","Choose preorder, inorder, postorder, or level order based on what must be known first.","Test an empty branch and a skewed tree; check the base case."],
  "Backtracking":["What choices are available at a single decision point?","Define the stopping condition and how to undo a choice before exploring the next branch.","Dry-run one successful and one invalid branch; check duplicate handling."],
  "Greedy":["What locally best choice might preserve an optimal result?","Try to justify the choice with an exchange argument, or find a counterexample.","Dry-run a case where choosing the largest or smallest immediately looks tempting but fails."],
  "Stack / queue":["What order must items be processed in?","Choose a stack or queue based on that order. Determine when items are removed.","Test an empty structure before popping and verify leftover entries."],
  "Bitwise operations":["What bit property or XOR identity could help?","Track a single bit position or use an invariant across the bitwise operation.","Trace zero and the sign bit; check shifts and integer widths."],
  "Matrix traversal":["Which row and column boundaries govern the operation?","Decide whether to traverse rows, columns, diagonals or layers; identify what changes per step.","Dry-run a non-square matrix and one-row/one-column cases."],
};
export function hintsFor(p:Problem) {
  const labels=patternsFor(p);const hints=[...labels].reverse().map(t=>GUIDE[t]).find(Boolean);
  return hints||["Restate the input, desired output and constraints in your own words.","Try a brute-force approach and identify repeated work or a useful invariant.","Dry-run a minimum case, an edge case and a worst-case input; estimate time and space."];
}
