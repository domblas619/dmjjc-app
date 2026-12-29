import assert from "node:assert/strict";
import test from "node:test";
import webPush from "web-push";
async function main(){
const vapid=webPush.generateVAPIDKeys();
process.env.UPSTASH_REDIS_REST_URL="https://redis.invalid";
process.env.UPSTASH_REDIS_REST_TOKEN="fixture";
process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY=vapid.publicKey;
process.env.VAPID_PRIVATE_KEY=vapid.privateKey;
const values=new Map<string,unknown>(),sets=new Map<string,Set<string>>();
let calls:string[]=[];
const waitFor=new Set<string>();
const originalFetch=globalThis.fetch;
globalThis.fetch=async (input,init)=>{
 const url=String(input);
 assert.ok(url.startsWith("https://redis.invalid"),"Unexpected request during mock test");
 const raw=JSON.parse(String(init?.body));
 const handle=(row:unknown[])=>{
  const [cmd,...args]=row.map(String); const k=args[0];
  switch(cmd.toLowerCase()){
   case "get":return {result:values.get(k)??null};
   case "set":if(args.includes("nx")||args.includes("NX")){if(values.has(k))return {result:null};}values.set(k,args[1]);return {result:"OK"};
   case "smembers":return {result:[...(sets.get(k)||[])]};
   case "sadd": {let s=sets.get(k)||new Set();args.slice(1).forEach(i=>s.add(i));sets.set(k,s);return {result:1};}
   case "srem":{let s=sets.get(k)||new Set();args.slice(1).forEach(i=>s.delete(i));sets.set(k,s);return {result:1};}
   case "del":values.delete(k);return {result:1};
   case "eval":{
    const n=Number(args[1]),keys=args.slice(2,2+n),a=args.slice(2+n);
    if(n===3){if(values.has(keys[0]))return {result:0};values.set(keys[0],a[0]);values.set(keys[1],a[2]);let s=sets.get(keys[2])||new Set();s.add(a[3]);sets.set(keys[2],s);return {result:1};}
    if(n===1){values.delete(keys[0]);return {result:1};}
    throw new Error("Unexpected script");
   }
   default:throw new Error("Unexpected Redis command "+cmd);
  }
 };
 const encode=(v:unknown):unknown=>typeof v==="string"?Buffer.from(v).toString("base64"):Array.isArray(v)?v.map(encode):v;
 const wrap=(row:unknown[])=>{const result=handle(row);return {result:encode(result.result)}};
 return new Response(JSON.stringify(Array.isArray(raw[0])?raw.map(wrap):wrap(raw)),{headers:{"Content-Type":"application/json"}});
};
(webPush as unknown as {sendNotification:(s:{endpoint:string})=>Promise<unknown>}).sendNotification=async sub=>{
 calls.push(sub.endpoint);
 if(sub.endpoint.endsWith("/retry")&&!waitFor.has(sub.endpoint)){waitFor.add(sub.endpoint);throw {statusCode:503};}
 return {statusCode:201};
};
const {savePushSubscription}=await import("../lib/push/store");
const {dispatchPushJob,retryPendingPushJobs}=await import("../lib/push/jobs");
const sub=(path:string)=>({endpoint:"https://web.push.apple.com/"+path,keys:{p256dh:Buffer.alloc(65).toString("base64url"),auth:Buffer.alloc(16).toString("base64url")}});
await savePushSubscription(sub("accepted"));await savePushSubscription(sub("retry"));
const first=await dispatchPushJob("test",{title:"Fixture only",body:"No real delivery."});
assert.equal(first.sent,1);assert.equal(first.failed,1);
const duplicate=await dispatchPushJob("test",{title:"Fixture only",body:"No real delivery."});
assert.equal(duplicate.skipped,true);assert.equal(calls.length,2);
for(const [k,v] of values){if(k.startsWith("dmjjc:push:job:")&&!k.endsWith(":lock")){const j=JSON.parse(String(v));j.nextAt=0;values.set(k,JSON.stringify(j));}}
const replay=await retryPendingPushJobs();assert.equal(replay[0].sent,1);assert.equal(calls.length,3);
assert.equal(calls.filter(c=>c.endsWith("/accepted")).length,1);
values.set("dmjjc:push:reminder:historical","existing");
assert.equal((await dispatchPushJob("historical",{title:"Fixture only",body:"No real delivery."})).skipped,true);
assert.equal(calls.length,3);
await savePushSubscription({...sub("accepted"),preferences:{urgent:true,general:false}});
await savePushSubscription(sub("accepted")); // old app clients must not erase preferences
const general=await dispatchPushJob("general-test",{title:"Fixture only",body:"No real delivery.",category:"general"});
assert.equal(general.sent,1);assert.equal(general.failed,0);
assert.equal(calls.filter(c=>c.endsWith("/accepted")).length,1);
globalThis.fetch=originalFetch;
console.log("Mock Redis + Web Push integration passed: duplicate skipped, failed recipient retried, accepted recipient not resent, legacy claim honored.");
}
test("mocked Redis and Web Push queue preserves dedupe and retries failures",main);
