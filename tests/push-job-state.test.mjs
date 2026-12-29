import test from "node:test";
import assert from "node:assert/strict";
import {nextRecipientState,pendingRecipients,maySendAnnouncement} from "../lib/push/job-state.ts";
test("only unresolved recipients retry; accepted and invalid subscriptions do not",()=>{
 const ids=["a","b","c","d"];
 const states={a:nextRecipientState(undefined,"accepted"),b:nextRecipientState(undefined,"retry"),c:nextRecipientState(undefined,"terminal")};
 assert.deepEqual(pendingRecipients(ids,states),["b","d"]);
 states.b=nextRecipientState(states.b,"retry");assert.equal(states.b.outcome,"retry");
 states.b=nextRecipientState(states.b,"retry");assert.equal(states.b.outcome,"terminal");
 assert.deepEqual(pendingRecipients(ids,states),["d"]);
});
test("pinning and closure labels cannot override explicit announcement alert opt-in",()=>{
 const now=new Date("2026-12-29T12:00:00Z"),publishedAt="2026-12-29T11:00:00Z";
 assert.equal(maySendAnnouncement({publishedAt,isPinned:true,sendPushAlert:false},now),false);
 assert.equal(maySendAnnouncement({publishedAt,sendPushAlert:true,expiresAt:"2026-12-29T11:30:00Z"},now),false);
 assert.equal(maySendAnnouncement({publishedAt:"2026-12-30T11:00:00Z",sendPushAlert:true},now),false);
 assert.ok(maySendAnnouncement({publishedAt,sendPushAlert:true},now));
});
test("notification categories respect opt-out and legacy subscriptions keep both",async()=>{
 const {preferenceAllows}=await import("../lib/push/job-state.ts");
 assert.equal(preferenceAllows({urgent:true,general:false},"general"),false);
 assert.equal(preferenceAllows({urgent:false,general:true},"urgent"),false);
 assert.ok(preferenceAllows(undefined,"general"));
 assert.ok(preferenceAllows(undefined,"urgent"));
});
