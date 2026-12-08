const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=process.cwd(),origin='https://thefocusword.com/';
const legacy='scripture-atlas-v166-study-hub-faith';
function url(v){return new URL(v?.url||v,origin).href}
const all=new Map(), events={};
const entry=name=>{if(!all.has(name))all.set(name,new Map());return all.get(name)};
const caches={async keys(){return [...all.keys()]},async open(name){const map=entry(name);return {async match(u,opt){const key=url(u);if(opt?.ignoreSearch){const p=new URL(key).pathname;return [...map].find(([k])=>new URL(k).pathname===p)?.[1].clone()}return map.get(key)?.clone()},async put(u,r){map.set(url(u),r.clone())},async addAll(ids){for(const u of ids){const r=await network(u);assert.ok(r.ok);map.set(url(u),r.clone())}}}},async delete(n){return all.delete(n)}};
const notices=[];let offline=false;
function file(u){return (new URL(url(u)).pathname.slice(1)||'index.html')}
async function network(u){if(offline)throw Error('offline test');const f=file(u);return fs.existsSync(f)&&fs.statSync(f).isFile()?new Response(fs.readFileSync(f)):new Response('missing',{status:404})}
const ctx={caches,fetch:network,URL,Request,Response,Headers,self:{registration:{scope:origin},location:{origin:new URL(origin).origin},skipWaiting(){},clients:{claim(){},matchAll(){return[]}},addEventListener(k,f){events[k]=f}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('sw.js','utf8'),ctx);
const read=key=>vm.runInContext(key,ctx), core=read('CORE'),files=read('FILES'),ver=read('VERSION');
const current=new Set(core), old=new Set(files.filter(f=>!current.has(f)));
assert.ok(files.length>400);
for(const u of core)assert.ok(fs.existsSync(file(u)),u);
const missing=[...old].filter(u=>!fs.existsSync(file(u)));
if(missing.length)console.log('Non-core baseline references missing:',missing);
const calls={};function lifecycle(k){return new Promise((res,rej)=>{events[k]({waitUntil:p=>p.then(res,rej)})})}
function request(u,mode='cors',headers={}){return new Promise((res,rej)=>events.fetch({request:{url:url(u),mode,method:'GET',headers:new Headers(headers)},respondWith:p=>Promise.resolve(p).then(res,rej)}))}
(async()=>{
 const previous=await caches.open(legacy);for(const u of old)if(fs.existsSync(file(u)))await previous.put(u,new Response(fixture(u)));
 function fixture(u){if(u==='./audio/generations/chapel-thread.mp3')return Buffer.from([0,1,2,3,4,5,6,7,8,9]);if(u.startsWith('./data/50.json'))return fs.readFileSync('data/50.json');return 'pre-downloaded '+u}
 await lifecycle('install');await lifecycle('activate');offline=true;
 assert.equal(entry(ver).has(url('./data/50.json')),false);
 const philippians=await (await request('/data/50.json')).json();
 assert.match(philippians[3][5],/by prayer and supplication/);
 assert.match(await (await request('/?return=1','navigate')).text(),/Explore Scripture\./);
 assert.match(await (await request('/reader.html#50.4.6','navigate')).text(),/KJV Reader/);
 assert.equal((await request('/landing/hero.js?v=1')).status,200);
 const range=await request('/audio/generations/chapel-thread.mp3','cors',{Range:'bytes=2-4'});
 assert.equal(range.status,206);assert.deepEqual([...new Uint8Array(await range.arrayBuffer())],[2,3,4]);
 await new Promise((res,rej)=>events.message({data:{type:'OFFLINE_STATUS'},source:{postMessage:m=>notices.push(m)},waitUntil:p=>p.then(res,rej)}));
 assert.equal(notices[0].done,files.length-missing.length);
 assert.ok(all.has(legacy));console.log('Upgrade from a previously downloaded v166 pack: fresh offline chapter, cached Home and Reader, hero, audio byte-range, and offline status all passed.',core.length,files.length);
 const compat=require(path.join(base,'landing/home-compat.js')).readerRedirect;
 assert.equal(compat(origin+'#50.4.6'),origin+'reader.html#50.4.6');
 assert.equal(compat(origin+'index.html#50.4.6'),origin+'reader.html#50.4.6');
 assert.equal(compat(origin+'#daily-prayer'),null);
 assert.equal(compat('https://thefanguys.github.io/The-Focus-Word/index.html#50.4.6'),'https://thefanguys.github.io/The-Focus-Word/reader.html#50.4.6');
 const extracts=[fs.readFileSync('index.html','utf8'),fs.readFileSync('landing/site.js','utf8')];
 for(const body of extracts)for(const m of body.matchAll(/(?:href="|src="|")(?!https?:)([^"\s]+\.(?:html|webp|js|css))(?:[^"]*)"/g)){
  if(m[1].includes('+')||m[1]==='.webp')continue;
  assert.ok(fs.existsSync(m[1]),m[1]);
 }
 const selected=require(path.join(base,'landing/prayer.js')).prayers;
 for(const [,ref,quote,,key] of selected){const [b,c,v]=key.split('.');const verses=JSON.parse(fs.readFileSync('data/'+b.padStart(2,'0')+'.json'));assert.ok(verses[c-1][v-1].includes(quote),ref)}
 console.log('Every landing URL and all 31 prayer verse links passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
