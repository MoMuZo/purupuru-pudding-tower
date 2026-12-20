// 保存済みの記録から進み具合と、次に挑戦する相手・ゾーンを決める。
const card=document.getElementById('card')
const winsOf=bot=>Number(read('wins-'+bot.guest))||0
const practiced=kind=>read('practice-'+kind)!==null
function orderGoal(key,text,rank,total){
 const next=()=>Math.max(0,medals.findIndex(value=>value<rank))
 return {key,text,total,unit:'組',value:()=>medals.filter(value=>value>=rank).length,
   icon:()=>customers[next()][0],
   detail:()=>orders[next()].name+'の注文　'+orders[next()].goal+'段'+(rank===2?'・'+orders[next()].wish:''),
   start:()=>startOrder(orders[next()])}
}
const goals=[
 ...[10,20,30].map(total=>({
   key:'tower'+total,text:'タワー<br>'+total+'段',total,unit:'段',value:()=>best,
   icon:()=>pudSkin[1],detail:()=>total===10?'9段目はすべるよ。少し手前で！':total===20?'19段目からは光るてっぺんを見て！':'29段目からはとっぷうに注意！',
   start:()=>{reset();towerGoal=total;document.body.classList.add('playing');updateTowerGoal();tune([523,659,784])}
 })),
 orderGoal('first','注文を<br>1つクリア',1,1),
 orderGoal('served','注文を<br>全員クリア',1,orders.length),
 orderGoal('gold','全員<br>金メダル',2,orders.length),
 ...opponents.map(bot=>({
   key:'win'+bot.guest,text:'対戦で<br>'+orders[bot.guest].name+'に勝つ',total:1,unit:'勝',value:()=>winsOf(bot),
   icon:()=>customers[bot.guest][0],detail:()=>orders[bot.guest].name+'と8段先取　'+bot.level,
   start:()=>startRace(bot)
 })),
 {key:'sky',text:'空の教室<br>全ゾーン',total:zones.length,unit:'種類',value:()=>zones.filter(practiced).length,
   icon:()=>badges[nextZone()],detail:()=>zoneNames[nextZone()]+'を本番の速さで突破！',
   start:()=>startLesson(firstZone+zones.indexOf(nextZone())*zoneInterval,false)},
 ...tracks.map((track,i)=>{
   const total=[1200,1800][i]
   return {key:'gig'+track.bpm,text:track.name+'<br>'+total+'点',total,unit:'点',value:()=>Number(read('gig-'+track.bpm))||0,
     icon:()=>micSprite,detail:()=>track.name+'　'+track.chart.length+'個・'+track.bpm+' BPM',
     start:()=>startGig(track)}
 })
]
function nextZone(){return zones.find(kind=>!practiced(kind))||zones[0]}
const done=goal=>goal.value()>=goal.total
const tastes=[
 {key:'plain',name:'カスタード',need:0},
 {key:'choco',name:'チョコ',need:4},
 {key:'grape',name:'ぶどう',need:8},
 {key:'gold',name:'金',need:12}
]
const stampCount=()=>goals.filter(done).length
function pickTaste(key){
 const taste=tastes.find(t=>t.key===key&&stampCount()>=t.need)||tastes[0]
 pudSkin=skins[taste.key]
 return taste.key
}
let taste=pickTaste(read('skin'))
// 一覧の前後にかかわらず、今回初めて開いた分だけ押す。
function unseenStamps(){
 const seen=new Set((read('stamp-keys')||'').split(','))
 return goals.filter(done).map(goal=>goal.key).filter(key=>!seen.has(key))
}
function refreshStamps(){
 const count=stampCount(),fresh=unseenStamps().length>0
 $('stampCount').textContent=count
 $('stamps').classList.toggle('fresh',fresh)
 $('stamps').setAttribute('aria-label','スタンプカード '+count+'個'+(fresh?'。新しいスタンプあり':''))
}
function recommend(){
 // 達成率が同じならカードの左上から。初回は5段で完成するミケの注文。
 const left=goals.filter(goal=>!done(goal))
 if(!left.length)return null
 const closest=left.sort((a,b)=>b.value()/b.total-a.value()/a.total)[0]
 return closest.value()?closest:left.find(goal=>goal.key==='first')||closest
}
let selectedGoal=null
function selectGoal(goal){
 selectedGoal=goal
 for(const cell of $('stampGrid').children)cell.setAttribute('aria-pressed',cell.dataset.goal===goal?.key)
 const all=!goal,complete=all||done(goal)
 $('photoLink').hidden=all||stampCount()!==goals.length
 const value=all?goals.length:goal.value(),total=all?goals.length:goal.total
 const unit=all?'個':goal.unit
 copy('nextIcon',all?trophy:goal.icon())
 $('nextTitle').textContent=all?'全部そろったよ！':goal.text.replace('<br>','')
 $('nextRecord').textContent=value>total?'達成！ '+value+unit:value+' / '+total+unit
 $('nextBar').style.width=Math.min(100,value/total*100)+'%'
 $('nextHint').textContent=all?'みんなで記念写真をとろう！':goal.detail()
 $('tryGoal').textContent=all?'記念写真':complete?'もう一度':'挑戦する'
 $('tryGoal').onclick=()=>{
   if(all){openPhoto();return}
   card.close('start');document.activeElement.blur();goal.start()
 }
}
function openCard(preferred=null){
 if(mode!=='move'||stack.length||order||lesson||duel||gig)return
 const count=stampCount(),fresh=unseenStamps()
 const reward=tastes.find(t=>t.need>count)
 $('cardCount').textContent=count+' / '+goals.length
 $('nextTaste').textContent=reward?'マスを選ぼう　'+reward.name+'まであと'+(reward.need-count)+'個':'金のプリンをゲット！'
 $('stampGrid').replaceChildren()
 for(const goal of goals){
   const cell=document.createElement('button'),earned=done(goal)
   cell.dataset.goal=goal.key
   cell.classList.toggle('got',earned)
   cell.classList.toggle('pop',fresh.includes(goal.key))
   cell.innerHTML='<canvas></canvas><span>'+goal.text+'</span>'
   cell.setAttribute('aria-label',goal.text.replace('<br>','')+(earned?' 達成':' 未達成'))
   copy(cell.firstChild,earned?star:goal.icon())
   cell.onclick=()=>selectGoal(goal)
   $('stampGrid').append(cell)
 }
 $('tastes').replaceChildren()
 for(const t of tastes){
   const b=document.createElement('button'),icon=document.createElement('canvas'),open=count>=t.need
   copy(icon,skins[t.key][open?0:2])
   b.append(icon,open?t.name:'あと'+(t.need-count)+'個')
   b.disabled=!open
   b.setAttribute('aria-pressed',t.key===taste)
   b.onclick=()=>{
     taste=pickTaste(t.key);save('skin',taste)
     for(const other of $('tastes').children)other.setAttribute('aria-pressed',other===b)
     for(const cell of $('stampGrid').querySelectorAll('[data-goal^=tower]:not(.got)'))copy(cell.firstChild,pudSkin[1])
     selectGoal(selectedGoal)
     tune([660,880]);draw()
   }
   $('tastes').append(b)
 }
 selectGoal(preferred&&!done(preferred)?preferred:recommend())
 save('stamp-keys',goals.filter(done).map(goal=>goal.key).join(','))
 save('stamps-seen',count)
 if(fresh.length)tune([523,659,784,1047],.09,.2)
 refreshStamps()
 card.returnValue='';card.showModal();$('cardTitle').focus({preventScroll:true})
 card.scrollTop=0
}
function stampResult(panel,show){
 let button=panel.querySelector('.stampReturn')
 if(!button){
   button=document.createElement('button')
   button.className='simple stampReturn'
   button.onclick=()=>{
     if(panel===dialog){dialog.close('card');return}
     if(panel===school)$('leave').click()
     if(panel===match)endRace()
     if(panel===concert)$('exitGig').click()
     openCard(selectedGoal)
   }
   panel.append(button)
 }
 button.hidden=!show
 if(show){
   const n=unseenStamps().length
   button.textContent=n?'★ スタンプ ＋'+n+'　カードを見る':'スタンプカードを見る'
   button.classList.toggle('earned',!!n)
 }
}
$('stamps').onclick=()=>openCard()
$('closeCard').onclick=()=>card.close()
card.onclose=()=>{
 if(card.returnValue!=='start')selectedGoal=null
 document.activeElement.blur()
}
copy('stampIcon',star)
// 古いセーブデータも、プレイ前に既読の分をキーへ移しておく。
if(read('stamp-keys')===null&&Number(read('stamps-seen'))>0){
 save('stamp-keys',goals.filter(done).slice(0,Number(read('stamps-seen'))).map(goal=>goal.key).join(','))
}
refreshStamps()

