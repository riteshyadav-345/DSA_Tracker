import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { trackers } from "../../../db/schema";
import { createTrackerHandlers } from "../../../lib/tracker-access";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
const handlers=createTrackerHandlers({
  user:getChatGPTUser,
  signInPath:chatGPTSignInPath("/"),
  signOutPath:chatGPTSignOutPath("/"),
  store(){
    const db=getDb();
    return {
      async read(userId){return await db.select({data:trackers.data,revision:trackers.revision}).from(trackers).where(eq(trackers.userId,userId)).get();},
      async insert(userId,data,revision){
        const rows=await db.insert(trackers).values({userId,data,revision}).onConflictDoNothing().returning({revision:trackers.revision});
        return rows.length>0;
      },
      async update(userId,data,revision,expectedRevision){
        const rows=await db.update(trackers).set({data,revision}).where(and(eq(trackers.userId,userId),eq(trackers.revision,expectedRevision))).returning({revision:trackers.revision});
        return rows.length>0;
      }
    };
  }
});
export const GET=handlers.GET;
export const PUT=handlers.PUT;
