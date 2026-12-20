// 他のテストの記録と混ぜず、未プレイの状態からカードだけで全モードを回る。
const assert=require('node:assert/strict')
module.exports=async function checkCard(browser,url){
 await checkSaves(browser,url)
 const page=await browser.newPage({viewport:{width:375,height:667},hasTouch:true})
 try{
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
     window.requestAnimationFrame=()=>0
     window.ms=1000
     performance.now=()=>ms
     window.landAt=dx=>{x=target()+dx-slip();drop();update(.36);update(.8)}
   })
   await page.goto(url)
   const check=fn=>page.evaluate(fn)
   const launch=async key=>{
     await page.tap('[data-goal="'+key+'"]')
     await page.tap('#tryGoal')
     assert.equal(await check(()=>card.open),false)
   }
   const back=async id=>{
     await page.tap('#'+id+' .stampReturn')
     await page.waitForFunction(()=>card.open,null,{polling:20})
   }
   await page.tap('#stamps')
   assert.deepEqual(await check(()=>[stampCount(),selectedGoal.key]),[0,'first'])
   await launch('first')
   assert.equal(await check(()=>order.name),'ミケ')
   await check(()=>{for(let i=0;i<5;i++)landAt(0);update(2)})
   await back('modal')
   assert.deepEqual(await check(()=>[stampCount(),selectedGoal.key]),[1,'tower10'])
   // 後から先頭の目標を達成した場合も、今取った3つだけが光る。
   await launch('tower30')
   await check(()=>{for(let i=0;i<30;i++)landAt(0);landAt(40)})
   assert.equal(await check(()=>mode),'end')
   await back('modal')
   assert.deepEqual(await check(()=>Array.from(card.querySelectorAll('.pop'),b=>b.dataset.goal)),['tower10','tower20','tower30'])
   assert.equal(await check(()=>$('tastes').children[1].disabled),false)
   for(let i=1;i<6;i++){
     await launch('served')
     assert.equal(await check(()=>indexOfOrder()),i)
     await check(()=>{for(let j=0;j<order.goal;j++)landAt(indexOfOrder()===1?fruitSide()*12:0);update(2)})
     await back('modal')
   }
   assert.deepEqual(await check(()=>[stampCount(),allGold()]),[6,true])
   for(const i of [0,4,5]){
     await launch('win'+i)
     assert.equal(await check(()=>duel.bot.guest),i)
     await check(()=>{
       updateRace(2)
       for(let j=0;j<6;j++){
         const lane=duel.lanes[0]
         lane.x=lane.center;raceInput(0);updateRace(.33);updateRace(.36)
       }
       updateRace(1.1)
     })
     assert.equal(await check(()=>duel.winner),0)
     await back('match')
   }
   assert.equal(await check(()=>$('tastes').children[2].disabled),false)
   for(const kind of ['ice','dark','rush']){
     await launch('sky')
     assert.deepEqual(await check(()=>[lesson.kind,lesson.slow]),[kind,false])
     await check(()=>{for(let j=0;j<4;j++)landAt(0)})
     await back('school')
   }
   for(const bpm of [104,132]){
     await launch('gig'+bpm)
     assert.equal(await check(()=>gig.track.bpm),bpm)
     await check(()=>{
       for(const step of gig.track.chart){ms=1000*(gig.origin+step*gig.unit);tapGig()}
       ms=1000*(gig.origin+65*gig.unit);advanceGig()
     })
     await back('concert')
   }
   assert.deepEqual(await check(()=>[stampCount(),selectedGoal,hat]),[12,null,'rainbow'])
   await page.tap('#tastes button:last-child')
   await page.tap('#tryGoal')
   assert.equal(await check(()=>photo.open),true)
   const file=page.waitForEvent('download')
   await page.tap('#download')
   const png=await file
   assert.equal(png.suggestedFilename(),'pudding-cafe.png')
   const bytes=require('node:fs').readFileSync(await png.path())
   assert.equal(bytes.toString('ascii',1,4),'PNG')
   assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[960,1080])
   await page.tap('#photoBack')
   assert.deepEqual(await check(()=>[card.open,photo.open]),[true,false])
   await page.reload()
   assert.deepEqual(await check(()=>[taste,stampCount(),unseenStamps().length,best]),['gold',12,0,30])
   assert.deepEqual(errors,[])
 }finally{
   await page.context().close()
 }
}

async function checkSaves(browser,url){
 const page=await browser.newPage()
 try{
   const check=fn=>page.evaluate(fn)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
   await page.goto(url)
   // スタンプは各モードの保存済みの記録から数え、集めた数で味が選べるようになる。
   await check(()=>{
     const put=(k,v)=>localStorage.setItem('purutower-'+k,v)
     put('best',20);put('medal-0',1);put('wins-0',1);put('gig-104',1199);put('skin','gold');put('stamps-seen',3)
   })
   await page.reload()
   assert.deepEqual(await check(()=>[stampCount(),taste,$('stamps').classList.contains('fresh')]),[4,'plain',true])
   assert.deepEqual(await check(()=>unseenStamps()),['win0'])
   // カードを開いている間は、スペースキーでプリンを落とさない。
   await check(()=>$('stamps').click())
   await page.keyboard.press('Space')
   assert.equal(await check(()=>mode),'move')
   assert.deepEqual(await check(()=>[selectedGoal.key,$('nextRecord').textContent]),['gig104','1199 / 1200点'])
   // まだ選べない味は押しても変わらない。
   await check(()=>{$('tastes').children[1].click();$('tastes').children[2].click()})
   assert.deepEqual(await check(()=>[card.open,taste,pudSkin===skins.choco,$('stamps').classList.contains('fresh'),$('stampGrid').querySelectorAll('.got').length]),[true,'choco',true,false,4])
   await check(()=>{card.close();localStorage.setItem('purutower-gig-104',1200);reset()})
   assert.deepEqual(await check(()=>[stampCount(),$('stampCount').textContent,$('stamps').classList.contains('fresh')]),[5,'5',true])
   await page.reload()
   assert.deepEqual(await check(()=>[taste,pudSkin===skins.choco]),['choco',true])
   assert.deepEqual(errors,[])
 }finally{
   await page.context().close()
 }
}
