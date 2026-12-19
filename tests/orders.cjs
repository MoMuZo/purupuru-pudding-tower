// 任意の回帰テスト。ゲーム本体は Playwright がなくても動く。
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')

const types={html:'text/html',woff:'font/woff',css:'text/css',js:'application/javascript'}
const server=http.createServer((req,res)=>{
 const file=req.url.slice(1)
 if(!['art.js','duel.js','game.js','cafe.js','index.html','game.css','dot.woff'].includes(file)){
   res.writeHead(404).end()
   return
 }
 res.setHeader('Content-Type',types[file.split('.')[1]])
 res.end(fs.readFileSync(path.join(__dirname,'..',file)))
})

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   // ゲーム内時計のみを制御し、落下・着地・クリア判定は実装に任せる。
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
   const check=fn=>page.evaluate(fn)
   await page.addInitScript(()=>{
     window.place=dx=>{
       if(mode!=='move')throw Error('落下できません '+mode)
       x=target()+dx
       drop()
       update(.36)
       update(.8)
       draw()
     }
   })
   await page.goto('http://127.0.0.1:'+server.address().port+'/index.html')
   for(let i=0;i<6;i++){
     await page.evaluate(i=>{
       openMenu()
       document.querySelectorAll('.order')[i].click()
       // つるつるの注文は、滑る分だけ手前に落とす
       for(let j=0;j<order.goal;j++)place(i===1?fruitSide()*12:-slip())
     },i)
     assert.equal(await check(()=>mode),'serve')
     await check(()=>{update(2);draw()})
     assert.deepEqual(await check(()=>[medals[indexOfOrder()],hat]),[2,i])
     await check(()=>$('choose').click())
     await page.waitForFunction(()=>!order,null,{polling:20})
   }
   await check(()=>{openMenu();$('showHats').click();$('options').lastChild.click();menu.close()})
   await page.reload()
   assert.deepEqual(await check(()=>[hat,...medals]),[6,2,2,2,2,2,2])
   // 特急の注文は、時間切れで失敗する。
   await check(()=>{reset(orders[3]);place(0);update(.05);for(let j=0;j<30;j++)update(1)})
   assert.deepEqual(await check(()=>[mode,timeUp,delivered,stack.length]),['end',true,false,1])
   await check(()=>$('resume').click())
   await page.waitForFunction(()=>mode==='move'&&remain===22,null,{polling:20})
   // つるつるの注文は、真上で落とすと進行方向に6だけ滑る。
   await check(()=>{reset(orders[4]);place(0);window.before=target();dirX=1;place(0)})
   assert.deepEqual(await check(()=>[stack.length,Math.round(stack[1]-before),perfect]),[2,6,false])
   await check(()=>{reset(orders[0]);[0,16,-16,5,-17].forEach(place)})
   assert.deepEqual(await check(()=>[stack.length,mode,delivered]),[5,'crash',false])
   await check(()=>{reset(orders[0]);[5,-5,5,-5,5].forEach(place)})
   assert.deepEqual(await check(()=>[mode,fulfilled(),medals[0]]),['serve',false,2])
   // 9段目で金の実を3個そろえた後、10段目で外して同じ段から復活する。
   await check(()=>{
     reset(orders[2])
     for(let j=0;j<9;j++)place(fruitSide()*12)
     place(30)
   })
   assert.deepEqual(await check(()=>[stack.length,mode,saves,fruitCount]),[9,'rescue',1,0])
   await check(()=>{update(1.2);place(0);place(0);place(0)})
   assert.deepEqual(await check(()=>[mode,fulfilled()]),['serve',true])
   // 通常モードは12段で終了せず、金の実で倒壊にも耐える。
   await check(()=>{
     reset()
     for(let j=0;j<9;j++)place(fruitSide()*12)
     place(16);place(-16)
   })
   assert.deepEqual(await check(()=>[saves,fruitCount,mode]),[1,0,'move'])
   await check(()=>{for(let j=0;j<30;j++)place(0)})
   assert.deepEqual(await check(()=>[stack.length,mode]),[41,'move'])
   // 左右とも同じフレームに着地したら、レーンの更新順で勝敗を決めない。
   await check(()=>{reset();$('versus').click();$('duo').click();raceInput(0)})
   assert.equal(await check(()=>duel.lanes[0].state),'swing')
   await check(()=>updateRace(2))
   for(const count of [1,3,4,6,7,8]){
     await check(()=>duel.lanes.forEach(lane=>lane.x=lane.center))
     await page.keyboard.down('f')
     await page.keyboard.down('j')
     await page.keyboard.up('f')
     await page.keyboard.up('j')
     assert.deepEqual(await check(()=>{
       updateRace(.33);draw();updateRace(.36)
       return duel.lanes.map(lane=>lane.pile.length)
     }),[count,count])
   }
   assert.equal(await check(()=>duel.winner),2)
   await check(()=>{updateRace(1.1);$('again').click();updateRace(2);raceInput(0);updateRace(.34)})
   assert.equal(await check(()=>duel.lanes[0].state),'miss')
   await check(()=>{updateRace(.84);pauseRace()})
   assert.deepEqual(await check(()=>[match.open,duel.lanes[0].state]),[true,'swing'])
   await check(()=>{$('change').click();$('bots').lastChild.click();updateRace(2)
     for(let i=0;i<1200&&duel.winner===null;i++)updateRace(1/60)
   })
   assert.equal(await check(()=>duel.winner),1)
   // 金の実を先にぴったりで取ると、相手の次の2個にしかけが付く。同着ならどちらにも付かない。
   await check(()=>{
     updateRace(1.1);$('change').click();$('duo').click();updateRace(2);updateRace(3.1)
     window.realRandom=Math.random;Math.random=()=>0
     duel.lanes[0].x=duel.lanes[0].center;raceInput(0);updateRace(.33)
     Math.random=realRandom
   })
   assert.deepEqual(await check(()=>[duel.cherry,duel.lanes[0].hex,duel.lanes[1].hex]),[false,null,{kind:'ice',left:2}])
   // つるつるのプリンは、進んでいた向きに6だけ滑ってから判定する。
   await check(()=>{
     const lane=duel.lanes[1]
     updateRace(.4);raceInput(1);updateRace(.33);updateRace(.8)
     window.cursed=lane.curse;lane.x=lane.center;lane.dir=1;lane.state='fall';lane.t=0;updateRace(.33)
   })
   assert.deepEqual(await check(()=>[cursed,duel.lanes[1].notice,duel.lanes[1].hex?.left]),['ice','',1])
   await check(()=>{
     duel.cherry=true
     for(const lane of duel.lanes){lane.curse=null;lane.x=lane.center;lane.state='fall';lane.t=0}
     updateRace(.33)
   })
   assert.deepEqual(await check(()=>[duel.cherry,duel.lanes[0].hex,duel.lanes.map(lane=>lane.notice)]),[false,null,['あいこ！','あいこ！']])
   await check(()=>{updateRace(1.1);$('exitRace').click()})
   assert.deepEqual(await check(()=>[duel,stack.length,mode]),[null,0,'move'])
   assert.deepEqual(errors,[])
   console.log('注文、メダル、かざりの保存、倒壊、復活、通常モード、CPU・ふたり対戦 OK')
 }finally{
   server.close()
   await browser.close()
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
