// 左右のプレイヤーは同じ移動・着地判定を使用。CPU は落とすタイミングだけを決める。
const match=document.getElementById('match')
const opponents=[
 {guest:0,level:'やさしい',error:29,wait:.24},
 {guest:4,level:'ふつう',error:20,wait:.1},
 {guest:5,level:'つよい',error:10,wait:0}
]
const raceGoal=8
// 金の実を先に取ると、相手の次の2個にしかけが付く。注文モードのしかけと同じ3種類
const curses={ice:'つるつる',dark:'まっくら',rush:'はやい'}
const cherryFirst=3,cherryEvery=4.5,curseCount=2
// 2段以上リードされたら、ホイップに合わせて追い上げられる。
const creamRadius=13
const creamEdge=24
function hasCream(lane){
 if(lane.state==='fall')return lane.cream
 if(lane.state!=='swing')return false
 if(duel.help>=0)return lane.i===duel.help
 return duel.lanes[1-lane.i].pile.length-lane.pile.length>=2
}
let duel=null
function initDuel(){
 $('versus').onclick=()=>{if(!order&&!stack.length&&mode==='move')raceDialog('select')}
 $('pause').onclick=pauseRace
 $('duo').onclick=()=>startRace(null)
 copy('whipIcon',whip)
 $('whipMode').onchange=showWhipHint
 showWhipHint()
 $('exitRace').onclick=endRace
 $('change').onclick=()=>raceDialog('select')
 $('again').onclick=()=>{
   if(duel.winner===null)match.close()
   else startRace(duel.bot)
 }
 match.oncancel=e=>{
   e.preventDefault()
   if(duel&&duel.winner===null&&$('players').hidden)match.close()
   else endRace()
 }
 for(let i=0;i<2;i++){
   const pad=$('pad'+i)
   pad.onpointerdown=e=>{if(e.button===0){e.preventDefault();raceInput(i)}}
   pad.onclick=e=>{if(!e.detail)raceInput(i)}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRace()})
}
function showWhipHint(){
 const side=Number($('whipMode').value)
 $('whipHint').textContent=side<0?'遅れた方にホイップが出るよ。':
   (side+1)+'Pだけ毎回ホイップ付き！'
}
function pauseRace(){
 if(duel&&!match.open&&duel.winner===null)raceDialog('pause')
}
function raceDialog(view){
 const select=view==='select',result=view==='result'
 $('players').hidden=!select
 $('again').hidden=$('change').hidden=select
 $('rules').hidden=result
 $('whipWhen').textContent=view==='pause'&&duel.help>=0?(duel.help+1)+'Pは毎回ホイップ付き！':'2段遅れるとホイップ出現！'
 $('totals').hidden=!result
 $('standings').hidden=!result
 $('champ').hidden=!result
 $('again').textContent=result?'再戦する':'つづける'
 $('matchTitle').textContent=select?'プリン対戦':'ひとやすみ'
 if(select){
   $('bots').replaceChildren()
   for(const bot of opponents){
     const button=document.createElement('button')
     const wins=Number(read('wins-'+bot.guest))||0
     button.innerHTML='<canvas></canvas><b>'+orders[bot.guest].name+'</b><span>'+bot.level+'</span><small>'+wins+'勝</small>'
     copy(button.firstChild,customers[bot.guest][+!!wins])
     button.onclick=()=>startRace(bot)
     $('bots').append(button)
   }
 }else if(result){
   const [a,b]=duel.lanes,w=duel.winner
   $('totals').textContent='ホイップ成功　'+a.creams+' 対 '+b.creams+'\nおじゃま解除　'+a.clears+' 対 '+b.clears
   const name=w===0?'1P':duel.other
   $('matchTitle').textContent=w===2?'引き分け！':name+'の勝ち！'
   copy('champ',w===2?trophy:w===0?berry[1]:duel.bot?customers[duel.bot.guest][1]:frost[1])
   $('standings').textContent='1P　'+a.pile.length+' 対 '+b.pile.length+'　'+duel.other+'\n'+duel.elapsed.toFixed(1)+'秒で決着！'
 }
 stampResult(match,result)
 if(!match.open)match.showModal()
 if(select)$('bots').firstChild.focus({preventScroll:true})
 else $('again').focus({preventScroll:true})
 match.scrollTop=0
}
function endRace(){
 match.close();duel=null
 document.body.classList.remove('racing')
 $('arena').hidden=true
 reset();draw();document.activeElement.blur()
}
function startRace(bot){
 match.close()
 document.activeElement.blur()
 const other=bot?orders[bot.guest].name:'2P'
 const help=bot?-1:Number($('whipMode').value)
 duel={bot,other,help,lanes:[],elapsed:0,countdown:1.95,winner:null,celebrate:0,cherry:false,wait:cherryFirst,toss:null}
 for(let i=0;i<2;i++){
   const lane={i,bot:i?bot:null,pile:[],chain:0,round:0,notice:'',flash:0,
     hex:null,curse:null,claim:false,dir:1,cream:false,creams:0,clears:0,burst:0}
   duel.lanes.push(lane)
   nextPiece(lane)
   $('score'+i).textContent='0'
 }
 $('arena').hidden=false
 document.body.classList.add('racing')
 $('rival').textContent=other
 copy('pOne',berry[0]);copy('pTwo',bot?customers[bot.guest][0]:frost[0])
 $('signal').textContent='3'
 $('raceTime').textContent='0.0秒'
 $('pad0').innerHTML=bot?'<kbd>SPACE</kbd> おとす！':'<kbd>F</kbd> 1P おとす'
 $('pad1').hidden=!!bot
 $('pads').classList.toggle('solo',!!bot)
 tune([440])
 draw()
}
function nextPiece(lane){
 const side=(lane.round+lane.i)%2?1:-1
 lane.round++
 lane.state='swing';lane.t=0
 lane.center=lane.pile.at(-1)||0
 lane.span=44-Math.abs(lane.center)
 lane.side=side
 lane.x=lane.center+side*lane.span
 lane.curse=null
 if(lane.hex){
   lane.curse=lane.hex.kind
   if(--lane.hex.left<=0)lane.hex=null
 }
 const curse=lane.curse
 lane.speed=(1.65+lane.pile.length*.116)*(curse==='rush'?1.5:1)
 if(lane.bot){
   const skip=Math.random()<lane.bot.wait?Math.PI:0
   // CPU もしかけで狙いが乱れる。つるつるは滑る量の半分だけ読んで落とす
   const blur=curse==='dark'?1.7:curse==='rush'?1.4:1
   const offset=(Math.random()*2-1)*lane.bot.error*blur-(curse==='ice'?3:0)
   lane.release=(Math.PI/2+skip+Math.asin(Math.max(-1,Math.min(1,offset/lane.span))))/lane.speed
 }
}
// プリンが今どちらへ進んでいるか
const heading=lane=>-lane.side*Math.sign(Math.sin(lane.speed*lane.t))||-lane.side
function release(lane,cream=hasCream(lane)){
 // 判定は落とした瞬間に固定し、落下中の相手の着地には左右されない。
 lane.cream=cream
 lane.dir=heading(lane)
 lane.state='fall';lane.t=0
 tune(lane.i?[560,390]:[680,480],.045,.09)
}
function raceInput(i){
 if(!duel||match.open||duel.countdown>0||duel.winner!==null)return
 const lane=duel.lanes[i]
 if(lane.bot||lane.state!=='swing')return
 release(lane)
}
function raceKey(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.code==='Escape'){e.preventDefault();pauseRace();return}
 if(e.target.closest('button')&&e.target.matches(':focus-visible')&&['Enter','Space'].includes(e.code))return
 if(['Space','Enter','KeyF','KeyJ'].includes(e.code)){
   e.preventDefault()
   raceInput(e.code==='KeyJ'?1:0)
 }
}
function raceLand(lane){
 if(lane.curse==='ice')lane.x+=lane.dir*6
 const dx=lane.x-lane.center
 lane.t=0;lane.flash=.48
 lane.fromLevel=lane.pile.length
 if(Math.abs(dx)>(lane.cream?creamEdge:lane.pile.length?17:24)){
   lane.chain=0;lane.state='miss';lane.notice='ミス！'
   tune([270,190],.09);return
 }
 const nice=Math.abs(dx)<=5
 lane.chain=nice?lane.chain+1:0
 const hitCream=lane.cream&&Math.abs(dx)<=creamRadius
 const boosted=hitCream&&lane.pile.length<raceGoal-1
 const cleared=(hitCream||nice)&&!!(lane.curse||lane.hex)
 if(cleared){
   lane.hex=null;lane.curse=null;lane.clears++
 }
 if(hitCream)lane.creams++
 if(boosted||cleared)lane.burst=.62
 const twin=(boosted||lane.chain===2)&&lane.pile.length<raceGoal-1
 if(lane.chain===2)lane.chain=0
 lane.state='bounce'
 // お皿の中央に少し寄せて、両レーンのプリンを画面内に保つ。
 lane.x=nice||boosted?lane.center:Math.max(-14,Math.min(14,lane.x))
 lane.pile.push(lane.x)
 if(twin)lane.pile.push(lane.x)
 lane.notice=twin?(cleared?'解除！ +2':boosted?'ホイップ +2':'ダブル！ +2'):
             cleared?'解除！':nice?'ぴったり！':''
 lane.claim=(nice||hitCream)&&duel.cherry
 $('score'+lane.i).textContent=lane.pile.length
 tune(boosted?[784,1175,1568]:cleared?[988,1319]:twin?[660,880,1100,1320]:nice?[659,988]:[523],.055,.14)
 if(!lane.bot)buzz(twin?[16,30,16]:9)
}
function advanceLane(lane,dt,cream){
 lane.flash=Math.max(0,lane.flash-dt)
 lane.burst=Math.max(0,lane.burst-dt)
 lane.t+=dt
 if(lane.state==='swing'){
   lane.x=lane.center+lane.side*lane.span*Math.cos(lane.speed*lane.t)
   if(lane.bot&&lane.t>=lane.release)release(lane,cream)
 }else if(lane.state==='fall'){
   if(lane.t>=.32)raceLand(lane)
 }else if(lane.t>=(lane.state==='miss'?.78:.35))nextPiece(lane)
}
function updateRace(dt){
 if(duel.winner!==null){
   duel.celebrate+=dt
   if(duel.celebrate>=1.05)raceDialog('result')
   return
 }
 if(duel.countdown>0){
   duel.countdown=Math.max(0,duel.countdown-dt)
   const word=duel.countdown?String(Math.ceil(duel.countdown/.65)):'スタート！'
   if($('signal').textContent!==word){$('signal').textContent=word;tune([duel.countdown?440:880])}
   return
 }
 duel.elapsed+=dt
 if(duel.elapsed>.48&&$('signal').textContent)$('signal').textContent=''
 const elapsed=duel.elapsed.toFixed(1)+'秒'
 if($('raceTime').textContent!==elapsed)$('raceTime').textContent=elapsed
 // 両側を更新してから決着を判定。同フレームなら引き分け。
 const creams=duel.lanes.map(hasCream)
 for(const lane of duel.lanes)advanceLane(lane,dt,creams[lane.i])
 if(duel.toss&&(duel.toss.t+=dt)>=.45)duel.toss=null
 if(!duel.cherry&&(duel.wait-=dt)<=0){duel.cherry=true;tune([1175,1568],.06,.1)}
 // 金の実も同着なら、どちらのものにもならない
 const takers=duel.lanes.filter(lane=>lane.claim)
 for(const lane of takers)lane.claim=false
 if(takers.length){
   duel.cherry=false;duel.wait=cherryEvery
   if(takers.length===1){
     const [taker]=takers,rival=duel.lanes[1-taker.i]
     const kinds=Object.keys(curses)
     rival.hex={kind:kinds[Math.floor(Math.random()*kinds.length)],left:curseCount}
     duel.toss={to:rival.i,t:0}
     if(taker.notice==='ぴったり！')taker.notice='金の実ゲット！'
     tune([784,988,1319],.06,.15)
     if(!rival.bot)buzz([30,30,30])
   }else for(const lane of takers)lane.notice='あいこ！'
 }
 const [a,b]=duel.lanes.map(lane=>lane.pile.length===raceGoal)
 if(!a&&!b)return
 duel.winner=a&&b?2:a?0:1
 $('signal').textContent=a&&b?'引き分け！':(a?'1P':duel.other)+' 勝利！'
 if(a&&!b&&duel.bot){
   const key='wins-'+duel.bot.guest
   save(key,(Number(read(key))||0)+1)
 }
 tune([523,659,784,1047],.1,.27)
}

