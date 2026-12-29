import { createHash, randomUUID } from "node:crypto";
import { redis, endpointId, getPushSubscriptions } from "@/lib/push/store";
import { hasPushKeys, sendPushToOne } from "@/lib/push/send";
import { nextRecipientState, pendingRecipients, type RecipientState } from "@/lib/push/job-state";
import type { PushPayload } from "@/lib/push/types";

const pendingKey = "dmjjc:push:pending-jobs";
const jobPrefix = "dmjjc:push:job:";
const legacyPrefix = "dmjjc:push:reminder:";
const retentionSeconds = 45 * 86400;
type PushJob = { payload: PushPayload; expiresAt: number; nextAt: number; ids?: string[]; states: Record<string, RecipientState> };
const jobId = (id:string)=>createHash("sha256").update(id).digest("hex");

async function processJob(id:string) {
  if (!redis) return {sent:0,failed:0,skipped:true,reason:"Push storage unavailable."};
  const key=jobPrefix+id, lock=key+":lock", token=randomUUID();
  if (await redis.set(lock,token,{nx:true,ex:300})!=="OK") return {sent:0,failed:0,skipped:true,reason:"Delivery in progress."};
  try {
    const job=await redis.get<PushJob>(key);
    if(!job || job.expiresAt<=Date.now()) {
      await redis.srem(pendingKey,id);
      return {sent:0,failed:0,skipped:true,reason:"Expired or completed alert."};
    }
    if(job.nextAt>Date.now()) return {sent:0,failed:0,skipped:true,reason:"Retry not due."};
    if(!hasPushKeys) return {sent:0,failed:0,skipped:true,reason:"Push keys unavailable; pending retry."};
    const subscriptions=await getPushSubscriptions();
    const byId=new Map(subscriptions.map(sub=>[endpointId(sub.endpoint),sub]));
    if(!job.ids) {
      job.ids=[...byId.keys()];
      await redis.set(key,job,{ex:retentionSeconds});
    }
    const pending=pendingRecipients(job.ids,job.states);
    let sent=0,failed=0;
    // Bound each delivery invocation. Repeated scheduler runs process the rest.
    const batch=pending.slice(0,100);
    for(let start=0;start<batch.length;start+=20) {
      const outcomes=await Promise.all(batch.slice(start,start+20).map(async recipient=>{
        const sub=byId.get(recipient);
        const result=sub?await sendPushToOne(sub,job.payload):"terminal";
        return {recipient,result};
      }));
      for(const {recipient,result} of outcomes) {
        job.states[recipient]=nextRecipientState(job.states[recipient],result);
        if(result==="accepted") sent++; else if(result!=="skipped") failed++;
      }
      await redis.set(key,job,{ex:retentionSeconds});
    }
    const remaining=pendingRecipients(job.ids,job.states).length;
    job.nextAt=Date.now()+5*60*1000;
    await redis.set(key,job,{ex:retentionSeconds});
    if(!remaining) await redis.srem(pendingKey,id);
    return {sent,failed,skipped:false,pending:remaining};
  } finally {
    await redis.eval("if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",[lock],[token]);
  }
}

// Atomically create a job and its old-style claim. This preserves every existing
// reminder claim (no historical blast) and permits retries for new jobs only.
export async function dispatchPushJob(dedupeId:string,payload:PushPayload) {
  if (!redis) return {sent:0,failed:0,skipped:true,reason:"Push storage unavailable."};
  const id=jobId(dedupeId),key=jobPrefix+id;
  const data:PushJob={payload,expiresAt:Date.now()+2*60*60*1000,nextAt:0,states:{}};
  const added=await redis.eval<string[],number>(
    "if redis.call('EXISTS',KEYS[1])==1 then return 0 end; redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2]); redis.call('SET',KEYS[2],ARGV[3],'EX',ARGV[2]); redis.call('SADD',KEYS[3],ARGV[4]); return 1",
    [legacyPrefix+dedupeId,key,pendingKey],[new Date().toISOString(),String(retentionSeconds),JSON.stringify(data),id]
  );
  if(added!==1) return {sent:0,failed:0,skipped:true,reason:"Alert already queued or previously sent."};
  return processJob(id);
}

export async function retryPendingPushJobs() {
  if(!redis) return [];
  const ids=await redis.smembers<string[]>(pendingKey);
  const results=[];
  for(const id of ids.slice(0,3)) {
    try { results.push(await processJob(id)); }
    catch { results.push({sent:0,failed:1,skipped:false,reason:"Retry processing failed."}); }
  }
  return results;
}
