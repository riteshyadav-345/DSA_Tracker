import assert from "node:assert/strict";
import { test } from "node:test";
import { initialTracker, trackerSchema, upgradeTracker } from "../lib/tracker";
import { activityStats, applyProblemChange, completeReview, dailyChallenge, eventFor, hintsFor, patternsFor, topicStats } from "../lib/practice";

test("v2 database records load without data loss or fabricated activities",()=>{
  const original=initialTracker();
  const {activity,settings,...old}=original;
  const legacy={...old,catalogVersion:2,problems:old.problems.slice(0,237).map(({learning,...p})=>p)};
  const p=legacy.problems[0];p.status="Solved";p.notes="my existing note";p.reviewDate="2026-12-05";p.revise=true;p.updatedAt="2026-11-30T00:00:00Z";
  const next=upgradeTracker(trackerSchema.parse(legacy));
  assert.equal(next.problems.length,initialTracker().problems.length);assert.equal(next.problems[0].status,"Solved");assert.equal(next.problems[0].notes,"my existing note");assert.equal(next.problems[0].reviewDate,"2026-12-05");assert.equal(next.problems[0].learning.confidence,"Not rated");assert.equal(next.activity.length,0);assert.equal(next.settings.dailyGoal,3);
});
test("solving schedules a 1-day review and logs a single new solve; note edits don't log activity",()=>{
  let data=initialTracker();const p=data.problems[0];
  data=applyProblemChange(data,{...p,status:"Solved",notes:"my explanation"},"2026-12-02");
  assert.equal(data.problems[0].reviewDate,"2026-12-03");
  assert.equal(data.problems[0].learning.solvedOn,"2026-12-02");
  assert.equal(data.activity.length,1);assert.equal(activityStats(data,"2026-12-02").todaySolves,1);
  data=applyProblemChange(data,{...data.problems[0],learning:{...data.problems[0].learning,bookmarked:true}},"2026-12-03");
  assert.equal(data.activity.length,1);assert.equal(data.problems[0].learning.bookmarked,true);
  assert.equal(data.problems[0].notes,"my explanation");
  assert.ok(trackerSchema.safeParse(data).success);
});
test("spaced repetition progresses with confident recall and resets for weak recall",()=>{
  let data=initialTracker();data=applyProblemChange(data,{...data.problems[0],status:"Solved"},"2026-12-02");
  data=completeReview(data,data.problems[0],"Solved independently","2026-12-03");
  assert.equal(data.problems[0].reviewDate,"2026-12-06");
  data=completeReview(data,data.problems[0],"Mastered","2026-12-06");
  assert.equal(data.problems[0].reviewDate,"2026-12-13");
  data=completeReview(data,data.problems[0],"Need help","2026-12-13");
  assert.equal(data.problems[0].reviewDate,"2026-12-14");assert.equal(data.problems[0].learning.reviewStage,0);
  assert.equal(data.activity.filter(a=>a.kind==="review").length,3);assert.ok(trackerSchema.safeParse(data).success);
});
test("streaks, weekly totals and challenge are based on real data",()=>{
  const data=initialTracker();const p=data.problems[0];
  data.activity=[eventFor(p,"attempt","2026-11-29",15),eventFor(p,"review","2026-11-30"),eventFor(p,"solve","2026-12-01")];
  const a=activityStats(data,"2026-12-02");assert.equal(a.current,3);assert.equal(a.longest,3);assert.equal(a.todaySolves,0);assert.equal(a.weekly.reduce((n,d)=>n+d.minutes,0),15);
  assert.equal(activityStats(data,"2026-12-03").current,0);
  assert.equal(dailyChallenge(data,"2026-12-02")?.status,"Not started");
  assert.equal(topicStats(data).reduce((sum,t)=>sum+t.total,0),data.problems.length);
});
test("pattern tags, progressive hints, structured notebook and preferences are durable",()=>{
  const data=initialTracker();const p=data.problems[0];p.learning={...p.learning,patterns:["My technique"],bookmarked:true,complexityTime:"O(n)",code:"my own code",edgeCases:"empty"};
  data.settings={dailyGoal:7,theme:"dark"};const copy=trackerSchema.parse(JSON.parse(JSON.stringify(data)));
  assert.ok(patternsFor(copy.problems[0]).includes("Hash map / set"));assert.ok(patternsFor(copy.problems[0]).includes("My technique"));assert.equal(hintsFor(p).length,3);
  assert.deepEqual(copy.settings,data.settings);assert.deepEqual(copy.problems[0].learning,p.learning);
});
