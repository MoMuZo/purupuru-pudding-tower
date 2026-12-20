// 最初の4個の出現条件を保存。再挑戦や速度変更では同じ並びを使う。
const school=document.getElementById('school')
const badges=Object.fromEntries(zones.map(kind=>[kind,cloudBadge(kind)]))
const hasRainbow=()=>zones.every(kind=>read('practice-'+kind)!==null)
const tips={ice:'すべる分だけ手前で落とそう',dark:'うすく光るてっぺんを見よう',rush:'速さは1.3倍。早めに！'}
let lesson=null,zonePatterns=[]
function initTraining(){
 copy('cloud',badges.ice)
 copy('skyGift',rainbow)
 $('learn').onclick=showCourses
 $('leave').onclick=()=>{school.close();reset();document.activeElement.blur()}
 $('otherZone').onclick=showCourses
 $('trainHere').onclick=()=>dialog.close('practice')
 $('practiceAgain').onclick=()=>{
   if(mode==='end')startLesson(lesson.start,lesson.slow,lesson.patterns)
   else school.close()
 }
 $('switchSpeed').onclick=()=>startLesson(lesson.start,!lesson.slow,lesson.patterns)
 school.oncancel=e=>{
   e.preventDefault()
   if(!lesson)$('leave').click()
   else if(mode==='end')showCourses()
   else school.close()
 }
}
function showCourses(){
 stampResult(school,false)
 reset()
 $('schoolTitle').textContent='空の教室'
 $('courses').hidden=false
 $('review').hidden=true
 $('giftInfo').textContent=hasRainbow()?'虹の雲をゲット！ 注文モードで着せ替え':'本番の速さで3種類を突破すると、虹の雲がもらえるよ！'
 $('paths').replaceChildren()
 zones.forEach((kind,i)=>{
   const start=firstZone+zoneInterval*i
   const b=document.createElement('button')
   const record=read('practice-'+kind)
   b.className='path '+kind
   b.innerHTML='<canvas></canvas><div><b>'+zoneNames[kind]+'</b>　'+(start+1)+'〜'+(start+zoneLength)+'段'+
     '<small>'+tips[kind]+'</small></div><em>'+(record===null?'練習':record==='4'?'完ぺき！':'突破 '+record+'/4')+'</em>'
   copy(b.firstChild,badges[kind])
   b.onclick=()=>startLesson(start,$('slow').checked)
   $('paths').append(b)
 })
 if(!school.open)school.showModal()
 $('paths').firstChild.focus({preventScroll:true})
 school.scrollTop=0
}
function startLesson(start,slow,known=[]){
 school.close()
 reset()
 const kind=zoneAt(start)
 const patterns=Array.from({length:zoneLength},(_,i)=>known[i]??{
   side:Math.random(),pace:Math.random(),curve:Math.random()
 })
 lesson={start,kind,slow,patterns,drops:[],cleared:false}
 stack=Array(start).fill(0)
 scroll=height(start)
 $('count').textContent=start
 refreshTray()
 $('slow').checked=slow
 document.body.classList.add('playing')
 $('lessonBar').hidden=false
 $('help').setAttribute('aria-label','練習を一時停止')
 copy('lessonIcon',badges[kind])
 $('lessonName').textContent=zoneNames[kind]+' 練習'
 $('lessonSpeed').textContent=slow?'70％':'100％'
 $('marks').setAttribute('aria-label','0個目 / '+zoneLength+'個')
 $('marks').replaceChildren(...patterns.map(()=>document.createElement('i')))
 spawn(start)
 zoneNote=slow?'緑の矢印で落とそう！':tips[kind]
 noteTime=2
 document.activeElement.blur()
 draw();tune([523,659,784],.075,.14)
}
function recordDrop(dx){
 const distance=Math.abs(dx)
 const grade=distance<=4?'perfect':distance<=17?'ok':'miss'
 const mark=$('marks').children[lesson.drops.length]
 mark.className=grade
 lesson.drops.push({dx,grade,dir:dirX})
 $('marks').setAttribute('aria-label',lesson.drops.length+'個目 / '+zoneLength+'個')
}
// 氷のすべりも含めた着地点。暗い雲でもガイドが見えるよう最後に描画する。
function drawGuide(center,dest){
 const dx=Math.abs(aimX()-target())
 const ax=center+aimX()*P,ay=dest-3*P
 for(let i=0;i<2;i++){
   ctx.fillStyle=i?(dx<=4?'#43ff92':dx<=17?'#85eaff':'#ff737c'):ink
   for(let j=0;j<6-i;j++){
     const w=2*j+1
     ctx.fillRect(Math.round(ax-w*P/2),Math.round(ay-(j+i)*P),Math.ceil(w*P),Math.ceil(P))
   }
 }
}
function reviewLesson(end){
 const {drops,slow,start,kind}=lesson
 const clear=end&&!crashed&&stack.length===start+zoneLength
 const earned=hasRainbow()
 lesson.cleared=clear
 if(clear){
   if(!slow)save('practice-'+kind,Math.max(Number(read('practice-'+kind))||0,perfects))
   if(!earned&&hasRainbow()){hat='rainbow';save('hat',hat)}
   tune([659,784,988,1319],.09,.21)
   buzz([14,45,20])
 }
 $('schoolTitle').textContent=!end?'ひとやすみ':clear?perfects===zoneLength?'全部ぴったり！':'ゾーン突破！':crashed?'くずれちゃった！':'おしい！'
 $('courses').hidden=true
 $('review').hidden=false
 $('className').textContent=zoneNames[kind]+'　'+(slow?'70％':'100％')+'　ぴったり '+perfects+' / '+zoneLength
 $('landings').replaceChildren()
 $('key').hidden=!drops.length
 drops.forEach(({dx,grade},i)=>{
   const row=document.createElement('div')
   const label=grade==='perfect'?'ぴったり':(dx<0?'左に':'右に')+Math.round(Math.abs(dx))
   row.className='trace '+grade
   row.innerHTML='<span>'+(start+i+1)+'段</span><div><i></i></div><b>'+label+'</b>'
   row.querySelector('i').style.left=Math.max(2,Math.min(98,50+2*dx))+'%'
   $('landings').append(row)
 })
 const lastDrop=drops.at(-1)
 $('advice').textContent=!end?tips[kind]:
   clear?(slow?'次は同じ動きで本番の速さに挑戦！':perfects===zoneLength?'真ん中をねらうコツ、つかんだね！':'同じ動きでもう一度ねらってみよう！'):
   crashed?'ずれが続くと倒れるよ。真ん中をねらおう！':
   lastDrop.dx*lastDrop.dir>0?'通りすぎたよ。少し早めに！':'手前で落ちたよ。もう少し待とう！'
 if(!earned&&hasRainbow())$('advice').textContent='3種類突破！ 虹の雲をつけたよ！'
 $('practiceAgain').textContent=end?'もういちど':'つづける'
 $('switchSpeed').textContent=slow?'同じ動きで本番の速さへ':'同じ動きでゆっくり練習'
 stampResult(school,end)
 school.showModal()
 $('practiceAgain').focus({preventScroll:true})
 school.scrollTop=0
}
