export type PushOutcome = "accepted" | "terminal" | "retry" | "skipped";
export type RecipientState = { attempts: number; outcome: PushOutcome };
export const MAX_PUSH_ATTEMPTS = 3;
export function nextRecipientState(previous: RecipientState | undefined, outcome: PushOutcome): RecipientState {
  const attempts = (previous?.attempts ?? 0) + 1;
  return { attempts, outcome: outcome === "retry" && attempts >= MAX_PUSH_ATTEMPTS ? "terminal" : outcome };
}
export function pendingRecipients(ids: string[], states: Record<string, RecipientState>) {
  return ids.filter(id => !states[id] || states[id].outcome === "retry");
}
export function maySendAnnouncement(document: {sendPushAlert?:unknown; publishedAt?:unknown; expiresAt?:unknown}, now: Date) {
  if (document.sendPushAlert !== true || typeof document.publishedAt !== "string") return false;
  const published = new Date(document.publishedAt).getTime();
  const expires = typeof document.expiresAt === "string" ? new Date(document.expiresAt).getTime() : Infinity;
  return Number.isFinite(published) && published <= now.getTime() && expires > now.getTime();
}


export function preferenceAllows(preferences:{urgent?:boolean;general?:boolean}|undefined,category:"urgent"|"general"="urgent"){
 return preferences?.[category] !== false;
}