// 12個集めたら、選んだ味と現在の飾りで記念写真。画像は端末内で作る。
const photo=$('photo')
$('photoLink').onclick=openPhoto
$('photoBack').onclick=()=>photo.close()
function openPhoto(){
 if(stampCount()!==goals.length)return
 const sheet=$('print'),c=sheet.getContext('2d')
 c.imageSmoothingEnabled=false
 const put=(s,x,y,k=1)=>c.drawImage(s,Math.round(x-s.width*k/2),Math.round(y-s.height*k/2),Math.round(s.width*k),Math.round(s.height*k))
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const label=(text,y,size,color)=>{
   c.font='bold '+size+'px dot,monospace';c.fillStyle=color;c.textAlign='center'
   c.fillText(text,480,y)
 }
 box(0,0,960,1080,ink);box(9,9,942,1062,'#fff6d9')
 box(30,30,900,780,ink)
 put(sky(220,190),480,418,4)
 put(table(220,54),480,690,4)
 for(let i=0;i<16;i++){
   const x=40+55*i,col=i%2?'#fff3cb':'#fb7188'
   box(x,38,55,48,col);box(x+5,86,45,10,col);box(x+12,96,31,6,col)
 }
 put(logo,480,223,6)
 for(const s of [-1,1]){
   put(star,480+s*381,209,4)
   put(shine,480+s*291,320,3)
   put(love,480+s*353,366,3)
   put(shine,480+s*145,395,3)
 }
 // 上段は4組、手前にペンとヨル。中央の皿にプリンを重ねる。
 for(const [i,x,y] of [[0,144,492],[1,304,475],[2,656,475],[3,816,492],[4,205,659],[5,755,659]])
   put(customers[i][1],x,y,i<4?4:5)
 put(plate,480,729,4.4)
 put(pudSkin[0],480,651,5.4)
 put(pudSkin[1],480,514,5.4)
 drawHat(put,480,590,5.4)
 put(shine,355,593,3);put(shine,602,648,4)
 for(let i=0;i<12;i++)put(star,150+i*60,862,3)
 label('スタンプ 12個　全制覇！',966,60,'#ab3048')
 label('ぷるぷるプリンタワー　ベスト '+best+'段',1037,39,ink)
 $('download').href=sheet.toDataURL('image/png')
 photo.showModal()
 tune([523,659,784,988,1047,1319],.09,.18)
}
