// スタンプカード。5つのモードの記録をまとめて見せ、集めた数でプリンの味が増える。
// 記録そのものは各モードが保存した値を読むだけで、ここでは持たない。
const card=document.getElementById('card')
const won=guest=>Number(read('wins-'+guest))>0
const goals=[
 {text:'タワー<br>10段',done:()=>best>=10},
 {text:'タワー<br>20段',done:()=>best>=20},
 {text:'タワー<br>30段',done:()=>best>=30},
 {text:'注文を<br>1つクリア',done:()=>medals.some(rank=>rank>0)},
 {text:'注文を<br>全員クリア',done:()=>medals.every(rank=>rank>0)},
 {text:'全員<br>金メダル',done:()=>allGold()},
 {text:'対戦で<br>ミケに勝つ',done:()=>won(0)},
 {text:'対戦で<br>ペンに勝つ',done:()=>won(4)},
 {text:'対戦で<br>ヨルに勝つ',done:()=>won(5)},
 {text:'空の教室<br>全ゾーン',done:()=>hasRainbow()},
 {text:'のんびり<br>1200点',done:()=>Number(read('gig-104'))>=1200},
 {text:'ノリノリ<br>1800点',done:()=>Number(read('gig-132'))>=1800}
]
// 味は集めたスタンプの数で選べるようになる
const tastes=[
 {key:'plain',name:'カスタード',need:0},
 {key:'choco',name:'チョコ',need:4},
 {key:'grape',name:'ぶどう',need:8},
 {key:'gold',name:'金',need:12}
]
const stampCount=()=>goals.filter(goal=>goal.done()).length
function pickTaste(key){
 const taste=tastes.find(t=>t.key===key&&stampCount()>=t.need)||tastes[0]
 pudSkin=skins[taste.key]
 return taste.key
}
let taste=pickTaste(read('skin'))
function refreshStamps(){
 const count=stampCount(),seen=Number(read('stamps-seen'))||0
 $('stampCount').textContent=count
 $('stamps').classList.toggle('fresh',count>seen)
 $('stamps').setAttribute('aria-label','スタンプカード '+count+'個'+(count>seen?'。新しいスタンプあり':''))
}
function openCard(){
 if(mode!=='move'||stack.length||order||lesson||duel||gig)return
 const count=stampCount(),seen=Number(read('stamps-seen'))||0
 $('cardCount').textContent=count+' / '+goals.length
 $('stampGrid').replaceChildren()
 let earned=0
 goals.forEach((goal,i)=>{
   const cell=document.createElement('div'),done=goal.done()
   cell.className=done?'got':''
   // 前に見たときより増えた分だけ、押した瞬間の動きを付ける
   if(done&&++earned>seen)cell.classList.add('pop')
   cell.innerHTML='<canvas></canvas><span>'+goal.text+'</span>'
   copy(cell.firstChild,star)
   $('stampGrid').append(cell)
 })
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
     tune([660,880]);draw()
   }
   $('tastes').append(b)
 }
 if(count>seen){save('stamps-seen',count);tune([523,659,784,1047],.09,.2)}
 refreshStamps()
 card.showModal()
 card.scrollTop=0
}
$('stamps').onclick=openCard
$('closeCard').onclick=()=>card.close()
card.onclose=()=>document.activeElement.blur()
copy('stampIcon',star)
refreshStamps()
