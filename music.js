// プレイ中だけ流れる8小節のBGM。高さ、揺れ、ゾーンで演奏が変わる。
// 音は game.js の AudioContext(ac)を使い、描画ループから8分音符ごとに鳴らす。
const tunes={
 // 1小節は8分音符8個。数字はMIDIの音程、0は休み
 lead:[
  [76,79,0,76,72,0,74,76],
  [69,72,0,76,81,0,79,76],
  [77,81,0,81,79,0,77,74],
  [79,0,74,0,71,74,79,0],
  [76,79,0,84,79,0,76,79],
  [81,0,76,0,72,76,81,0],
  [77,81,84,81,79,83,86,83],
  [84,0,79,0,76,79,72,0]
 ],
 // 半小節ごとの和音の根音と、短調かどうか
 chords:[[48,0],[48,0],[45,1],[45,1],[41,0],[41,0],[43,0],[43,0],[48,0],[48,0],[45,1],[45,1],[41,0],[43,0],[48,0],[48,0]]
}
let music=read('music')!=='0',songStep=0,songWait=0,songOut=null,hiss=null
const pitch=note=>440*2**((note-69)/12)
function voice(out,type,note,when,gain,length){
 const o=out.context.createOscillator(),v=out.context.createGain()
 o.type=type;o.frequency.value=pitch(note)
 v.gain.setValueAtTime(gain,when);v.gain.exponentialRampToValueAtTime(.001,when+length)
 o.connect(v);v.connect(out);o.start(when);o.stop(when+length)
}
function tick(out,when,gain){
 const c=out.context
 if(!hiss||hiss.sampleRate!==c.sampleRate){
   hiss=c.createBuffer(1,Math.ceil(c.sampleRate*.05),c.sampleRate)
   const data=hiss.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain()
 s.buffer=hiss;f.type='highpass';f.frequency.value=6500
 v.gain.setValueAtTime(gain,when);v.gain.exponentialRampToValueAtTime(.001,when+.04)
 s.connect(f);f.connect(v);v.connect(out);s.start(when)
}
// 今の状況から演奏の仕方を決める
function songMood(){
 if(duel)return {tempo:138,level:12,zone:null,danger:false}
 return arrangement(stack.length,ruleAt(stack.length),wobble/limit>=.7)
}
function arrangement(n,zone,danger){
 return {tempo:(104+Math.min(n,40))*(zone==='rush'?1.15:1)*(danger?1.1:1),level:n,zone,danger}
}
// 8分音符1個ぶんを鳴らす
function playStep(out,step,when,mood,beat){
 const bar=tunes.lead[Math.floor(step/8)%8],[root,minor]=tunes.chords[Math.floor(step/4)%16]
 const place=step%4,note=bar[step%8]
 const dark=mood.zone==='dark',ice=mood.zone==='ice'
 if(note)voice(out,dark?'triangle':'square',note+(dark?-12:ice?12:0),when,dark?.07:ice?.028:.034,ice?beat*.55:beat*.9)
 // 低音は「ブン・チャ」。揺れが大きいときは8分で刻んで急かす
 if(place===0||mood.danger)voice(out,'triangle',root+(place%2?12:0),when,.13,beat*.95)
 if(place===2&&!dark){
   voice(out,'triangle',root+12,when,.05,beat*.7)
   voice(out,'triangle',root+(minor?15:16),when,.05,beat*.7)
 }
 // 5段目から裏拍、15段目からは細かく刻む
 if(!dark&&mood.level>=5&&(step%2||mood.level>=15||mood.zone==='rush'))tick(out,when,step%2?.05:.025)
}
function musicTick(dt){
 if(!sound||!music||!ac||ac.state!=='running')return
 // タイトルで止まっている間は鳴らさない
 const idle=!duel&&!order&&!lesson&&!stack.length&&mode==='move'
 if(idle){songStep=0;songWait=0;return}
 if(!songOut){songOut=ac.createGain();songOut.gain.value=.55;songOut.connect(ac.destination)}
 const mood=songMood(),beat=30/mood.tempo
 songWait-=dt
 if(songWait>0)return
 songWait+=beat
 if(songWait<0)songWait=beat
 playStep(songOut,songStep++,ac.currentTime+.02,mood,beat)
}
// 音のボタンは「音楽と効果音」→「効果音のみ」→「音なし」の順に切り替わる
function showAudio(){
 const b=$('audio')
 b.setAttribute('aria-pressed',sound)
 b.dataset.music=+(sound&&music)
 b.setAttribute('aria-label',sound?(music?'音楽と効果音':'効果音のみ'):'音なし')
 b.title=b.getAttribute('aria-label')
}
$('audio').onclick=e=>{
 if(gig&&e.detail)$('audio').blur()
 if(sound&&music)music=false
 else if(sound)sound=false
 else sound=music=true
 save('sound',+sound);save('music',+music)
 showAudio();tune(music?[523,659,784]:[660,880])
}
showAudio()
