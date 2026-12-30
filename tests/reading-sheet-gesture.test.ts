import {test} from "node:test";
import assert from "node:assert/strict";
import {sheetMovement,shouldDismissSheet} from "../lib/reading-sheet-gesture";
const start={x:100,y:100,startedAt:0};
test("waits for deliberate movement and rejects upward or horizontal gestures",()=>{
 assert.equal(sheetMovement(start,105,104),"pending");
 assert.equal(sheetMovement(start,103,125),"drag");
 assert.equal(sheetMovement(start,102,70),"cancel");
 assert.equal(sheetMovement(start,170,130),"cancel");
});
test("dismisses substantial downward pull and fast downward flick only",()=>{
 assert.equal(shouldDismissSheet(start,110,215,800),true);
 assert.equal(shouldDismissSheet(start,105,160,90),true);
 assert.equal(shouldDismissSheet(start,105,160,500),false);
 assert.equal(shouldDismissSheet(start,200,210,100),false);
 assert.equal(shouldDismissSheet(start,100,20,80),false);
});
