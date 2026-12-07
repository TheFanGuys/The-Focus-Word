const assert=require('node:assert/strict');
const fs=require('node:fs');
const {scene,create,setMediaSession}=require('../generations-score.js');
const html=fs.readFileSync(new URL('../generations.html','file://'+__filename));
const sw=fs.readFileSync(new URL('../sw.js','file://'+__filename));
assert.match(String(html),/<script src="generations-score\.js\?v=2"/);
assert.doesNotMatch(String(html),/<audio[^>]*gen-score|chapel-thread\.mp3/);
assert.match(String(sw),/'\.\/generations-score\.js\?v=2'/);
const ios={audioSession:{type:'auto'}};
setMediaSession(ios,true);assert.equal(ios.audioSession.type,'playback');
setMediaSession(ios,false);assert.equal(ios.audioSession.type,'auto');
assert.doesNotThrow(()=>setMediaSession({},true));
assert.doesNotThrow(()=>setMediaSession({get audioSession(){throw Error('denied')}},true));
const input=(mode,thread,step,ending=-1)=>({mode,thread,step,ending});
assert.deepEqual(scene(input('luke',false,{p:{id:'jesus'}})),{key:'luke',cue:'birth'});
assert.deepEqual(scene(input('matt',false,{p:{id:'jesus'}})),{key:'matt',cue:'birth'});
assert.deepEqual(scene(input('matt',true,{p:{id:'jesus'}})),{key:'thread',cue:'birth'});
assert.deepEqual(scene(input('luke',false,{history:true,p:{id:'jesus'},audioCue:'resurrection'})),{key:'history',cue:'resurrection'});
assert.equal(scene(input('luke',false,{history:true,p:{id:'jesus'}})).cue,null);
assert.equal(scene(input('luke',false,{p:{id:'jesus'}},0)).cue,null);
function mock(){
  const events=[];
  const param=k=>({value:0,cancelScheduledValues(){},cancelAndHoldAtTime(){},setTargetAtTime(v,t){events.push([k,'target',v,t])},setValueAtTime(v,t){events.push([k,'set',v,t])},linearRampToValueAtTime(v,t){events.push([k,'ramp',v,t])}});
  const node=k=>({gain:param(k),pan:param('pan'),frequency:param('hz'),detune:param('detune'),threshold:{},ratio:{},attack:{},release:{},connect(){},disconnect(){},setPeriodicWave(){},start(t){events.push([k,'start',this.frequency.value,t])},stop(t){events.push([k,'stop',this.frequency.value,t])}});
  const ac={sampleRate:12000,currentTime:0,state:'running',resume:async()=>{},destination:node('output'),
    createGain:()=>node('gain'),createConvolver:()=>node('verb'),createDynamicsCompressor:()=>node('compressor'),
    createBuffer:(ch,size)=>({getChannelData:()=>new Float32Array(size)}),
    createPeriodicWave:()=>({}),createStereoPanner:()=>node('stereo'),createOscillator:()=>node('osc')};
  return {ac,events};
}
(async()=>{
  const {ac,events}=mock(), player=create(ac);
  await player.start();
  const state=(key,cue=null)=>({key,cue}), tick=(key,cue,t)=>{ac.currentTime=t;player.frame(state(key,cue))};
  // Play past the old seam twice. Sustained beds still schedule across every bar.
  for(let t=0;t<142;t+=.033)tick('thread',null,t);
  assert(player.stats.measures>24);
  const lead=events.filter(e=>e[0]==='osc'&&e[1]==='start'&&Math.abs(e[2]-220)<.02);
  assert(lead.some(e=>e[3]>100));
  // Jump directly to Bethlehem independent of the media clock, then hold the scene.
  const at=ac.currentTime;
  tick('thread','birth',at);
  tick('thread','birth',at+.10);
  assert.equal(player.stats.cueCount,1);
  assert.equal(player.stats.lastCue,'birth');
  const bell=440*2**(10/12);
  assert(events.some(e=>e[0]==='osc'&&e[1]==='start'&&Math.abs(e[2]-bell)<.01&&Math.abs(e[3]-at-.34)<.001));
  assert(events.some(e=>e[1]==='target'&&e[2]===.09&&e[3]===at));
  player.stop();
  const count=player.stats.measures;
  tick('thread','birth',at+2);
  assert.equal(player.stats.measures,count);
  await player.start();
  tick('thread','birth',at+2.1);
  assert.equal(player.stats.cueCount,1,'pause/resume should not trigger birth twice');
  player.resetCue();
  tick('thread','birth',at+2.2);
  assert.equal(player.stats.cueCount,2,'intentional return should play the cue again');
  tick('luke',null,at+4);
  assert.equal(player.stats.lastKey,'luke');
  tick('matt',null,at+5);
  assert.equal(player.stats.lastKey,'matt');
  tick('history','pentecost',at+6);
  assert.equal(player.stats.lastKey,'history');
  assert.equal(player.stats.lastCue,'pentecost');
  const dryRun=(key)=>{const {ac,events}=mock(),p=create(ac);p.start();p.frame(state(key));return events.filter(e=>e[1]==='start').map(e=>e[2]);};
  assert.equal(new Set(['luke','matt','thread','history'].map(k=>JSON.stringify(dryRun(k)))).size,4);
  console.log('Four distinct arrangements; continuous scheduling past 128 s; Bethlehem, crossfades, pause/resume, seek, history and offline asset checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
