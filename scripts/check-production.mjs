// Check the actual public site, including cached HTML and its entry assets.
// Run from the build being released. No Cloudflare access token is needed.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const origin = "https://olympic-edu.pucciedu21.workers.dev";
const root = resolve(process.env.BUILD_DIR || "dist");
const paths = ["/", "/en/", "/zh-hant/"];
const files = new Set();
const references = html => Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:css|js))"/g), match=>match[1]).sort();
async function published(path) {
  const url = new URL(path,origin);
  const response = await fetch(url, {cache:"no-store",redirect:"error",signal:AbortSignal.timeout(45000)});
  assert.equal(response.status,200,url.href+" returned "+response.status);
  return Buffer.from(await response.arrayBuffer());
}

await Promise.all(paths.flatMap(path => [path,path+"privacy/"]).map(async path => {
  const local = await readFile(root+path+"index.html","utf8");
  const html = (await published(path)).toString("utf8");
  const assets = references(local);
  assert(assets.some(name=>name.endsWith(path.endsWith("/privacy/") ? ".css" : ".js")), "No build entry found for "+path);
  assert(html.includes('<link rel="canonical" href="'+origin+path+'"'),"Wrong canonical URL for "+path);
  assert.deepEqual(references(html),assets,"Cloudflare is serving different assets at "+path);
  for(const asset of assets)files.add(asset);
}));
await Promise.all([...files].map(async file=>{
  const [local,live]=await Promise.all([readFile(root+file),published(file)]);
  assert(local.equals(live),"Content mismatch at "+file);
}));
// The owner's Threads page comes from the Worker, and its actions stay behind a password.
assert.match((await published("/threads-jadwal")).toString("utf8"),/<title>Threads schedule/,"The Threads schedule page is missing");
const locked=await fetch(new URL("/threads-jadwal",origin),{method:"POST",body:"{}",signal:AbortSignal.timeout(45000)});
assert([401,503].includes(locked.status),"The Threads schedule answers without a password");
// Safari on iPhone and iPad plays a video or sound only when the site answers Range requests.
for(const file of ["/video/osn-latihan-1-01-id.mp4","/sounds/correct.mp3"]){
  const local=await readFile(root+file);
  const response=await fetch(new URL(file,origin),{headers:{Range:"bytes=2-5"},signal:AbortSignal.timeout(45000)});
  assert.equal(response.status,206,file+" ignores Range requests, so it will not play on iPhone or iPad");
  assert.equal(response.headers.get("content-range"),"bytes 2-5/"+local.length);
  assert(local.subarray(2,6).equals(Buffer.from(await response.arrayBuffer())),"Wrong part of "+file);
}
console.log("Verified six public pages and "+files.size+" matching entry assets on "+origin+".");
