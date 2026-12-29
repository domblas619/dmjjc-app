import assert from "node:assert/strict";
import test from "node:test";
import {detectInstallDevice,showSetupCard} from "../lib/app-setup";

test("install instructions distinguish iOS, iPad desktop UA, Android, desktop and embedded browsers",()=>{
 assert.deepEqual(detectInstallDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Safari"),{platform:"ios",embedded:false});
 assert.equal(detectInstallDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)",5).platform,"ios");
 assert.deepEqual(detectInstallDevice("Mozilla/5.0 (Linux; Android 15; Pixel) Chrome"),{platform:"android",embedded:false});
 assert.deepEqual(detectInstallDevice("Mozilla/5.0 (iPhone) Instagram"),{platform:"ios",embedded:true});
 assert.equal(detectInstallDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X)",0).platform,"desktop");
});
test("dismissal is respected and established standalone users avoid installation prompts",()=>{
 assert.equal(showSetupCard(true,false,false),false);assert.equal(showSetupCard(true,true,false),false);
 assert.equal(showSetupCard(false,true,true),false);assert.equal(showSetupCard(false,true,false),true);
 assert.equal(showSetupCard(false,false,true),true);
});
