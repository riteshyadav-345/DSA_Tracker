import { z } from "zod";
import { CATALOG_VERSION, EXTRA_PROBLEMS, EXTRA_TOPICS, ORIGINAL_GFG, GFG_URL } from "./catalog";
import { EXPANSION_PROBLEMS } from "./catalog-expansion";

export const STATUSES = ["Not started", "In progress", "Solved"] as const;
export const LEVELS = ["Easy", "Medium", "Hard"] as const;
export const MISTAKES = ["Bounds", "Indexing", "Initialization", "Off-by-one", "Edge cases", "Overflow", "Time complexity", "Pointer / null", "Logic", "Other"] as const;
export const CONFIDENCES = ["Not rated", "Need help", "Partially understood", "Solved independently", "Mastered"] as const;
export type Confidence = typeof CONFIDENCES[number];
const learningSchema = z.object({
  confidence:z.enum(CONFIDENCES).default("Not rated"),
  bookmarked:z.boolean().default(false),
  solvedOn:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).default(""),
  reviewStage:z.number().int().min(0).max(4).default(0),
  patterns:z.array(z.string().trim().min(1).max(50)).max(12).default([]),
  complexityTime:z.string().max(100).default(""),
  complexitySpace:z.string().max(100).default(""),
  edgeCases:z.string().max(4000).default(""),
  code:z.string().max(12000).default(""),
});
export const defaultLearning=()=>learningSchema.parse({});
const activitySchema=z.object({id:z.string().min(1).max(100),problemId:z.string().min(1).max(100),kind:z.enum(["solve","review","attempt"]),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),minutes:z.number().int().min(0).max(1440).default(0)});
export type Activity=z.infer<typeof activitySchema>;
const settingsSchema=z.object({dailyGoal:z.number().int().min(1).max(25).default(3),theme:z.enum(["light","dark"]).default("light")});
export const problemSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(150),
  topic: z.string().trim().min(1).max(60),
  level: z.enum(LEVELS),
  status: z.enum(STATUSES),
  link: z.string().max(500).refine(s => !s || /^https?:\/\//i.test(s)),
  gfgLink: z.string().max(500).refine(s => !s || /^https?:\/\//i.test(s)).default(""),
  notes: z.string().max(4000),
  revise: z.boolean(),
  reviewDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
  updatedAt: z.string().max(40),
  learning:learningSchema.default(defaultLearning),
});
export const mistakeSchema = z.object({
  id: z.string().min(1).max(100),
  problemId: z.string().min(1).max(100),
  category: z.enum(MISTAKES),
  note: z.string().trim().min(1).max(2000),
  fix: z.string().max(2000),
  date: z.string().max(40),
});
export const trackerSchema = z.object({
  catalogVersion: z.number().int().min(1).max(CATALOG_VERSION).default(1),
  topics: z.array(z.string().trim().min(1).max(60)).min(1).max(100),
  problems: z.array(problemSchema).max(2000),
  mistakes: z.array(mistakeSchema).max(5000),
  activity:z.array(activitySchema).max(20000).default([]),
  settings:settingsSchema.default(()=>settingsSchema.parse({})),
}).superRefine((data, ctx) => {
  const topics = new Set(data.topics);
  const ids = new Set(data.problems.map(p => p.id));
  if (topics.size !== data.topics.length || ids.size !== data.problems.length || new Set(data.mistakes.map(m => m.id)).size !== data.mistakes.length || data.problems.some(p => !topics.has(p.topic)) || data.mistakes.some(m => !ids.has(m.problemId)) || new Set(data.activity.map(a=>a.id)).size!==data.activity.length || data.activity.some(a=>!ids.has(a.problemId))) {
    ctx.addIssue({ code: "custom", message: "Invalid or duplicate records" });
  }
});
export type Tracker = z.infer<typeof trackerSchema>;
export type Problem = z.infer<typeof problemSchema>;
export type Mistake = z.infer<typeof mistakeSchema>;
export type Category = typeof MISTAKES[number];
export const TOPICS = ["Arrays", "Strings", "Binary search", "Sliding window", "Prefix sums", "Matrix", "Bit manipulation", "Linked lists", "Trees", "Graphs", "Greedy", "Dynamic programming", "Stack & queue", "Recursion & backtracking"];
const seeds: [string,string,Problem["level"],string][] = [
  ["Two Sum","Arrays","Easy","two-sum"],
  ["Product of Array Except Self","Arrays","Medium","product-of-array-except-self"],
  ["Maximum Subarray","Arrays","Medium","maximum-subarray"],
  ["Reverse Words in a String","Strings","Medium","reverse-words-in-a-string"],
  ["Group Anagrams","Strings","Medium","group-anagrams"],
  ["String Compression","Strings","Medium","string-compression"],
  ["Binary Search","Binary search","Easy","binary-search"],
  ["Search Insert Position","Binary search","Easy","search-insert-position"],
  ["Minimum Size Subarray Sum","Sliding window","Medium","minimum-size-subarray-sum"],
  ["Longest Substring Without Repeating Characters","Sliding window","Medium","longest-substring-without-repeating-characters"],
  ["Left and Right Sum Differences","Prefix sums","Easy","left-and-right-sum-differences"],
  ["Sum of Absolute Differences in a Sorted Array","Prefix sums","Medium","sum-of-absolute-differences-in-a-sorted-array"],
  ["Set Matrix Zeroes","Matrix","Medium","set-matrix-zeroes"],
  ["Sort the Matrix Diagonally","Matrix","Medium","sort-the-matrix-diagonally"],
  ["Single Number II","Bit manipulation","Medium","single-number-ii"],
  ["Find the Original Array of Prefix Xor","Bit manipulation","Medium","find-the-original-array-of-prefix-xor"],
  ["Remove Duplicates from Sorted List","Linked lists","Easy","remove-duplicates-from-sorted-list"],
  ["Split Linked List in Parts","Linked lists","Medium","split-linked-list-in-parts"],
  ["Maximum Depth of Binary Tree","Trees","Easy","maximum-depth-of-binary-tree"],
  ["Number of Islands","Graphs","Medium","number-of-islands"],
  ["DI String Match","Greedy","Easy","di-string-match"],
  ["Candy","Greedy","Hard","candy"],
  ["Climbing Stairs","Dynamic programming","Easy","climbing-stairs"],
  ["Valid Parentheses","Stack & queue","Easy","valid-parentheses"],
  ["Subsets","Recursion & backtracking","Medium","subsets"],
];
const makeLink = (slug:string) => "https://leetcode.com/problems/"+slug+"/";
function makeProblem(id:string, name:string, topic:string, level:Problem["level"], slug:string, gfgSlug?:string):Problem {
  return {id,name,topic,level,status:"Not started",link:slug?makeLink(slug):"",gfgLink:gfgSlug?GFG_URL(gfgSlug):"",notes:"",revise:false,reviewDate:"",updatedAt:"",learning:defaultLearning()};
}
function extraProblems(): Problem[] {
  return EXTRA_PROBLEMS.map(([name,topic,level,slug,gfgSlug])=>makeProblem("lc-"+slug,name,topic,level,slug,gfgSlug));
}
function expansionProblems(): Problem[] {
  return EXPANSION_PROBLEMS.map(([name,topic,level,platform,slug])=>platform==="lc"
    ? makeProblem("lc-"+slug,name,topic,level,slug)
    : makeProblem("gfg-"+slug.split("/")[0],name,topic,level,"",slug));
}
export function initialTracker(): Tracker {
  return {catalogVersion:CATALOG_VERSION,topics:[...TOPICS,...EXTRA_TOPICS], problems:[...seeds.map(([name,topic,level,slug],i)=>makeProblem("starter-"+(i+1),name,topic,level,slug,ORIGINAL_GFG[slug])),...extraProblems(),...expansionProblems()],mistakes:[],activity:[],settings:settingsSchema.parse({})};
}
export function lcSlug(url:string):string|null {
  try {const u=new URL(url);return /^(www\.)?leetcode\.com$/i.test(u.hostname)?u.pathname.match(/^\/problems\/([^/]+)/)?.[1]||null:null;} catch {return null;}
}
// Versioned, additive catalog upgrades. Preserve existing records and IDs,
// including user-deleted earlier catalog entries (never reinsert a prior batch).
export function gfgSlug(url:string):string|null {
  try {const u=new URL(url);return /^(www\.)?geeksforgeeks\.org$/i.test(u.hostname)?u.pathname.match(/^\/problems\/([^/]+)/)?.[1]||null:null;} catch {return null;}
}
export function upgradeTracker(data:Tracker):Tracker {
  if(data.catalogVersion>=CATALOG_VERSION) return data;
  const topics=[...data.topics];
  const actualTopic=(wanted:string)=>{
    const found=topics.find(t=>t.toLowerCase()===wanted.toLowerCase());
    if(found)return found;
    topics.push(wanted);return wanted;
  };
  // v1 -> v2 includes the original migration of six topics and GFG counterparts.
  if(data.catalogVersion<2) EXTRA_TOPICS.forEach(actualTopic);
  const gfgForSlug = new Map<string,string>();
  if(data.catalogVersion<2) {
    Object.entries(ORIGINAL_GFG).forEach(([k,v])=>gfgForSlug.set(k,GFG_URL(v)));
    EXTRA_PROBLEMS.forEach(([, , ,slug,gfgSlug])=>{if(gfgSlug)gfgForSlug.set(slug,GFG_URL(gfgSlug));});
  }
  const problems=data.problems.map(p=>{
    const slug=lcSlug(p.link);
    return !p.gfgLink&&slug&&gfgForSlug.has(slug)?{...p,gfgLink:gfgForSlug.get(slug)!}:p;
  });
  const usedIds=new Set(problems.map(p=>p.id));
  const existingLc=new Set(problems.map(p=>lcSlug(p.link)).filter(Boolean));
  const existingGfg=new Set(problems.flatMap(p=>[gfgSlug(p.gfgLink),gfgSlug(p.link)]).filter(Boolean));
  const existingNames=new Set(problems.map(p=>p.name.trim().toLowerCase()));
  const additions=[...(data.catalogVersion<2?extraProblems():[]),...(data.catalogVersion<3?expansionProblems():[])];
  for(const p of additions){
    const lc=lcSlug(p.link),gfg=gfgSlug(p.gfgLink);
    if(usedIds.has(p.id)||(lc&&existingLc.has(lc))||(!lc&&gfg&&existingGfg.has(gfg))||existingNames.has(p.name.trim().toLowerCase()))continue;
    // A user's own GFG-only entry may already match a new LC problem by title.
    // Keep the user's original row rather than erasing their practice history.
    problems.push({...p,topic:actualTopic(p.topic)});
    usedIds.add(p.id);if(lc)existingLc.add(lc);if(gfg)existingGfg.add(gfg);existingNames.add(p.name.trim().toLowerCase());
  }
  return {...data,catalogVersion:CATALOG_VERSION,topics,problems};
}
export function localDate(d = new Date()) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function nextDate(days = 3) {const d=new Date();d.setDate(d.getDate()+days);return localDate(d);}
export function queued(p:Problem) {return p.revise || !!p.reviewDate;}
export function due(p:Problem, today=localDate()) {return queued(p) && (!p.reviewDate || p.reviewDate<=today);}
export function counts(data: Tracker) {
  return {total:data.problems.length,solved:data.problems.filter(p=>p.status==="Solved").length,active:data.problems.filter(p=>p.status==="In progress").length,revise:data.problems.filter(queued).length,due:data.problems.filter(p=>due(p)).length};
}
