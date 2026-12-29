import test from "node:test";
import assert from "node:assert/strict";
import {getEmbeddableVideoUrl,safeExternalVideoUrl} from "../lib/video-embed";
test("YouTube URLs preserve timestamp and use privacy-enhanced embeds",()=>{
 assert.equal(getEmbeddableVideoUrl("https://youtu.be/abcdefghijk?t=1m30s"),"https://www.youtube-nocookie.com/embed/abcdefghijk?start=90");
 assert.equal(getEmbeddableVideoUrl("https://www.youtube.com/watch?v=abcdefghijk"),"https://www.youtube-nocookie.com/embed/abcdefghijk");
 assert.equal(getEmbeddableVideoUrl("https://example.com/watch"),null);
 assert.equal(safeExternalVideoUrl("javascript:alert(1)"),null);
});