function drawRace(){
 const compact=H/dpr<=530
 const floor=H*(compact?.764:.795),start=H*(compact?.38:.35)
 // 着地後に少しずつ両レーンを引いて、最上段と次のプリンの間に隙間を残す。
 const level=Math.max(...duel.lanes.map(lane=>{
   if(lane.state!=='bounce')return lane.pile.length
   const progress=Math.min(1,(lane.t+duel.celebrate)/.33)
   return lane.fromLevel+(lane.pile.length-lane.fromLevel)*progress
 }))
 const k=Math.min(W/276,H/282,(floor-start)/(Math.min(7,level)*gap+29))
 const put=(s,x,y,scale=1,sy=scale)=>{
   const w=Math.round(s.width*k*scale),h=Math.round(s.height*k*sy)
   ctx.drawImage(s,Math.round(x-w/2),Math.round(y-h/2),w,h)
 }
 ctx.drawImage(background,0,0,W,H)
 ctx.fillStyle='#ffbdcf66';ctx.fillRect(0,0,W/2,H)
 ctx.fillStyle='#77baff44';ctx.fillRect(W/2,0,W/2,H)
 ctx.drawImage(cloth,0,Math.round(floor-6*k),W,Math.ceil(H/3))
 ctx.fillStyle='#66baf2aa';ctx.fillRect(W/2,Math.round(floor-6*k),W/2,H)
 ctx.fillStyle='#fff9e7'
 for(let y=0;y<H;y+=8*k)ctx.fillRect(Math.round(W/2-k*.6),Math.round(y),Math.ceil(k*1.2),Math.ceil(5*k))
 if(W/H>1.25){
   const decorSize=Math.min(H/390,W/630)
   put(soda,W*.075,floor-25*decorSize,decorSize/k)
   put(cake,W*.925,floor-14*decorSize,decorSize/k)
 }
 for(const lane of duel.lanes){
   const mid=W*(lane.i?.75:.25),n=lane.pile.length,top=floor-n*gap*k
   const flavor=lane.i?frost:berry
   const left=lane.i*W/2
   ctx.save()
   ctx.beginPath();ctx.rect(left,0,W/2,H);ctx.clip()
   put(plate,mid,floor+k)
   for(let i=0;i<n;i++){
     const jump=lane.state==='bounce'?Math.sin(lane.t*28)*.2*Math.exp(-8*lane.t):0
     put(flavor[lane.state==='bounce'||duel.winner===lane.i?1:0],mid+lane.pile[i]*k,floor-(gap*i+14*(1-jump))*k,1+jump,1-jump)
   }
   const x=mid+lane.x*k
   const cream=hasCream(lane)&&duel.winner===null
   const aim=lane.x+(lane.curse==='ice'?heading(lane)*6:0)
   const inside=cream&&Math.abs(aim-lane.center)<=creamRadius
   if(lane.state==='swing'){
     const almost=Math.abs(aim-lane.center)<=5
     ctx.fillStyle=almost?'#ffdb38':inside?'#00b28a':'#ffffffde'
     for(let y=start+4*k;y<top-3*k;y+=6*k)ctx.fillRect(Math.round(x-k*.6),Math.round(y),Math.ceil(k*1.2),Math.ceil(k*3))
     ctx.fillStyle='#5f335131'
     ctx.beginPath();ctx.ellipse(x,top-k,13*k,2*k,0,0,Math.PI*2);ctx.fill()
   }
   if(lane.state!=='bounce'){
     const miss=lane.state==='miss',t=lane.t
     const y=miss?top+k*t*(525*t-72):lane.state==='fall'?start+(top-start)*(t/.32)**2:start+Math.sin(duel.elapsed*4)*k
     ctx.save()
     ctx.translate(x+(miss?Math.sign(lane.x-lane.center)*t*k*65:0),y)
     if(miss)ctx.rotate(Math.sign(lane.x-lane.center)*t*6)
     put(flavor[miss?3:lane.chain?1:0],0,-14*k)
     if(lane.chain&&n<raceGoal-1)put(star,0,-34*k,1.24)
     else if(lane.bot)put(ears[lane.bot.guest],0,-31*k,.9)
     else if(lane.i===0)drawHat((s,x,y,size)=>put(s,x,y,size/k),0,0,k)
     else put(topFruit,2*k,-32*k)
     ctx.restore()
   }
   if(lane.curse==='dark'&&duel.winner===null){
     // 落とすプリンの周りだけ明るい
     const bounce=lane.state==='bounce'
     const lx=x,ly=bounce?top+10*k:lane.state==='fall'?start+(top-start)*(lane.t/.32)**2-14*k:start-14*k
     const g=ctx.createRadialGradient(lx,ly,0,lx,ly,(bounce?46:36)*k)
     g.addColorStop(0,'#120d2a00');g.addColorStop(.55,'#120d2a22');g.addColorStop(1,'#120d2ae0')
     ctx.fillStyle=g;ctx.fillRect(left,0,W/2,H)
   }
   // まっくらのときにも救済範囲だけは分かるようにする。
   if(cream){
     const cx=mid+lane.center*k
     const active=lane.state==='swing'
     put(whip,cx,top-6*k)
     if(active){
       const size=Math.round(Math.max(k*6.8,13*dpr))
       ctx.font='bold '+size+'px dot,monospace'
       ctx.textAlign='center';ctx.strokeStyle=ink;ctx.lineWidth=Math.max(3*dpr,k*1.5);ctx.lineJoin='round'
       ctx.fillStyle=inside?'#70ffce':milk
       const label=n===raceGoal-1?'ホイップ':'ホイップ +2'
       const y=H*(compact?.847:.856)
       ctx.strokeText(label,mid,y);ctx.fillText(label,mid,y)
       if(inside){
         for(const side of [-1,1])put(shine,cx+side*20*k,top-12*k,1+.2*Math.sin(duel.elapsed*8))
       }
     }
   }
   if(lane.burst&&duel.winner===null){
     const f=1-lane.burst/.62
     for(let j=0;j<10;j++){
       const a=j*Math.PI/5
       put(j%2?shine:star,mid+lane.center*k+Math.cos(a)*k*(19+f*22),top+k*(10+Math.sin(a)*(12+20*f)),1-f)
     }
   }
   const kind=lane.curse||lane.hex?.kind
   if(kind&&duel.winner===null){
     const size=Math.round(Math.max(k*7,13*dpr)),y=H*(compact?.20:.172)+size
     ctx.font='bold '+size+'px dot,monospace'
     ctx.textAlign='center';ctx.lineWidth=Math.max(3*dpr,k*1.5);ctx.lineJoin='round'
     ctx.strokeStyle=ink;ctx.fillStyle={ice:'#bfeaff',dark:'#d7c2ff',rush:'#ffb0a6'}[kind]
     const text=curses[kind]+' ×'+((lane.curse?1:0)+(lane.hex?.left||0))
     ctx.strokeText(text,mid,y);ctx.fillText(text,mid,y)
   }
   if(lane.flash&&lane.notice&&duel.winner===null){
     const jump=(.48-lane.flash)*18
     const y=top-(13+jump)*k
     ctx.font='bold '+Math.round(Math.max(k*8,14*dpr))+'px dot,monospace'
     ctx.textAlign='center';ctx.lineWidth=Math.max(3*dpr,k*1.6);ctx.lineJoin='round'
     ctx.strokeStyle=ink;ctx.fillStyle=lane.state==='miss'?milk:'#fff477'
     ctx.strokeText(lane.notice,mid,y);ctx.fillText(lane.notice,mid,y)
   }
   if(duel.winner===lane.i){
     put(crown,mid+lane.x*k,top-8*k,1.1)
     for(let i=0;i<23;i++)put(i%2?shine:star,left+W*.5*(i*.618%1),H*((i*.237+duel.celebrate*.78)%1),.73)
   }
   ctx.restore()
 }
 // 金の実は中央に浮かぶ。取られたら相手のレーンへ飛んでいく
 const cy=H*.275
 if(duel.cherry&&duel.winner===null){
   const bob=Math.sin(duel.elapsed*5)*2*k
   put(goldFruit,W/2,cy+bob,1.35+.08*Math.sin(duel.elapsed*9))
   put(shine,W/2+11*k,cy-8*k+bob,.6);put(shine,W/2-12*k,cy+5*k+bob,.45)
 }else if(duel.toss){
   const p=duel.toss.t/.45,tx=W*(duel.toss.to?.75:.25)
   put(goldFruit,W/2+(tx-W/2)*p,cy-Math.sin(p*Math.PI)*14*k-(cy-H*.225)*p,1.35*(1-p*.5))
 }
}
