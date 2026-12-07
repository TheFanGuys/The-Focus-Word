/* Original adaptive score for The Focus Word. No external audio, samples, or services. */
(function(root){
  'use strict';
  const scores={
    luke:{bar:4.65,voice:'harp',chords:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62],[45,57,60,64],[50,57,62,65],[41,53,57,64],[43,55,60,62]],phrase:[2,1,3,2,0,2,1,3]},
    matt:{bar:4.35,voice:'harp',chords:[[48,55,60,64],[45,57,60,64],[41,57,60,65],[43,55,59,62],[52,55,60,64],[50,57,62,65],[41,57,60,64],[43,55,60,62]],phrase:[3,2,1,2,3,1,0,2]},
    thread:{bar:5.6,voice:'choir',chords:[[45,57,60,64],[48,55,60,67],[41,53,57,60],[43,55,59,62],[45,57,60,64],[50,57,62,65],[41,53,60,64],[43,55,60,62],[48,55,60,64],[48,55,60,67]],phrase:[3,2,3,1,2,3,2,1,3,2]},
    history:{bar:5.1,voice:'organ',chords:[[50,57,62,66],[47,59,62,66],[43,55,59,62],[45,57,61,64],[50,57,62,66],[43,55,59,66],[52,55,59,64],[45,57,62,64]],phrase:[2,3,2,1,3,2,3,2]}
  };
  // Web Audio defaults to an ambient session on iOS, which follows Silent Mode.
  function setMediaSession(nav,active){
    try{
      if(nav.audioSession)nav.audioSession.type=active?'playback':'auto';
    }catch{/* Older browsers can still play without this API. */}
  }
  function scene({thread,mode,step,ending}){
    const key=thread?'thread':step.history?'history':mode==='matt'?'matt':'luke';
    if(ending>=0)return {key,cue:null};
    const id=step.p?.id;
    const cue=step.history?step.audioCue:id==='noah'?'flood':id==='abraham'?'promise':id==='david'?'david':null;
    return {key,cue:cue||null};
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const n=clamp(x);return n*n*(3-2*n)};
  function nativity(t){
    // The voices emerge underneath the approach, broaden across the birth, then resolve.
    if(t<=-17||t>=13)return 0;
    if(t<0)return .86*ease((t+17)/17);
    if(t<3.5)return .86+.14*ease(t/3.5);
    return 1-ease((t-3.5)/9.5);
  }
  function readingMix(openAge,closing){return ease((openAge-1.35)/4.65)*(1-ease(closing));}
  const TO_HZ=n=>440*Math.pow(2,(n-69)/12);
  const instruments={
    harp:[1,.46,.21,.14,.10,.05,.035,.015], cello:[1,.48,.25,.21,.12,.09,.07,.035,.025],
    choir:[.8,.36,.12,.34,.19,.09,.045,.025,.07,.085,.053,.025],
    organ:[1,.16,.28,.055,.11,.02,.025,.018], flute:[1,.14,.087,.035],
    string:[1,.47,.36,.26,.18,.13,.11,.083,.059,.045,.031,.026,.021,.015],
    soprano:[.75,.29,.14,.20,.11,.12,.071,.046,.075,.05,.036,.024,.02,.018]
  };
  function create(ac){
    const bus=ac.createGain(), dry=ac.createGain(), wet=ac.createGain(), reverb=ac.createConvolver(), compressor=ac.createDynamicsCompressor();
    bus.gain.value=0;dry.gain.value=.83;wet.gain.value=.25;
    compressor.threshold.value=-16;compressor.ratio.value=3;compressor.attack.value=.006;compressor.release.value=.23;
    const size=Math.ceil(ac.sampleRate*2.45), impulse=ac.createBuffer(2,size,ac.sampleRate);
    let seed=91731;
    for(let ch=0;ch<2;ch++){
      const data=impulse.getChannelData(ch);let last=0;
      for(let i=0;i<size;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const t=i/ac.sampleRate, noise=seed/2147483648-1;
        last=.46*last+.54*noise;
        data[i]=t<.034?0:last*Math.min(1,(t-.034)*22)*Math.exp(-t*3.25);
      }
    }
    reverb.buffer=impulse;
    dry.connect(bus);wet.connect(bus);reverb.connect(wet);bus.connect(compressor);compressor.connect(ac.destination);
    const wave={};
    for(const [name,h] of Object.entries(instruments))wave[name]=ac.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h]));
    let lane=null,halo=null,cueLane=null,cueId=null,playing=false,level=-1,shapeAt=0,haloLevel=-1,bedLevel=-1;
    const stats={lastKey:null,cueCount:0,lastCue:null,measures:0,angelPhrases:0,openingGain:0};
    const all=new Set();
    const gain=(v,dest)=>{const n=ac.createGain();n.gain.value=v;n.connect(dest);return n};
    function hold(p,t){if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else p.cancelScheduledValues(t)}
    function ramp(p,value,t,seconds){hold(p,t);p.setTargetAtTime(value,t,Math.max(.006,seconds/4))}
    function voice(m,t,len,name,vol,dest,pan=0,detune=0){
      const o=ac.createOscillator(), env=gain(0,dest);
      const isPad=['cello','choir','organ','string','soprano'].includes(name);
      const a=Math.min(len*.33,isPad?.72:name==='flute'?.23:.045);
      const tail=Math.min(len*.45,isPad?1.25:.73);
      o.setPeriodicWave(wave[name]);o.frequency.value=TO_HZ(m);o.detune.value=detune;
      if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;o.connect(p);p.connect(env)}else o.connect(env);
      env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(vol,t+a);
      env.gain.setTargetAtTime(isPad?vol*.76:vol*.12,t+a,isPad?.48:.19);
      env.gain.setTargetAtTime(0,t+len-tail,tail/5.5);
      dest.voices.add(o);o.onended=()=>{dest.voices.delete(o);o.disconnect();env.disconnect()};
      o.start(t);o.stop(t+len);
    }
    function track(){
      const node=gain(0,dry);node.connect(reverb);node.voices=new Set();all.add(node);return node;
    }
    function retire(node,t,fade){
      if(!node||node.dropAt!=null)return;
      ramp(node.gain,0,t,fade);node.dropAt=t+fade*1.7;
    }
    function clean(t){
      for(const n of all)if(n.dropAt!=null&&n.dropAt<=t){
        for(const v of n.voices){try{v.stop(t)}catch{}}
        n.disconnect();all.delete(n);
      }
    }
    function measure(l,t,index){
      const s=scores[l.key], n=s.chords[index%s.chords.length], b=s.bar, mode=s.voice;
      const phrase=Math.floor(index/s.chords.length)%4;
      const intensity=[.91,1,.84,.96][phrase];
      const v=(m,at,dur,name,vol,pan,detune=0)=>voice(m,t+at,dur,name,vol*intensity,l.notes,pan,detune);
      if(mode==='harp'){
        v(n[0],0,b+1.70,'cello',.046,-.19,-2);
        v(n[1],.10,b+1.42,'cello',.022,.28,3);
        const pat=l.key==='matt'?[0,1,3,2,1]:[0,2,3,1,2];
        pat.forEach((j,k)=>{if(phrase!==2||k%2===0)v(n[j]+(k===2?12:0),.23+k*b/6,2.16,'harp',k===0?.080:.065,(k%2?-.37:.36))});
      }else if(mode==='choir'){
        v(n[0],0,b+1.68,'organ',.041,-.03);
        n.slice(1).forEach((m,j)=>{v(m,.12+j*.07,b+1.59,'choir',.043,(j-1)*.40,-3);v(m,.24+j*.05,b+1.42,'choir',.021,(j-1)*-.32,5)});
        if(index%2===0)v(n[s.phrase[index%s.phrase.length]]+12,b*.55,2.5,'flute',.019,.26);
      }else{
        n.forEach((m,j)=>v(m,j*.08,b+1.53,'organ',j===0?.043:.031,(j-1)*.22));
        v(n[s.phrase[index%s.phrase.length]]+12,.37,b*.63,'flute',.031,.20);
        if(index%2===1)v(n[2]+12,b*.67,b*.43,'flute',.022,-.20);
      }
    }
    function addCue(id,key,t){
      if(cueLane){cueLane.dropAt=null;retire(cueLane,t,.32)}
      cueLane=track();cueLane.gain.value=1;
      const n=cueLane;
      if(id==='flood'){
        voice(38,t+.07,2.9,'cello',.061,n,-.25);
        voice(45,t+.42,2.65,'cello',.040,n,.27);
        retire(n,t+4,.22);
      }else{
        const notes=id==='pentecost'?[74,78,81]:id==='resurrection'?[74,81,86]:id==='david'?[60,67,72]:[64,69,72];
        notes.forEach((m,i)=>voice(m,t+.06+i*.16,2.1,i===2&&key==='history'?'flute':'harp',.060,n,(i-1)*.29));
        retire(n,t+3.4,.22);
      }
      stats.cueCount++;stats.lastCue=id;
    }
    // This choir is not a sound effect. It joins the bed as a parallel score.
    // Common C-major tones keep the overlap consonant as the original bed recedes.
    const voicings=[[48,55,60,64,67,72,76],[48,55,60,65,69,72,77],[48,55,59,62,67,71,74],[48,55,60,64,67,72,79],[48,55,60,64,67,72,76]];
    function angelMeasure(h,t,index){
      const chord=voicings[index%voicings.length], long=8.7;
      const layers=[
        [0,'cello',.043,-.12,-3],[1,'organ',.029,.08,0],
        [2,'string',.037,-.54,-5],[3,'string',.031,.55,5],
        [2,'choir',.048,-.58,-4],[3,'choir',.051,.56,3],[4,'choir',.048,.16,-1],
        [5,'soprano',.041,-.37,-6],[5,'soprano',.031,.40,6],[6,'soprano',.035,.26,2]
      ];
      layers.forEach(([n,name,amp,pan,detune],j)=>{
        voice(chord[n],t+.15+j*.095,long-j*.055,name,amp,h.mix,pan,detune);
        if(name==='choir'||name==='soprano')voice(chord[n],t+.36+j*.081,long-.5,name,amp*.59,h.mix,-pan,detune+7);
      });
      stats.angelPhrases++;
    }
    function start(){
      if(!playing){playing=true;level=-1;shapeAt=0;bedLevel=-1;haloLevel=-1;}
      return ac.resume();
    }
    function stop(immediate=false){
      if(!playing&&!immediate)return;
      playing=false;const t=ac.currentTime;
      ramp(bus.gain,0,t,immediate?.024:.24);
      const stopTrack=n=>{if(!n)return;n.dropAt=null;retire(n,t,immediate?.028:.30)};
      stopTrack(lane?.mix);stopTrack(halo?.mix);stopTrack(cueLane);
      lane=null;halo=null;cueLane=null;
    }
    function frame(state){
      const t=ac.currentTime;clean(t);
      if(!playing||ac.state!=='running')return;
      if(lane?.key!==state.key){
        retire(lane?.mix,t,1.45);
        const mix=track(), notes=gain(1,mix);notes.voices=mix.voices;
        ramp(mix.gain,1,t,1.16);
        lane={key:state.key,mix,notes,next:t+.055,bar:0};
        bedLevel=-1;stats.lastKey=state.key;
      }
      if(state.cue!==cueId){
        cueId=state.cue;
        if(cueId)addCue(cueId,state.key,t);
      }
      const angel=clamp(state.angel||0), volume=state.volume??1;
      if(angel>.003&&!halo){
        halo={mix:track(),next:t+.045,phrase:0};haloLevel=-1;
      }
      if(halo&&angel<=.001){retire(halo.mix,t,1.7);halo=null;}
      if(t>=shapeAt){
        if(Math.abs(volume-level)>.005){ramp(bus.gain,volume*1.35,t,.52);level=volume;stats.openingGain=volume;}
        const bed=1-.68*angel;
        if(Math.abs(bed-bedLevel)>.005){ramp(lane.notes.gain,bed,t,1.55);bedLevel=bed;}
        if(halo&&Math.abs(angel-haloLevel)>.004){ramp(halo.mix.gain,angel,t,2.65);haloLevel=angel;}
        shapeAt=t+.085;
      }
      if(halo){
        if(halo.next<t-.24)halo.next=t+.04;
        if(halo.next<t+.18){
          angelMeasure(halo,Math.max(t+.014,halo.next),halo.phrase++);
          halo.next+=6.75;
        }
      }
      if(lane.next<t-.24)lane.next=t+.05;
      if(lane.next<t+.17){
        const st=scores[lane.key];
        measure(lane,Math.max(t+.014,lane.next),lane.bar++);
        lane.next+=st.bar;stats.measures++;
      }
    }
    function resetCue(){
      cueId=null;
      const t=ac.currentTime;
      if(cueLane){cueLane.dropAt=null;retire(cueLane,t,.23);cueLane=null}

    }
    return {start,stop,frame,resetCue,stats};
  }
  const api={scene,create,setMediaSession,nativity,readingMix};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.FocusGenerationsScore=api;
})(globalThis);
