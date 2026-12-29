import { NextResponse } from "next/server";
import { allowPushRegistration, hasPushStorage, removePushSubscription, savePushSubscription } from "@/lib/push/store";
import { validPushEndpoint, validPushSubscription, validAlertPreferences } from "@/lib/push/validation";

export const runtime = "nodejs";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return request.headers.get("sec-fetch-site") !== "cross-site" &&
    (!origin || origin === new URL(request.url).origin);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ok:false,message:"Invalid request origin."},{status:403});
  if (Number(request.headers.get("content-length") || 0) > 8192) return NextResponse.json({ok:false,message:"Subscription too large."},{status:413});
  if (!hasPushStorage) {
    return NextResponse.json(
      { ok: false, message: "Push storage is not configured. Add Upstash Redis environment variables." },
      { status: 503 }
    );
  }

  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!await allowPushRegistration(address)) return NextResponse.json({ok:false,message:"Too many registration attempts. Try again shortly."},{status:429});
  const text=await request.text();
  if (text.length>8192) return NextResponse.json({ok:false,message:"Subscription too large."},{status:413});
  let body;
  try {body=JSON.parse(text);} catch {body=null;}
  const subscription = body?.subscription;

  if (!validPushSubscription(subscription)) {
    return NextResponse.json({ ok: false, message: "Invalid push subscription." }, { status: 400 });
  }

  if(body?.preferences!==undefined&&!validAlertPreferences(body.preferences))
    return NextResponse.json({ok:false,message:"Choose at least one alert preference."},{status:400});
  await savePushSubscription({endpoint:subscription.endpoint,expirationTime:subscription.expirationTime,keys:{p256dh:subscription.keys.p256dh,auth:subscription.keys.auth},preferences:body?.preferences});
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ok:false,message:"Invalid request origin."},{status:403});
  const body = await request.json().catch(() => null);
  const endpoint = body?.endpoint;

  if (!validPushEndpoint(endpoint)) {
    return NextResponse.json({ ok: false, message: "Missing subscription endpoint." }, { status: 400 });
  }

  await removePushSubscription(endpoint);
  return NextResponse.json({ ok: true });
}
