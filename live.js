// 8小節を1曲とし、8分音符単位でタップする位置を指定する。
const tracks=[
 {name:'のんびり',bpm:104,chart:Array.from({length:16},(_,i)=>4*i)},
 {name:'ノリノリ',bpm:132,chart:[0,4,6, 8,11,14, 16,20,22, 24,26,28, 32,36,38, 40,43,46, 48,50,52,54, 56,60]}
]
const concert=document.getElementById('concert')
let gig=null
const gigNow=()=>performance.now()/1000
const gigTime=()=>gig.hold??(gigNow()-gig.origin)
const hitWindow=.18
function initLive(){
 copy('mic',micSprite)
 $('gigButton').onclick=()=>{if(mode==='move'&&!stack.length&&!order)gigPanel('select')}
 $('listen').onclick=()=>{if(demo)stopDemo();else playDemo()}
 $('mix').onchange=()=>{if(demo)playDemo()}
 $('pickTrack').onclick=()=>gigPanel('select')
 $('exitGig').onclick=()=>{
   stopDemo();stopBand();gig=null;concert.close()
   document.body.classList.remove('inGig')
   $('gigHud').hidden=true
   document.activeElement.blur();reset();draw()
 }
 $('gigAgain').onclick=()=>{
   if(gig.finished)startGig(gig.track)
   else{
     concert.close();document.activeElement.blur()
     gig.origin=gigNow()+1-gig.hold
     gig.resumeAt=gigNow()+1
     gig.hold=null
   }
 }
 $('gigSound').onclick=()=>{stopDemo();$('audio').click();gigSoundLabel()}
 concert.oncancel=e=>{
   e.preventDefault()
   if(gig&&!gig.finished&&$('setList').hidden)$('gigAgain').click()
   else $('exitGig').click()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDemo();pauseGig()}})
}
// 試聴は1周のみ。画面を離れたら次の音の予約も取り消す。
let demo=null
function stopDemo(){
 if(!demo)return
 clearInterval(demo.timer)
 demo.bus.disconnect();demo=null
 $('listen').textContent='試聴'
}
function playDemo(){
 stopDemo()
 if(!sound||!music)return
 tune([])
 if(!ac)return
 const mood=[arrangement(0,null,false),arrangement(16,null,true),
   arrangement(8,'ice',false),arrangement(18,'dark',false),arrangement(28,'rush',false),
   {tempo:138,level:12,zone:null,danger:false}][$('mix').selectedIndex]
 const bus=ac.createGain(),unit=30/mood.tempo
 bus.gain.value=.55;bus.connect(ac.destination)
 const start=ac.currentTime+.04
 let step=0
 function schedule(){
   const now=ac.currentTime
   while(step<64&&start+step*unit<=now+.14){
     const at=start+step*unit
     if(at>=now-.05)playStep(bus,step,at,mood,unit)
     step++
   }
   if(now>=start+64*unit)stopDemo()
 }
 demo={bus,timer:setInterval(schedule,50)}
 $('listen').textContent='停止'
 schedule()
}
function gigSoundLabel(){
 $('listen').disabled=!sound||!music
 $('gigSound').textContent='音を切り替える（'+$('audio').getAttribute('aria-label')+'）'
}
function gigPanel(view){
 const select=view==='select',result=view==='result'
 $('setList').hidden=!select
 $('gigReport').hidden=!result
 $('gigAgain').hidden=$('pickTrack').hidden=select
 $('gigAgain').textContent=result?'もういちど':'つづける'
 $('gigTitle').textContent=select?'プリンライブ':!result?'ひとやすみ':
   gig.perfect===gig.track.chart.length?'全部ぴったり！':gig.max===gig.track.chart.length?'フルコンボ！':'ライブ終了！'
 copy('poster',result&&gig.hits?puds[1]:puds[0])
 gigSoundLabel()
 if(select){
   $('tracks').replaceChildren()
   for(const track of tracks){
     const button=document.createElement('button')
     button.innerHTML='<b>'+track.name+'</b><span>'+track.chart.length+'個　'+track.bpm+' BPM</span><small>ベスト '+(Number(read('gig-'+track.bpm))||0)+'点</small>'
     button.onclick=()=>startGig(track)
     $('tracks').append(button)
   }
 }else if(result){
   const key='gig-'+gig.track.bpm,record=Number(read(key))||0
   if(gig.points>record)save(key,gig.points)
   $('gigTotal').textContent=gig.track.name+'　'+gig.points+'点'+(gig.points>record?'　新記録！':'')
   $('gigStats').textContent=gig.hits+'段　最大 '+gig.max+'コンボ\nぴったり '+gig.perfect+'　成功 '+(gig.hits-gig.perfect)+'　ミス '+(gig.track.chart.length-gig.hits)
   $('gigNotes').replaceChildren(...gig.grades.map(grade=>{
     const m=document.createElement('i');m.className=grade;return m
   }))
 }
 stampResult(concert,result)
 if(!concert.open)concert.showModal()
 const focus=select?$('tracks').firstChild:$('gigAgain')
 focus.focus({preventScroll:true});concert.scrollTop=0
}
function stopBand(){
 if(gig?.bus){gig.bus.disconnect();gig.bus=null}
}
function pauseGig(){
 if(!gig||gig.finished||concert.open)return
 gig.hold=gig.resumeAt?gig.frozen:gigTime()
 gig.frozen=gig.hold
 stopBand()
 gig.step=Math.max(-8,Math.ceil(gig.hold/gig.unit))
 gigPanel('pause')
}
function startGig(track){
 stopDemo();stopBand();concert.close();document.activeElement.blur()
 const unit=30/track.bpm
 gig={track,unit,origin:gigNow()+8*unit+.08,step:-8,grades:[],hits:0,points:0,perfect:0,
   chain:0,max:0,lastHit:-Infinity,feedback:'',flash:-Infinity,finished:false}
 document.body.classList.add('inGig')
 $('help').setAttribute('aria-label','一時停止')
 $('gigHud').hidden=false
 tune([])
 showGigScore();drawGig()
}
function showGigScore(){
 $('gigHeight').textContent=gig.hits+'段'
 $('points').textContent=gig.points+'点'
}
// 判定は音の有無や描画速度に依存しない。次の短い区間だけを音声時計に予約する。
function scheduleBand(t){
 if(!sound||!music||!ac||ac.state!=='running'){
   stopBand()
   gig.step=Math.max(gig.step,Math.ceil(t/gig.unit))
   return
 }
 if(!gig.bus){
   gig.bus=ac.createGain();gig.bus.gain.value=.55;gig.bus.connect(ac.destination)
 }
 while(gig.step<64&&gig.step*gig.unit<t+.095){
   const step=gig.step++,delta=step*gig.unit-t
   if(delta<-.06)continue
   const when=ac.currentTime+Math.max(0,delta)
   if(step<0){
     if(step%2===0)voice(gig.bus,'triangle',step===-2?84:79,when,.2,.11)
   }else playStep(gig.bus,step,when,{level:16,zone:null,danger:false},gig.unit)
 }
}
function hitNotes(step,nice){
 const [root]=tunes.chords[Math.floor(step/4)]
 return nice?[pitch(root+24),pitch(root+31)]:[pitch(root+24)]
}
function judgeGig(t,grade){
 const hit=grade!=='miss',nice=grade==='perfect'
 gig.grades.push(grade)
 gig.chain=hit?gig.chain+1:0
 gig.max=Math.max(gig.max,gig.chain)
 gig.flash=t
 gig.feedback=nice?'ぴったり！':hit?'いいね！':'ミス！'
 if(hit){
   gig.lastHit=t;gig.hits++
   gig.points+=nice?100:60
   if(nice)gig.perfect++
   const step=gig.track.chart[gig.grades.length-1]
   tune(hitNotes(step,nice),.045,.12)
   buzz(nice?13:6)
 }
 showGigScore()
}
function expireNotes(t){
 const chart=gig.track.chart
 while(gig.grades.length<chart.length&&chart[gig.grades.length]*gig.unit+hitWindow<t)judgeGig(t,'miss')
}
function tapGig(){
 if(!gig||gig.finished||concert.open||gig.resumeAt)return
 const t=gigTime()
 expireNotes(t)
 const due=gig.track.chart[gig.grades.length]*gig.unit
 if(!Number.isFinite(due)||t<-.45)return
 const diff=Math.abs(t-due)
 if(diff<=hitWindow)judgeGig(t,diff<=.075?'perfect':'good')
 else if(t-gig.lastHit>.14){
   gig.chain=0;gig.feedback='はやい！';gig.flash=t
 }
}
function advanceGig(){
 if(gig.resumeAt){
   if(gigNow()<gig.resumeAt)return
   gig.resumeAt=null
 }
 const t=gigTime()
 scheduleBand(t);expireNotes(t)
 $('songProgress').firstElementChild.style.width=Math.min(100,Math.max(0,t/(64*gig.unit)*100))+'%'
 if(t>=64*gig.unit&&!gig.finished){
   gig.finished=true;gig.hold=t
   stopBand();tune(gig.hits?[523,659,784,1047]:[392,330],.1,.2)
   gigPanel('result')
 }
}
function drawGig(){
 const t=gig.resumeAt?gig.frozen:gigTime(),beat=t/(2*gig.unit)
 const pulse=(1-(beat-Math.floor(beat)))**3
 const u=Math.min(W/160,H/216),cx=W/2,floor=H*.642
 const put=(img,x,y,k=1,ky=k)=>{
   const w=Math.round(img.width*u*k),h=Math.round(img.height*u*ky)
   ctx.drawImage(img,Math.round(x-w/2),Math.round(y-h/2),w,h)
 }
 const label=(text,x,y,size,color=milk)=>{
   ctx.font='bold '+Math.round(size)+'px dot,monospace'
   ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=Math.max(3*dpr,size*.19)
   ctx.strokeStyle='#391e48';ctx.fillStyle=color
   ctx.strokeText(text,x,y);ctx.fillText(text,x,y)
 }
 const bg=ctx.createLinearGradient(0,0,0,floor)
 bg.addColorStop(0,'#251949');bg.addColorStop(.62,'#744893');bg.addColorStop(1,'#ee88ad')
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 for(let i=0;i<40;i++)put(shine,W*((i*.382+.042)%1),floor*((i*.727+.41)%1),.23+.14*Math.sin(t*3+i))
 for(const side of [-1,1]){
   const origin=cx+side*W*.34,end=cx+side*(.12+.16*Math.sin(beat*.8))*W
   ctx.fillStyle=side===1?'#6efbff29':'#fff8772e'
   ctx.beginPath();ctx.moveTo(origin,0);ctx.lineTo(end-36*u,floor);ctx.lineTo(end+36*u,floor);ctx.fill()
 }
 const lights=Math.ceil(W/(12*u))
 for(let i=0;i<lights;i++){
   const x=(i+.5)/lights
   ctx.fillStyle=['#ffe386','#ff9bb6','#84ffeb'][i%3]
   ctx.fillRect(x*W-2*u,H*(.025+.042*Math.sin(Math.PI*x)),4*u,(4+pulse*2)*u)
 }
 ctx.fillStyle='#341e4d';ctx.fillRect(0,floor,W,H-floor)
 ctx.fillStyle='#ffa26e';ctx.fillRect(0,floor,W,u*3)
 ctx.fillStyle='#ffa8c3';ctx.fillRect(0,floor+4*u,W,u)
 for(const side of [-1,1]){
   const x=cx+side*Math.min(W*.35,99*u)
   put(speaker,x,floor-18*u,.9,.86+.045*pulse)
   put(customers[side<0?0:4][+(pulse>.36)],x,floor-(53+4*pulse)*u,.85)
   if(gig.chain>=4)put(love,x,floor-(80+5*pulse)*u,.67)
 }
 // 最近の段をステージ上に残し、新しいプリンが落ちるたびに下へ送る。
 const age=t-gig.lastHit,k=Math.min(.98, H*.31/(u*(Math.min(5,gig.hits)*24+20)))
 const bounce=Math.max(0,1-age/.27)
 put(plate,cx,floor-3*u,.88)
 for(let i=Math.max(0,gig.hits-5);i<gig.hits;i++){
   const top=i===gig.hits-1
   const y=floor-u*(6+k*(24*(i-Math.max(0,gig.hits-5))+14))
   const fall=top?bounce*bounce*24*u:0
   const flavor=[puds,berry,matcha,frost][Math.floor(i/3)%4]
   put(flavor[+(gig.chain>0)],cx,y-fall,k*(1+.04*pulse),k*(1-.04*pulse))
   if(top)drawHat((s,x,y,size)=>put(s,x,y,size/u),cx,y-fall+14*u*k,k*u)
 }
 if(!gig.hits)put(puds[0],cx,floor-(39+4*pulse)*u,.96)
 if(age<.38){
   for(let j=0;j<10;j++){
     const a=j*Math.PI/5
     put(j%2?shine:star,cx+Math.cos(a)*u*(25+age*65),floor-u*(32+25*Math.sin(a)+age*75),.75*(1-age/.38))
   }
 }
 const size=Math.max(16*dpr,Math.min(W*.069,H*.053))
 const countdown=t<0?Math.min(4,Math.ceil(-beat)):''
 const headline=gig.resumeAt?'スタート！':t-gig.flash<.44?gig.feedback:countdown||'プリンライブ'
 label(headline,cx,H*.206,size,t-gig.flash<.44&&gig.feedback==='ミス！'?'#ff98b0':'#ffeb89')
 if(gig.chain>=2)label(gig.chain+' コンボ',cx,H*.272,size*.69,'#abfff4')
 // 横向きでも次の音符を同じ拍数だけ先読みできるレーン。
 const y=H*.786,span=Math.min(W*.94,H*1.58),left=cx-span/2
 const targetX=left+span*.17,r=Math.min(span*.075,H*.055),stride=span*.26
 ctx.fillStyle='#ffce78';ctx.fillRect(left,y-r*1.47,span,r*2.94)
 ctx.fillStyle='#251839';ctx.fillRect(left,y-r*1.35,span,r*2.7)
 ctx.save();ctx.beginPath();ctx.rect(left,y-r*1.35,span,2.7*r);ctx.clip()
 for(let i=Math.floor(beat);i<beat+4;i++){
   ctx.fillStyle='#765c85';ctx.fillRect(targetX+(i-beat)*stride,y-r*1.28,u,2.56*r)
 }
 const ring=(radius,color,width)=>{
   ctx.beginPath();ctx.arc(targetX,y,r*radius,0,Math.PI*2)
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 ring(1+pulse*.24,'#fdae6655',r*.13)
 ring(1,'#ffd84d',r*.18)
 if(age<.24)ring(1+age*1.7,'#fff7c5',r*.09)
 for(let i=gig.grades.length;i<gig.track.chart.length;i++){
   const delta=gig.track.chart[i]/2-beat
   const x=targetX+delta*stride
   if(x>left+span+r)break
   const active=Math.abs(delta*2*gig.unit)<=hitWindow
   if(active){ctx.fillStyle='#fff26f';ctx.beginPath();ctx.arc(targetX,y,r*.91,0,Math.PI*2);ctx.fill()}
   put(liveNote,x,y,r/(u*15))
 }
 ctx.restore()
}
