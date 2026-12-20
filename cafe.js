// 注文はいつでもどれからでも遊べる。段数でクリア、好みも満たすと金メダル。
const orders=[
 {name:'ミケ',goal:5,request:'ぴったり',need:2,unit:'回',value:()=>perfects,
  wish:'ぴったりを2回',thanks:'きれいに重なってるにゃ！'},
 {name:'モモ',goal:9,request:'金の実',need:2,unit:'個',value:()=>saves*capacity+fruitCount,
  wish:'金の実を2個',thanks:'金の実がキラキラだね！'},
 {name:'マロ',goal:12,request:'連続ぴったり',need:3,unit:'回',value:()=>maxCombo,
  wish:'ぴったりを3回連続',thanks:'すごい！ おみごとだね！'},
 // ここからは、しかけ付きの注文
 {name:'ケロ',goal:10,rule:'rush',time:22,tag:'特急 22秒',gift:'目',intro:'22秒でしあげて！',request:'のこり',need:4,unit:'秒',value:()=>Math.ceil(remain),
  wish:'4秒以上のこす',thanks:'はやい！ たすかったケロ！'},
 {name:'ペン',goal:10,rule:'ice',tag:'つるつる',gift:'ぼうし',intro:'すべるよ！ 手前でおとそう',request:'ぴったり',need:3,unit:'回',value:()=>perfects,
  wish:'ぴったりを3回',thanks:'ひんやり、きれいだね！'},
 {name:'ヨル',goal:12,rule:'dark',tag:'まっくら',intro:'あかりをたよりに積もう',request:'連続ぴったり',need:2,unit:'回',value:()=>maxCombo,
  wish:'ぴったりを2回連続',thanks:'夜のプリンは格別だにゃ。'}
]
let order=null,hat=-1,medals=[],delivered=false
// 通常モードでは8段積むと、10段ごとに4段ぶんの「空のゾーン」に入る。しかけは注文と同じ3種類
const zones=['ice','dark','rush'],zoneNames={ice:'つるつる雲',dark:'まっくら雲',rush:'とっぷう'}
const firstZone=8,zoneInterval=10,zoneLength=4
function zoneAt(n){
 const k=n-firstZone
 return k>=0&&k%zoneInterval<zoneLength?zones[Math.floor(k/zoneInterval)%zones.length]:null
}
// n段積んだ状態で次に落とすプリンに付くしかけ
const ruleAt=n=>order?order.rule:zoneAt(n)
const menu=document.getElementById('menu')
const indexOfOrder=()=>orders.indexOf(order)
const allGold=()=>medals.every(rank=>rank===2)
const fulfilled=()=>order.value()>=order.need
function initCafe(){
 medals=orders.map((_,i)=>Math.min(2,Math.max(0,parseInt(read('medal-'+i))||0)))
 const lastHat=parseInt(read('hat'))
 if(read('hat')==='rainbow'&&hasRainbow())hat='rainbow'
 if(medals[lastHat]===2||(lastHat===orders.length&&allGold()))hat=lastHat
 copy('host',customers[0][0])
 $('cafe').onclick=openMenu
 $('back').onclick=()=>menu.close()
 $('showHats').onclick=()=>switchShelf($('wardrobe').hidden)
 $('choose').onclick=()=>dialog.close(delivered&&fulfilled()?'title':'menu')
 menu.onclose=()=>document.activeElement.blur()
 renderMenu()
}
function switchShelf(show){
 $('orders').hidden=show
 $('wardrobe').hidden=!show
 $('showHats').textContent=show?'注文にもどる':'かざりを変える'
 $('menuTitle').textContent=show?'プリンのかざり':'きょうの注文'
 menu.querySelector('.tip').hidden=show
 menu.querySelector('.subtitle').hidden=show
 menu.scrollTop=0
}
function startOrder(o){
 menu.close();reset(o)
 tune([523,659,784],.08,.2)
}
function renderMenu(){
 $('orders').replaceChildren()
 orders.forEach((o,i)=>{
   const b=document.createElement('button')
   b.className='order'
   b.innerHTML='<canvas></canvas><span><b>'+o.name+'　'+o.goal+'段'+(o.tag?'<u>'+o.tag+'</u>':'')+'</b><small>'+o.wish+'</small></span><em>'+['挑戦','クリア','金メダル'][medals[i]]+'</em>'
   copy(b.firstChild,customers[i][+!!medals[i]])
   b.dataset.rank=medals[i]
   b.onclick=()=>startOrder(o)
   $('orders').append(b)
 })
 $('showHats').hidden=!medals.includes(2)&&!hasRainbow()
 switchShelf(false)
 $('options').replaceChildren()
 function option(i,image,label){
   const b=document.createElement('button')
   const icon=document.createElement('canvas')
   copy(icon,image)
   b.append(icon,label)
   b.setAttribute('aria-pressed',i===hat)
   b.onclick=()=>{
     hat=i;save('hat',i)
     for(const other of $('options').children)other.setAttribute('aria-pressed',other===b)
     tune([660,880]);draw()
   }
   $('options').append(b)
 }
 option(-1,topFruit,'通常')
 if(hasRainbow())option('rainbow',rainbow,'虹の雲')
 orders.forEach((o,i)=>{if(medals[i]===2)option(i,ears[i],o.name)})
 if(allGold())option(orders.length,crown,'王冠')
}
function openMenu(){
 if(mode!=='move'||stack.length||order)return
 renderMenu()
 menu.showModal()
 menu.scrollTop=0
}
function updateTicket(){
 $('ticket').hidden=!order
 if(!order)return
 const ok=fulfilled()&&!order.time
 copy('guest',customers[indexOfOrder()][+ok])
 $('guestName').textContent=order.name
 $('goal').textContent=stack.length+' / '+order.goal+'段'
 $('progress').style.width=(100*stack.length/order.goal)+'%'
 $('extra').textContent=order.time?'のこり '+Math.ceil(remain)+'秒':order.request+' '+Math.min(order.value(),order.need)+'/'+order.need
 $('ticket').classList.toggle('hurry',!!order.time&&remain<=5)
 $('ticket').classList.toggle('achieved',ok)
}
function deliver(){
 document.body.classList.add('serving')
 delivered=true
 mode='serve';timer=0
 const i=indexOfOrder(),rank=fulfilled()?2:1
 medals[i]=Math.max(rank,medals[i])
 save('medal-'+i,medals[i])
 if(rank===2){hat=i;save('hat',hat)}
 tune(rank===2?[523,659,784,1047,1319,1568]:[523,659,784,1047],.11,.33)
 buzz([18,60,18])
}
function orderReceipt(){
 const i=indexOfOrder(),gold=delivered&&fulfilled()
 $('result').hidden=true
 $('receipt').hidden=false
 copy('mascot',customers[i][+delivered])
 $('heading').textContent=gold?'金メダル！':delivered?'注文クリア！':timeUp?'じかんぎれ！':crashed?'くずれちゃった！':'おしい！'
 $('words').textContent=order.name+'「'+(gold?order.thanks:delivered?'ごちそうさま！':'もう一度お願い！')+'」'
 $('stamp').textContent=stack.length+' / '+order.goal+'段　'+order.request+' '+order.value()+order.unit
 $('prize').textContent=gold?(allGold()?'全員金メダル！ 王冠も選べるよ！':order.name+'の'+(order.gift||'耳')+'をつけたよ！'):delivered?'次は'+order.wish+'で金メダル！':timeUp?'最初のチャンスでおとそう。':order.rule==='ice'&&!crashed?'すべる分だけ手前でおとそう。':crashed?'ぴったりで揺れを抑えよう。':'点線をプリンに合わせよう。'
 $('resume').textContent=gold?'注文を選ぶ':'もういちど'
 $('choose').textContent=gold?'タイトルにもどる':'注文を選び直す'
}
function drawHat(put,cx,base,k,scale=1){
 if(hat==='rainbow')put(rainbow,cx,base-34*k*scale,k*.89)
 else if(hat<0)put(topFruit,cx+2*k,base-(32-25*(1-scale))*k,k)
 else put(hat===orders.length?crown:ears[hat],cx,base-31*k*scale,k*.91)
}
// 完成したタワー全体をお皿から見せる。左右のずれもプレイ中のまま。
function drawDelivery(put){
 const k=Math.min(W/142,H/(gap*order.goal+121)),bottom=H*.80
 const mid=W/2,n=stack.length
 const rise=Math.min(1,timer*3)
 const y=bottom+(1-rise)**2*H*.18
 ctx.drawImage(cloth,0,Math.round(y-6*k),W,Math.ceil(H/3))
 put(plate,mid,y+2*k,k)
 for(let i=0;i<n;i++){
   const jump=Math.max(0,Math.sin(Math.min(1,Math.max(0,(timer-.17-i*.035)*2.3))*Math.PI))*3
   put(atLevel(i)[1],mid+stack[i]*k,y-(gap*i+14+jump)*k,k)
 }
 const cx=mid+stack[n-1]*k
 drawHat(put,cx,y-(n-1)*gap*k,k)
 const guestScale=Math.min(W/110,H/177)
 const bounce=Math.abs(Math.sin(timer*6))
 const left=Math.min(...stack),right=Math.max(...stack)
 const dir=left+right>0?-1:1
 const room=Math.max(46,dir>0?right+22:22-left)*k
 const gx=mid+dir*Math.min(mid-guestScale*21,room+guestScale*19)
 put(customers[indexOfOrder()][1],gx,y-guestScale*(15+4*bounce),guestScale)
 put(love,gx,y-guestScale*(43+6*bounce),guestScale)
 for(let i=0;i<45;i++){
   const x=((i*.382+timer*.012)%1)*W
   const cy=((i*.271+timer*.42)%1)*H
   ctx.fillStyle=['#ff5570','#ffdc40','#fffdeb','#5adbaa','#ba91ff'][i%5]
   ctx.fillRect(Math.round(x),Math.round(cy),Math.ceil(P*1.7),Math.ceil(P*(1.7+Math.sin(timer*9+i))))
 }
}
