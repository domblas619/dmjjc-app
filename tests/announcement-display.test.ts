import test from "node:test";
import assert from "node:assert/strict";
import {updateTopic,announcementHref} from "../lib/announcement-display";
test("legacy updates map to clear member categories without rewriting content",()=>{
 assert.equal(updateTopic({category:"General",title:"Newsletter - November 2026"}),"Newsletter");
 assert.equal(updateTopic({category:"Adults Program",title:"Sunday Open Mat"}),"Program Updates");
 assert.equal(updateTopic({category:"General",title:"DMJJC Member Spotlight"}),"Member Spotlight");
 assert.equal(updateTopic({category:"General",title:"Club News"}),"News");
 assert.equal(announcementHref("my update"),"/updates/my%20update");
});
