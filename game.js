const $=id=>document.getElementById(id)
function copy(id,img){let el=typeof id==='string'?$(id):id;el.width=img.width;el.height=img.height;el.getContext('2d').drawImage(img,0,0)}
copy('mini',puds[0]);copy('title',logo);copy('cup',trophy)
{const icon=document.createElement('link');icon.rel='icon';icon.href=puds[0].toDataURL();document.head.append(icon)}
const slots=[...document.querySelectorAll('.fruits canvas')]
for(const el of [...slots,$('sample')])copy(el,goldFruit)
const canvas=$('stage'), ctx=canvas.getContext('2d'),dialog=$('modal')
let W,H,P,background,cloth,decor,portrait,dpr,ready=false
function resize(){
 // 高精細ディスプレイでもドットがにじまないよう、実ピクセルで描く
 dpr=Math.min(window.devicePixelRatio||1,3)
 W=canvas.width=Math.round(canvas.clientWidth*dpr);H=canvas.height=Math.round(canvas.clientHeight*dpr)
 ctx.imageSmoothingEnabled=false;portrait=W<=H
 P=Math.min(H/240,W/143)
 const t=Math.max(1,H/240)
 background=sky(Math.round(W/t),240);cloth=table(background.width,80)
 decor=Math.min(H/295,W/427)
 // ダイアログ表示中は描画ループが止まっているので、ここで描き直す
 if(ready)draw()
}
resize();window.addEventListener('resize',resize)
function save(k,v){try{localStorage.setItem('purutower-'+k,v)}catch{}}
function read(k){try{return localStorage.getItem('purutower-'+k)}catch{return null}}
let best=Number(read('best'))||0,sound=read('sound')!=='0',ac
$('best').textContent=best
$('audio').setAttribute('aria-pressed',sound)
function tune(notes,d=.07,len=.12){
 if(!sound)return
 try{
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
 notes.forEach((freq,i)=>{
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*d
 o.type='triangle';o.frequency.value=freq;v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+len)
 })
 }catch{}
}
// 音のボタンの動作は music.js にある
let mode,clock=0,timer,phase,x,stack,particles,scroll,perfect,initialBest,missDir
let wobble,amp,combo,perfects,pace,swayTime,maxCombo
let fruitCount,saves,picked,saved,crashed,debris,bend
// 揺れがこの値に達するとタワーが倒れる
const limit=5
const meter=$('meter')
function gauge(){
 const v=Math.min(1,wobble/limit)
 meter.firstElementChild.style.width=v*100+'%'
 meter.dataset.level=v>=.7?2:v>=.4?1:0
 meter.setAttribute('aria-valuenow',Math.round(v*100))
}
const capacity=slots.length,fruitOffset=12,fruitRadius=5,rescueTime=1.12
function refreshTray(){
 slots.forEach((el,i)=>el.classList.toggle('filled',i<fruitCount))
 $('tray').classList.toggle('ready',fruitCount===capacity||mode==='rescue')
 $('reward').textContent=lesson?'金の実 '+fruitCount+'個':mode==='rescue'?'セーフ！':fruitCount===capacity?'おたすけ ON':fruitCount?'あと'+(capacity-fruitCount)+'個！':'3個で復活！'
 $('tray').setAttribute('aria-label','金の実 '+fruitCount+'個。'+$('reward').textContent)
}
// 端に寄ったら、必ずタワーの内側に出す。
function fruitSide(){
 const n=stack.length
 // 金の実は3段に1回だけ。毎回拾って復活を繰り返す抜け道を防ぐ
 if(n%3!==2||fruitCount===capacity)return 0
 const pos=stack[n-1]
 return Math.abs(pos)>16?-Math.sign(pos):(n%2?1:-1)
}
function target(){
 const n=stack.length
 return n?stack[n-1]+sway(n-1,n):0
}
// しかけ付きの注文用。remain は特急の残り秒、slide はつるつるで滑る量
let remain=0,ticking=false,timeUp=false,dirX=1,slide=0,slid=0,shade
const slip=()=>ruleAt(stack.length)==='ice'?dirX*6:0
let zoneNote='',noteTime=0,zoneSeen=-1
// 滑ったあとに止まる位置。金の実の判定と点線の色はここで決める
const aimX=()=>x+(mode==='move'?slip():mode==='fall'?slide:0)
function onFruit(){
 const side=fruitSide()
 return !!side&&Math.abs(aimX()-target()-side*fruitOffset)<=fruitRadius
}
function buzz(v){try{navigator.vibrate?.(v)}catch{}}
let towerGoal=0
function updateTowerGoal(){
 $('towerGoal').hidden=!towerGoal
 if(towerGoal)$('towerGoal').textContent=stack.length>=towerGoal?towerGoal+'段 達成！':'めざせ '+towerGoal+'段　あと'+(towerGoal-stack.length)+'段'
}
function reset(nextOrder=null){
 towerGoal=0;updateTowerGoal()
 lesson=null;zonePatterns=[]
 $('lessonBar').hidden=true
 $('help').setAttribute('aria-label','あそびかた')
 order=nextOrder;delivered=false
 remain=order?.time||0;ticking=false;timeUp=false;slide=0;slid=0
 zoneNote='';noteTime=0;zoneSeen=-1
 document.body.classList.remove('serving')
 mode='move';phase=-.35;x=-14;timer=0;scroll=0;stack=[];particles=[];initialBest=best
 wobble=0;amp=0;combo=0;perfects=0;pace=1;swayTime=0;maxCombo=0
 fruitCount=0;saves=0;picked=false;saved=false;crashed=false;debris=[];bend=0;refreshTray();gauge()
 $('count').textContent=0
 document.body.classList.toggle('playing',!!order)
 updateTicket()
 // タイトルに戻るたびに、スタンプの数を数え直す
 if(typeof refreshStamps==='function')refreshStamps()
}
initCafe()
initDuel()
initTraining()
initLive()
reset()
function drop(){
 if(gig||concert.open||duel||match.open||school.open||card.open||photo.open||mode!=='move'||dialog.open||menu.open)return
 slide=slip();ticking=true
 mode='fall';timer=0;tune([620,420,300],.043)
}
function panel(end){
 if(lesson){reviewLesson(end);return}
 const failed=end&&!order?stack.length-Number(crashed):-1
 $('trainHere').hidden=!zoneAt(failed)
 if(zoneAt(failed))$('trainHere').textContent=zoneNames[zoneAt(failed)]+'を練習する'
 copy('mascot',puds[end?(stack.length?1:3):0])
 $('heading').textContent=end?(stack.length>initialBest?'ベストこうしん！':crashed?'くずれちゃった！':'ゲームオーバー'):'あそびかた'
 $('guide').hidden=end;$('result').hidden=!end
 $('final').textContent=stack.length
 $('record').textContent=stack.length?'ベスト　'+best+' 段':'お皿の真ん中をねらってね！'
 $('detail').hidden=!stack.length
 $('accuracy').textContent='ぴったり '+perfects+'回　最大 '+maxCombo+'連続'
 $('rescues').textContent='金の実 '+(saves*capacity+fruitCount)+'個　復活 '+saves+'回'
 $('receipt').hidden=true
 $('choose').hidden=!order
 $('share').hidden=!end||!!order||!stack.length
 $('share').textContent='結果をシェア'
 $('choose').textContent='注文を選び直す'
 $('resume').textContent=end?'もういちど':stack.length||order?'つづける':'あそぶ！'
 if(order&&end)orderReceipt()
 stampResult(dialog,end)
 dialog.returnValue=''
 dialog.showModal()
}
// 結果を文章で共有する。共有機能がなければコピーする
$('share').onclick=async()=>{
 const text='🍮 ぷるぷるプリンタワーで'+stack.length+'段！\nぴったり'+perfects+'回・最大'+maxCombo+'連続'
 const url=location.protocol.startsWith('http')?location.href:''
 try{
   if(navigator.share)await navigator.share(url?{text,url}:{text})
   else{await navigator.clipboard.writeText(text+(url?'\n'+url:''));$('share').textContent='コピーしたよ！'}
 }catch{}
}
$('help').onclick=()=>{if(gig)pauseGig();else if(mode!=='serve')panel(false)}
$('resume').onclick=()=>dialog.close(order&&delivered&&fulfilled()?'menu':'resume')
dialog.onclose=()=>{
 const end=mode==='end',action=dialog.returnValue
 if(action==='practice'){
   const failed=stack.length-Number(crashed)
   startLesson(failed-(failed-firstZone)%zoneInterval,false,zonePatterns)
 }else if(end||action==='menu')reset(action==='resume'?order:null)
 document.activeElement.blur()
 if(action==='menu')openMenu()
 if(action==='card')openCard(selectedGoal)
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 if(gig)tapGig()
 else if(duel)raceInput(duel.bot||e.clientX<canvas.clientWidth/2?0:1)
 else drop()
}
$('drop').onclick=drop
window.onkeydown=e=>{
 if(match.open||school.open||concert.open||card.open||photo.open)return
 if(gig){
   if(e.code==='Escape'){e.preventDefault();pauseGig()}
   if(['Space','Enter'].includes(e.code)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!(e.target.closest('nav')&&e.target.matches(':focus-visible'))){
     e.preventDefault();if(!e.repeat)tapGig()
   }
   return
 }
 if(lesson&&e.code==='Escape'){e.preventDefault();panel(false);return}
 if(duel){raceKey(e);return}
 if(dialog.open||menu.open||!['Space','Enter'].includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.target.closest('nav,#cafe,#versus,#learn,#gigButton')&&e.target.matches(':focus-visible'))return
 e.preventDefault();if(!e.repeat)drop()
}
const gap=25
function height(n){return Math.max(0,(n-1)*gap-34)}
// タワーのぷるぷる。上の段ほど大きく揺れ、一番下はお皿に固定
function sway(i,n){return amp*Math.sin(swayTime*2.3)*Math.max(0,1-(n-1-i)/8)*Math.min(1,i/2)}
function land(){
 x+=slide;slid=slide;slide=0
 const n=stack.length,dx=x-target()
 if(lesson)recordDrop(dx)
 if(Math.abs(dx)>(n?17:32)){
   missDir=Math.sign(dx)
   if(fruitCount===capacity){
     fruitCount=0;saves++;combo=0;wobble=0;gauge()
     mode='rescue';refreshTray();tune([330,440,659,880,1319],.088,.26);buzz([12,45,22]);return
   }
   mode='miss';tune([300,235,196,145],.095,.22);buzz(90);return
 }
 picked=onFruit()
 if(picked){fruitCount++;refreshTray()}
 perfect=Math.abs(dx)<=4
 saved=false
 // ずれるほど、高いほど揺れが増える。ぴったりは連続するほどよく効く
 if(perfect){x-=dx;combo++;maxCombo=Math.max(combo,maxCombo);perfects++;wobble=Math.max(0,wobble-1-Math.min(combo-1,4)*.2)}
 else{combo=0;wobble+=(Math.abs(dx)/(n?17:32))**1.5*1.6*(1+n/20)}
 stack.push(x-sway(n,n+1))
 $('count').textContent=n+1
 if(towerGoal)updateTowerGoal()
 if(!lesson&&n+1>best){best=n+1;save('best',best);$('best').textContent=best}
 updateTicket()
 if(wobble>=limit){
   if(fruitCount===capacity){fruitCount=0;saves++;saved=true;picked=false;wobble=limit*.5;refreshTray()}
   else{
     wobble=limit;gauge()
     collapse(Math.sign(dx)||1);return
   }
 }
 gauge()
 buzz(perfect?[12,40,12]:10)
 document.body.classList.add('playing')
 mode='land'
 if(saved)tune([330,440,659,880,1319],.088,.26)
 else if(picked)tune(fruitCount===capacity?[784,988,1175,1568]:[740,988,1175],.075,.19)
 else tune(perfect?[660,830,990,1320].map(f=>f*2**(Math.min(combo-1,7)/12)):[392,523+(n%6)*27],.063,.21)
 for(let i=0;i<(perfect?16:7);i++)particles.push({x:x+(Math.random()-.5)*32,vx:(Math.random()-.5)*105,y:-12,vy:-Math.random()*95-18,k:i%3,life:.48+Math.random()*.34})
}
function collapse(dir){
 const n=stack.length,from=Math.max(0,n-10)
 debris=[]
 for(let i=from;i<n;i++){
   const k=i-from+1
   debris.push({i,x:stack[i]+sway(i,n),vx:dir*(6+k*8)+(Math.random()-.5)*14,vy:-(15+Math.random()*40),vr:dir*(.6+Math.random()*2)*(.5+k*.12)})
 }
 mode='crash';crashed=true;timer=0
 tune([392,330,262,196,147,110],.11,.3);buzz([60,40,120])
}
function speed(n){return Math.min(6,1.15+Math.min(n,19)*.122+Math.max(0,n-19)*.03)}
function spawn(n){
 // 練習の再挑戦では、同じ段で同じ動きが出る。演出用の乱数には影響しない。
 let pattern=lesson?.patterns[n-lesson.start]
 if(!lesson&&!order&&zoneAt(n)){
   const idx=(n-firstZone)%zoneInterval
   if(!idx)zonePatterns=[]
   pattern=zonePatterns[idx]={curve:Math.random(),side:Math.random(),pace:Math.random()}
 }
 // 10段目からは動きに緩急がつく。プラスだと真ん中で速く、マイナスだと端で速い
 bend=n<10?0:((pattern?.curve??Math.random())*.65-.4)*Math.min(1,.4+(n-10)/10)

 // ゾーンの出入りを知らせる。ぬけたら揺れが回復する
 if(!order&&!lesson&&n!==zoneSeen){
   zoneSeen=n
   const now=zoneAt(n),was=zoneAt(n-1)
   if(now&&now!==was){zoneNote=zoneNames[now]+'ゾーン！';noteTime=2;tune([523,494,440],.09,.16)}
   else if(!now&&was){
     wobble=Math.max(0,wobble-1.5);gauge()
     zoneNote='ゾーン突破！ ゆれ回復';noteTime=2;tune([659,784,1047,1319],.07,.18)
   }
 }
 const side=n<5?(n%2?1:-1):(pattern?.side??Math.random())<.5?1:-1
 pace=n<5?1:.88+(pattern?.pace??Math.random())*.3
 dirX=-side
 mode='move';phase=side*Math.PI/2;timer=0
 move(n,0)
}
function move(n,dt){
 const before=x
 phase+=dt*speed(n)*pace*(ruleAt(n)==='rush'?(order?1.35:1.3):1)
 const center=stack.at(-1)||0
 const range=Math.min(W/P/2-24,n?57:52)
 const offset=Math.max(-range+33,Math.min(range-33,center*.55))
 x=offset+Math.sin(phase+bend*Math.sin(2*phase))*(range-Math.abs(offset))
 if(dt&&x!==before)dirX=Math.sign(x-before)
}
function update(dt){
 if(lesson?.slow&&mode==='move')dt*=.7
 clock+=dt;timer+=dt;noteTime=Math.max(0,noteTime-dt)
 let n=stack.length
 // 落下中は狙いを固定。タップ時の点線と実際の着地点が一致する。
 if(mode!=='fall'){
   swayTime+=dt
   amp+=(Math.min(9,wobble*1.7+Math.min(n,30)*.03)-amp)*Math.min(1,dt*3)
 }
 // 特急の注文は、最初の1個を落とした時から時間が減る
 if(order?.time&&ticking&&['move','fall','land','rescue'].includes(mode)){
   const shown=Math.ceil(remain)
   remain=Math.max(0,remain-dt)
   if(Math.ceil(remain)!==shown){updateTicket();if(remain&&remain<=5)tune([880],.05,.06)}
   if(!remain&&mode==='move'){
     timeUp=true;mode='end';tune([300,235,196,145],.095,.22);buzz(90);panel(true);return
   }
 }
 if(mode==='move'){
   move(n,dt)
 }else if(mode==='fall'&&timer>=.36){timer=0;land()}
 else if(mode==='land'){
   let t=Math.min(1,timer/.48)
   scroll=height(n-1)+(height(n)-height(n-1))*t*t*(3-2*t)
   if(timer>(picked?.72:.53)){
     if(order&&n===order.goal)deliver()
     else if(lesson&&n===lesson.start+zoneLength){mode='end';panel(true)}
     else spawn(n)
   }
 }else if(mode==='serve'){
   if(timer>1.95){mode='end';panel(true)}
 }else if(mode==='rescue'){
   if(timer>=rescueTime){spawn(n);refreshTray()}
 }else if((mode==='miss'&&timer>.77)||(mode==='crash'&&timer>1.35)){mode='end';panel(true)}
 for(let q of particles){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=195*dt}
 particles=particles.filter(q=>q.life>0)
}
function draw(){
 if(gig){drawGig();return}
 if(duel){drawRace();return}
 const center=W/2, floor=.733*H+scroll*P, n=stack.length
 const dest=floor-n*gap*P, start=(n||order||towerGoal ? (portrait&&H/dpr<655 ? .35 : .312) : portrait ? .48 : .445)*H
 const put=(s,x,y,k=P,a=1,b=1)=>ctx.drawImage(s,Math.round(x-s.width*k*a/2),Math.round(y-s.height*k*b/2),Math.round(s.width*k*a),Math.round(s.height*k*b))
 ctx.drawImage(background,0,0,W,H)
 function glitter(x,y,k,delay=0){put(shine,x,y,k*(.81+.19*Math.sin(clock*3+delay)))}
 // 高く積むほど夕焼け→星空へ
 const level=scroll/gap,dusk=Math.min(1,Math.max(0,(level-8)/10)),night=Math.min(1,Math.max(0,(level-20)/14))
 if(dusk){
   const g=ctx.createLinearGradient(0,0,0,H)
   g.addColorStop(0,`rgba(120,70,170,${.5*dusk*(1-night)})`);g.addColorStop(1,`rgba(255,130,80,${.55*dusk*(1-night)})`)
   ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
   ctx.fillStyle=`rgba(22,20,72,${.72*night})`;ctx.fillRect(0,0,W,H)
   ctx.globalAlpha=night
   for(let i=0;i<14;i++)glitter(W*((i*.381+.07)%1),H*((i*.618+.11)%.8),P*(.45+i%3*.2),i*1.7)
   ctx.globalAlpha=1
 }
 if(delivered){drawDelivery(put);return}
 if(!n&&!order&&!towerGoal){
   const t=$('title').getBoundingClientRect(),y=(t.top+t.height*.5)*dpr,tw=t.width*dpr
   for(let i of [-1,1]){
    put(star,center+i*tw*.528,y-3*P,P*.87)
    glitter(center+i*tw*.482,y+6*P,P*.65,i)
   }
 }
 if(floor<H+20*P){
   let edge=floor-8*P
   ctx.drawImage(cloth,0,Math.round(edge),W,Math.ceil(H/3))
   let a=portrait?.088:Math.min(.155,Math.max(.1,.5-82*P/W))
   put(soda,a*W,edge-17*decor,decor)
   put(cake,W-a*W,edge-3*decor,decor)
   glitter(a*W-28*decor,edge-52*decor,decor,.25);glitter(W-a*W+21*decor,edge-33*decor,decor,2)
   ctx.fillStyle='#b451664c'
   ctx.beginPath();ctx.ellipse(center,floor+7*P,46*P,6*P,0,0,Math.PI*2);ctx.fill()
   put(plate,center,floor+P)
   glitter(center-37*P,floor-4*P,P*.78);glitter(center+35*P,floor+3*P,P*.6,2)
 }
 for(const d of debris){
   // 少しぐらついてから崩れ落ちる
   const t=Math.max(0,timer-.28),shake=t?0:Math.sin(timer*55)*1.6*(d.i-debris[0].i+1)/debris.length
   ctx.save();ctx.translate(center+(d.x+shake+d.vx*t)*P,floor-(d.i*gap+14)*P+(d.vy*t+290*t*t)*P);ctx.rotate(d.vr*t)
   put(atLevel(d.i)[3],0,0);ctx.restore()
 }
 for(let i=crashed?n:Math.max(0,n-10);i<n;i++){
   const age=timer-(n-i-1)*.042
   let s=mode==='land'&&age>0?Math.sin(age*32)*Math.exp(-age*7)*.23:0
   const scared=amp>4.5&&i>n-4&&mode!=='land'
   put(atLevel(i)[mode==='land'&&age<.42?1:scared?3:0],center+(stack[i]+sway(i,n)-(i===n-1&&mode==='land'?slid*Math.max(0,1-timer/.25)**2:0))*P,floor-(i*gap+14*(1-s))*P,P,1+s,1-s)
 }
 let X=center+x*P,Y=start+Math.sin(clock*3.7)*P
 const aimed=onFruit()
 if((mode==='move'||mode==='fall')&&fruitSide()){
   const fx=center+P*(target()+fruitSide()*fruitOffset)
   const fy=dest-(9+Math.sin(clock*4))*P
   put(goldFruit,fx,fy,P*(aimed?.93:.8))
   glitter(fx+7*P,fy-4*P,P*.47)
   if(aimed)glitter(fx-7*P,fy+2*P,P*.6)
 }
 if(mode==='move'){
   let g=Y+5*P
   ctx.fillStyle=aimed?'#ffdb36':'#ffffffdf'
   for(let y=g;y<dest-(aimed?18:4)*P;y+=6*P)ctx.fillRect(Math.round(X-P*.5),Math.round(y),Math.ceil(P),Math.round(3*P))
   ctx.fillStyle=aimed?'#ffaf2388':'#73304a29'
   ctx.beginPath();ctx.ellipse(X,dest-P,14*P,2.3*P,0,0,Math.PI*2);ctx.fill()
   for(let i of [-1,1]){
    for(let j=0;j<2;j++){
     ctx.fillStyle=j?'#ffffffc4':'#fff'
     if(X+i*30*P<0||X+i*30*P>W)continue
     for(let k=-3;k<4;k++)ctx.fillRect(Math.round(X+(25+j*4-Math.abs(k))*P*i-P),Math.round(Y+(k-16)*P),Math.ceil(2*P),Math.ceil(P))
    }
   }
 }else if(mode==='fall')Y=start+(dest-start)*(timer/.36)**2
 const lightX=X,lightY=Y
 if(mode==='rescue'){
   const t=timer/rescueTime,lift=Math.max(0,(t-.22)/.78)
   const side=missDir*Math.min(10,W/(2*P)-Math.abs(x)-18)
   const drift=Math.min(1,t/.22)
   const rx=center+P*(x+side*drift)*(1-lift)
   const ry=dest+(18*drift*drift*(1-lift)+(start-dest)/P*lift-8*Math.sin(Math.PI*lift))*P
   ctx.save()
   ctx.globalAlpha=Math.min(1,(1-t)*6)
   for(const dir of [-1,1]){
     ctx.save();ctx.translate(rx+dir*18*P,ry-12*P);ctx.scale(-dir,1)
     ctx.rotate(.43*Math.sin(timer*25));put(wing,-8*P,-4*P);ctx.restore()
   }
   put(atLevel(n)[t<.25?3:1],rx,ry-14*P)
   put(goldFruit,rx,ry-34*P,P*.95)
   ctx.restore()
 }
 if(!crashed&&!lesson?.cleared&&['move','fall','miss','end'].includes(mode)){
   ctx.save()
   if(mode==='miss'||(mode==='end'&&!timeUp)){
    X+=missDir*timer*P*55;Y=dest+P*timer*(485*timer-75)
    ctx.translate(X,Y);ctx.rotate(missDir*timer*5);X=0;Y=0
   }
   const s=mode==='move'?Math.sin(clock*4.4)*.023:0
   put(atLevel(n)[mode==='move'?(clock%3.65>3.49?2:0):3],X,Y-14*P,P,1+s,1-s)
   drawHat(put,X,Y,P,1-s)
   // 金のプリンはきらきら光る
   if(pudSkin===skins.gold&&mode==='move'&&atLevel(n)===pudSkin){glitter(X-24*P,Y-20*P,P*.5);glitter(X+23*P,Y-8*P,P*.4,2)}
   ctx.restore()
 }
 for(let q of particles){put(q.k?shine:star,center+q.x*P,dest+P*(q.y+gap),P*Math.min(.73,q.life*3))}
 if(ruleAt(n)==='dark'&&!crashed){
   // 粗いマスで暗がりを描き、プリンの周りだけ明るくする。タワーの上はほんのり見える
   const cell=2*P,w=Math.ceil(W/cell),h=Math.ceil(H/cell)
   shade??=document.createElement('canvas')
   if(shade.width!==w||shade.height!==h){shade.width=w;shade.height=h}
   const c=shade.getContext('2d')
   c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.fillStyle='#120d2aea';c.fillRect(0,0,w,h)
   c.globalCompositeOperation='destination-out'
   const glow=(gx,gy,r,a)=>{
     const g=c.createRadialGradient(gx/cell,gy/cell,0,gx/cell,gy/cell,r/2)
     g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.8})`);g.addColorStop(1,'rgba(0,0,0,0)')
     c.fillStyle=g;c.fillRect(0,0,w,h)
   }
   const lit=mode==='move'||mode==='fall'||(mode==='end'&&timeUp)
   if(lit)glow(lightX,lightY-14*P,34+Math.sin(clock*9)*.8,1)
   glow(center+(n?stack[n-1]+sway(n-1,n):0)*P,dest+10*P,lit?24:40,lit?.3:.95)
   ctx.drawImage(shade,0,0,w*cell,h*cell)
 }
 if(lesson?.slow&&mode==='move')drawGuide(center,dest)
 const banner=order&&!n&&mode==='move'?order.intro:noteTime&&mode==='move'?zoneNote:''
 if(banner){
   ctx.font='bold '+Math.round(P*7)+'px dot,monospace';ctx.textAlign='center';ctx.lineWidth=P*1.5;ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.fillStyle='#fff675'
   const size=Math.min(1,(W-8*P)/ctx.measureText(banner).width)
   ctx.font='bold '+Math.round(P*7*size)+'px dot,monospace'
   const y=start+(26+Math.sin(clock*3))*P
   ctx.strokeText(banner,center,y);ctx.fillText(banner,center,y)
 }
 if(mode==='land'&&(perfect||picked||saved)){
   ctx.font='bold '+Math.round(P*7)+'px dot,monospace';ctx.textAlign='center';ctx.lineWidth=P*1.5;ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.fillStyle='#fff675'
   const msg=saved?'セーフ！':picked?(fruitCount===capacity?'おたすけ ON！':'金の実 +1'):(combo>1?'ぴったり x'+combo+'！':'ぴったり！')
   const margin=ctx.measureText(msg).width/2+3*P
   const labelX=Math.max(margin,Math.min(W-margin,X))
   const y=dest-(15+timer*13)*P
   ctx.strokeText(msg,labelX,y);ctx.fillText(msg,labelX,y)
 }
}
let last=0
function frame(now){
 if(!dialog.open&&!menu.open&&!match.open&&!school.open&&!concert.open&&!card.open&&!photo.open&&!document.hidden){
   const dt=Math.min(.05,(now-last)/1000)
   if(gig)advanceGig()
   else if(duel)updateRace(dt)
   else update(dt)
   // music.js の読み込みが遅れても、描画ループは止めない
   if(!gig&&typeof musicTick==='function')musicTick(dt)
   draw()
 }
 last=now;requestAnimationFrame(frame)
}
ready=true;requestAnimationFrame(frame)
// ホーム画面に追加でき、オフラインでも遊べるようにする。ファイルを直接開いたときは使わない
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
}
