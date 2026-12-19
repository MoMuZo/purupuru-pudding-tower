const $=id=>document.getElementById(id)
function copy(id,img){let el=$(id);el.width=img.width;el.height=img.height;el.getContext('2d').drawImage(img,0,0)}
copy('mini',puds[0]);copy('title',logo);copy('cup',trophy)
const canvas=$('stage'), ctx=canvas.getContext('2d'),dialog=$('modal')
let W,H,P,background,cloth,decor,portrait
function resize(){
 W=canvas.width=canvas.clientWidth;H=canvas.height=canvas.clientHeight
 ctx.imageSmoothingEnabled=false;portrait=W<=H
 P=Math.min(H/240,W/143)
 const t=Math.max(1,H/240)
 background=sky(Math.round(W/t),240);cloth=table(background.width,80)
 decor=Math.min(H/295,W/427)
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
$('audio').onclick=()=>{sound=!sound;save('sound',+sound);$('audio').setAttribute('aria-pressed',sound);tune([660,880])}
let mode,clock=0,timer,phase,x,stack,particles,scroll,perfect,initialBest,missDir
function reset(){
 mode='move';phase=-.35;x=-14;timer=0;scroll=0;stack=[];particles=[];initialBest=best
 $('count').textContent=0;document.body.classList.remove('playing')
}
reset()
function drop(){
 if(mode!=='move'||dialog.open)return
 mode='fall';timer=0;tune([620,420,300],.043)
}
function panel(end){
 copy('mascot',puds[end?(stack.length?1:3):0])
 $('heading').textContent=end?(stack.length>initialBest?'ベストこうしん！':'ゲームオーバー'):'あそびかた'
 $('guide').hidden=end;$('result').hidden=!end
 $('final').textContent=stack.length
 $('record').textContent=stack.length?'ベスト　'+best+' 段':'お皿の真ん中をねらってね！'
 $('resume').textContent=end?'もういちど':stack.length?'つづける':'あそぶ！'
 dialog.showModal()
}
$('help').onclick=()=>panel(false)
$('resume').onclick=()=>dialog.close()
dialog.onclose=()=>{if(mode==='end')reset();document.activeElement.blur()}
canvas.onpointerdown=e=>{if(e.button===0)drop()}
$('drop').onclick=drop
window.onkeydown=e=>{
 if(dialog.open||!['Space','Enter'].includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.target.closest('nav')&&e.target.matches(':focus-visible')&&e.code==='Enter')return
 e.preventDefault();if(!e.repeat)drop()
}
const gap=25
function height(n){return Math.max(0,(n-1)*gap-34)}
function land(){
 const n=stack.length,dx=x-(stack.at(-1)||0)
 if(Math.abs(dx)>(n?17:32)){
   mode='miss';missDir=Math.sign(dx);tune([300,235,196,145],.095,.22);return
 }
 perfect=Math.abs(dx)<=4
 if(perfect)x-=dx
 stack.push(x)
 $('count').textContent=n+1
 if(n+1>best){best=n+1;save('best',best);$('best').textContent=best}
 document.body.classList.add('playing')
 mode='land'
 tune(perfect?[660,830,990,1320]:[392,523+(n%6)*27],.063,.21)
 for(let i=0;i<(perfect?16:7);i++)particles.push({x:x+(Math.random()-.5)*32,vx:(Math.random()-.5)*105,y:-12,vy:-Math.random()*95-18,k:i%3,life:.48+Math.random()*.34})
}
function update(dt){
 clock+=dt;timer+=dt
 let n=stack.length
 if(mode==='move'){
   phase+=dt*(1.15+Math.min(n*.122,2.35))
   const center=stack.at(-1)||0
   const range=Math.min(W/P/2-24,n?57:52)
   x=Math.max(-range+33,Math.min(range-33,center*.55))+Math.sin(phase)*(range-Math.min(Math.abs(center*.55),range-33))
 }else if(mode==='fall'&&timer>=.36){timer=0;land()}
 else if(mode==='land'){
   let t=Math.min(1,timer/.48)
   scroll=height(n-1)+(height(n)-height(n-1))*t*t*(3-2*t)
   if(timer>.53){mode='move';phase=(n%2?1:-1)*Math.PI/2;timer=0;update(0)}
 }else if(mode==='miss'&&timer>.77){mode='end';panel(true)}
 for(let q of particles){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=195*dt}
 particles=particles.filter(q=>q.life>0)
}
function draw(){
 const center=W/2, floor=.733*H+scroll*P, n=stack.length
 const dest=floor-n*gap*P, start=(n?.312:portrait?.48:.445)*H
 const put=(s,x,y,k=P,a=1,b=1)=>ctx.drawImage(s,Math.round(x-s.width*k*a/2),Math.round(y-s.height*k*b/2),Math.round(s.width*k*a),Math.round(s.height*k*b))
 ctx.drawImage(background,0,0,W,H)
 function glitter(x,y,k,delay=0){put(shine,x,y,k*(.81+.19*Math.sin(clock*3+delay)))}
 if(!n){
   const t=$('title').getBoundingClientRect(),y=t.top+t.height*.5
   for(let i of [-1,1]){
    put(star,center+i*t.width*.528,y-3*P,P*.87)
    glitter(center+i*t.width*.482,y+6*P,P*.65,i)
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
 for(let i=Math.max(0,n-10);i<n;i++){
   const age=timer-(n-i-1)*.042
   let s=mode==='land'&&age>0?Math.sin(age*32)*Math.exp(-age*7)*.23:0
   put(atLevel(i)[mode==='land'&&age<.42?1:0],center+stack[i]*P,floor-(i*gap+14*(1-s))*P,P,1+s,1-s)
 }
 let X=center+x*P,Y=start+Math.sin(clock*3.7)*P
 if(mode==='move'){
   let g=Y+5*P
   ctx.fillStyle='#ffffffdf'
   for(let y=g;y<dest-4*P;y+=6*P)ctx.fillRect(Math.round(X-P*.5),Math.round(y),Math.ceil(P),Math.round(3*P))
   ctx.fillStyle='#73304a29'
   ctx.beginPath();ctx.ellipse(X,dest-P,14*P,2.3*P,0,0,Math.PI*2);ctx.fill()
   for(let i of [-1,1]){
    for(let j=0;j<2;j++){
     ctx.fillStyle=j?'#ffffffc4':'#fff'
     for(let k=-3;k<4;k++)ctx.fillRect(Math.round(X+(25+j*4-Math.abs(k))*P*i-P),Math.round(Y+(k-16)*P),Math.ceil(2*P),Math.ceil(P))
    }
   }
 }else if(mode==='fall')Y=start+(dest-start)*(timer/.36)**2
 if(['move','fall','miss','end'].includes(mode)){
   ctx.save()
   if(mode==='miss'||mode==='end'){
    X+=missDir*timer*P*55;Y=dest+P*timer*(485*timer-75)
    ctx.translate(X,Y);ctx.rotate(missDir*timer*5);X=0;Y=0
   }
   const s=mode==='move'?Math.sin(clock*4.4)*.023:0
   put(atLevel(n)[mode==='move'?(clock%3.65>3.49?2:0):3],X,Y-14*P,P,1+s,1-s)
   put(topFruit,X+2*P,Y-(32-25*s)*P,P)
   ctx.restore()
 }
 for(let q of particles){put(q.k?shine:star,center+q.x*P,dest+P*(q.y+gap),P*Math.min(.73,q.life*3))}
 if(mode==='land'&&perfect){
   ctx.font='bold '+Math.round(P*7)+'px dot,monospace';ctx.textAlign='center';ctx.lineWidth=P*1.5;ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.fillStyle='#fff675'
   let y=dest-(15+timer*13)*P;ctx.strokeText('ぴったり！',X,y);ctx.fillText('ぴったり！',X,y)
 }
}
let last=0
function frame(now){
 if(!dialog.open&&!document.hidden){update(Math.min(.05,(now-last)/1000));draw()}
 last=now;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
