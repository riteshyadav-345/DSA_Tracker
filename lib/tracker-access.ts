import { initialTracker, trackerSchema, upgradeTracker } from "./tracker";
import type { Tracker } from "./tracker";

// The caller supplies the platform-authenticated identity, never a user ID
// from a form, query parameter or request body.
export type TrackerIdentity = {userId:string; fullName:string|null};
export type StoredTracker = {data:string; revision:number};
export interface TrackerStore {
  read(userId:string):Promise<StoredTracker|undefined>;
  insert(userId:string,data:string,revision:number):Promise<boolean>;
  update(userId:string,data:string,revision:number,expectedRevision:number):Promise<boolean>;
}
type AccessOptions = {
  user:()=>Promise<TrackerIdentity|null>;
  store:()=>TrackerStore;
  signInPath:string;
  signOutPath:string;
};
const reply=(body:unknown,status=200)=>Response.json(body,{
  status,headers:{"Cache-Control":"private, no-store"},
});
function firstName(user:TrackerIdentity){
  // Avoid leaking an email address into the public-facing UI.
  return user.fullName?.trim().split(/\s+/)[0]?.slice(0,40)||null;
}
export function createTrackerHandlers(options:AccessOptions){
  return {
    async GET(){
      try{
        const user=await options.user();
        if(!user){
          // The public catalog is a fresh seed, never another user's saved row.
          // Anonymous reads do not access the database at all.
          return reply({authenticated:false,displayName:null,signInPath:options.signInPath,signOutPath:options.signOutPath,data:initialTracker(),revision:0});
        }
        const result=await options.store().read(user.userId);
        const identity={authenticated:true,displayName:firstName(user),signInPath:options.signInPath,signOutPath:options.signOutPath};
        return reply(result?{...identity,data:upgradeTracker(trackerSchema.parse(JSON.parse(result.data))),revision:result.revision}:{...identity,data:initialTracker(),revision:0});
      }catch(error){console.error("Tracker read failed",error);return reply({error:"Unable to load your tracker. Please retry."},503);}
    },
    async PUT(request:Request){
      try{
        const user=await options.user();
        if(!user)return reply({error:"Sign in with ChatGPT to save your own practice history.",signInPath:options.signInPath},401);
        const origin=request.headers.get("origin");
        if(origin){
          let host:string;
          try{host=new URL(origin).host;}catch{return reply({error:"Invalid request origin."},403);}
          if(host!==new URL(request.url).host&&host!==request.headers.get("host"))return reply({error:"Invalid request origin."},403);
        }
        if(!request.headers.get("content-type")?.includes("application/json"))return reply({error:"Expected JSON."},415);
        const body=await request.text();
        if(body.length>4_000_000)return reply({error:"Tracker is too large."},413);
        let input: {data?:unknown;revision?:unknown};
        try{input=JSON.parse(body);}catch{return reply({error:"Invalid tracker data."},400);}
        if(!input||typeof input!=="object"||typeof input.revision!=="number"||!Number.isSafeInteger(input.revision)||input.revision<0)return reply({error:"Invalid tracker data."},400);
        const parsed=trackerSchema.safeParse(input.data);
        if(!parsed.success)return reply({error:"Invalid tracker data."},400);
        const updated:Tracker=upgradeTracker(parsed.data);
        const revision=input.revision+1;
        const data=JSON.stringify(updated);
        const store=options.store();
        // userId comes only from Sites' authenticated request context.
        const changed=input.revision===0
          ?await store.insert(user.userId,data,revision)
          :await store.update(user.userId,data,revision,input.revision);
        if(!changed)return reply({error:"Your tracker changed in another tab. Reload before saving again."},409);
        return reply({data:updated,revision});
      }catch(error){console.error("Tracker save failed",error);return reply({error:"Unable to save. Your previous data is safe; please retry."},503);}
    }
  };
}
