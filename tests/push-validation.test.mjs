import test from "node:test";
import assert from "node:assert/strict";
import {validPushEndpoint,validPushSubscription,safeNotificationPath} from "../lib/push/validation.ts";
test("push endpoints are limited to recognized HTTPS push services",()=>{
 assert.ok(validPushEndpoint("https://web.push.apple.com/test"));
 assert.ok(validPushEndpoint("https://fcm.googleapis.com/fcm/send/example"));
 assert.ok(validPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/example"));
 assert.equal(validPushEndpoint("https://example.com/push"),false);
 assert.equal(validPushEndpoint("http://localhost:4000"),false);
 assert.equal(validPushEndpoint("https://web.push.apple.com.example.com/test"),false);
});
test("only complete push subscription keys are accepted",()=>{
 const keys={p256dh:Buffer.alloc(65).toString("base64url"),auth:Buffer.alloc(16).toString("base64url")};
 assert.ok(validPushSubscription({endpoint:"https://web.push.apple.com/test",keys}));
 assert.equal(validPushSubscription({endpoint:"https://web.push.apple.com/test",keys:{...keys,auth:"x"}}),false);
});
test("notification navigation stays in the app",()=>{
 assert.equal(safeNotificationPath("/events?date=2027-01-01"),"/events?date=2027-01-01");
 assert.equal(safeNotificationPath("//example.com"),"/");
 assert.equal(safeNotificationPath("https://example.com"),"/");
});
