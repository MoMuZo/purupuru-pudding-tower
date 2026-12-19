// 任意の回帰テスト。ゲーム本体は Playwright がなくても動く。
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')

const types={html:'text/html',woff:'font/woff',css:'text/css',js:'application/javascript'}
const server=http.createServer((req,res)=>{
 const file=req.url.slice(1)
 if(!['art.js','duel.js','training.js','game.js','music.js','stamps.js','live.js','cafe.js','index.html','game.css','dot.woff'].includes(file)){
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
     // 通常モードの9〜12段目はつるつるゾーン。滑る分だけ手前に落とす。
     window.put=dx=>place(dx-slip())
     for(let j=0;j<9;j++)put(fruitSide()*12)
     window.zoneAtNine=[ruleAt(7),ruleAt(8),ruleAt(11),ruleAt(12),ruleAt(18),ruleAt(28),ruleAt(38)]
     put(16);put(-16)
   })
   assert.deepEqual(await check(()=>zoneAtNine),[null,'ice','ice',null,'dark','rush','ice'])
   assert.deepEqual(await check(()=>[saves,fruitCount,mode]),[1,0,'move'])
   // ゾーンをぬけると揺れが1.5回復する。
   await check(()=>{wobble=4;put(0)})
   assert.deepEqual(await check(()=>[stack.length,zoneNote,wobble<=1.5]),[12,'ゾーン突破！ ゆれ回復',true])
   await check(()=>{for(let j=0;j<29;j++)put(0)})
   assert.deepEqual(await check(()=>[stack.length,mode]),[41,'move'])
   // 2周目のつるつる雲で失敗。出現条件を練習に引き継ぎ、最高段数を更新しない。
   await check(()=>{
     window.patterns=JSON.stringify(zonePatterns)
     put(22)
     $('trainHere').click()
   })
   await page.waitForFunction(()=>lesson?.start===38,null,{polling:20})
   assert.deepEqual(await check(()=>[stack.length,wobble,fruitCount,JSON.stringify(lesson.patterns)===patterns]),[38,0,0,true])
   await check(()=>{for(let j=0;j<4;j++)put(0)})
   assert.deepEqual(await check(()=>[school.open,lesson.cleared,best,read('best'),read('practice-ice')]),[true,true,41,'41','4'])
   // 同じパターンで速度だけ切り替え。練習の失敗は通常の結果画面に出さない。
   await check(()=>{$('switchSpeed').click();window.p0=phase;update(.02);draw()})
   assert.equal(await check(()=>Math.abs(phase-p0-.02*.7*speed(38)*pace)<1e-9),true)
   assert.equal(await check(()=>JSON.stringify(lesson.patterns)===patterns),true)
   await check(()=>{put(-9);put(21)})
   assert.deepEqual(await check(()=>[lesson.drops.map(d=>d.grade),$('landings').childElementCount,dialog.open]),[['ok','miss'],2,false])
   await check(()=>{$('otherZone').click();document.querySelector('.path.dark').click()})
   await page.keyboard.press('Escape')
   assert.equal(await check(()=>school.open),true)
   await check(()=>{$('practiceAgain').click();for(let j=0;j<4;j++)put(0)})
   assert.deepEqual(await check(()=>[lesson.slow,lesson.cleared,read('practice-dark')]),[true,true,null])
   await check(()=>{$('switchSpeed').click();for(let j=0;j<4;j++)put(0)})
   assert.equal(await check(()=>read('practice-dark')),'4')
   // とっぷうで倒壊しても記録されない。通常速度で3種突破したら虹の雲を保存する。
   await check(()=>{$('otherZone').click();document.querySelector('.path.rush').click();put(16);put(-16);update(1.5)})
   assert.deepEqual(await check(()=>[crashed,lesson.cleared,read('practice-rush'),hasRainbow()]),[true,false,null,false])
   await check(()=>{$('practiceAgain').click();for(let j=0;j<4;j++)put(0);$('leave').click()})
   await page.reload()
   assert.deepEqual(await check(()=>[hat,hasRainbow(),stack.length,best,medals]),['rainbow',true,0,41,[2,2,2,2,2,2]])
   await check(()=>{openMenu();$('showHats').click();$('options').firstChild.click();$('options').children[1].click();menu.close();draw()})
   assert.equal(await check(()=>hat),'rainbow')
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
   // 2段差でホイップの端を狙う。ぴったり圏外からも追いつき、解除と金の実の先取りができる。
   assert.deepEqual(await check(()=>{
     startRace(null);updateRace(2)
     const [a,b]=duel.lanes
     b.pile=[0,0]
     a.x=13;a.curse='dark';a.hex={kind:'dark',left:1};duel.cherry=true
     draw();raceInput(0);updateRace(.33);draw()
     return [a.pile.length,a.creams,a.clears,a.curse,a.hex,a.chain,b.hex.left,duel.cherry]
   }),[2,1,1,null,null,0,2,false])
   // 落下を始めてから相手が2段差をつけても、あとから2段ボーナスを付けない。
   assert.deepEqual(await check(()=>{
     startRace(null);updateRace(2)
     const [a,b]=duel.lanes
     b.pile=[0];a.x=10;raceInput(0);b.pile.push(0)
     const cream=hasCream(a)
     updateRace(.33)
     return [cream,a.pile.length,a.creams]
   }),[false,1,0])
   // 同点ならぴったりでおじゃまを解除。追加の1段は付かない。
   assert.deepEqual(await check(()=>{
     startRace(null);updateRace(2)
     const a=duel.lanes[0]
     a.x=0;a.curse='rush';a.hex={kind:'rush',left:1}
     raceInput(0);updateRace(.33)
     return [a.pile.length,a.clears,a.curse,a.hex]
   }),[1,1,null,null])
   // 固定した側だけが毎回ホイップ付き。端は1段、7段から連続ぴったりを決めても8段で終了。
   assert.deepEqual(await check(()=>{
     $('whipMode').value='1';startRace(null);updateRace(2)
     const b=duel.lanes[1]
     const active=duel.lanes.map(hasCream)
     b.pile=[0];b.x=24;raceInput(1);updateRace(.33)
     const edge=b.pile.length
     b.pile=Array(7).fill(0);updateRace(.36)
     b.chain=1;b.x=0;raceInput(1);updateRace(.33)
     return [active,edge,b.pile.length,b.creams,duel.winner]
   }),[[false,true],2,8,1,1])
   assert.deepEqual(await check(()=>{
     startRace(opponents[1])
     return [duel.help,...duel.lanes.map(hasCream)]
   }),[-1,false,false])
   // 音のボタンは、音楽と効果音 → 効果音のみ → 音なし の順に切り替わり、設定は保存される。
   const audio=()=>check(()=>[sound,music,$('audio').dataset.music,$('audio').getAttribute('aria-label')])
   assert.deepEqual(await audio(),[true,true,'1','音楽と効果音'])
   await check(()=>$('audio').click())
   assert.deepEqual(await audio(),[true,false,'0','効果音のみ'])
   await check(()=>$('audio').click())
   assert.deepEqual(await audio(),[false,false,'0','音なし'])
   await page.reload()
   assert.deepEqual(await audio(),[false,false,'0','音なし'])
   await check(()=>$('audio').click())
   assert.deepEqual(await audio(),[true,true,'1','音楽と効果音'])
   // BGMは8分音符ごとに進み、タイトルで止まっている間は鳴らない。
   await check(()=>{
     window.played=[]
     ac={state:'running',currentTime:0,destination:{},createGain:()=>({gain:{},connect(){}})}
     playStep=(out,step,when,mood)=>played.push([step,Math.round(mood.tempo)])
     for(let i=0;i<60;i++)musicTick(1/60)
   })
   assert.deepEqual(await check(()=>played),[])
   await check(()=>{place(0);for(let i=0;i<60;i++)musicTick(1/60)})
   assert.deepEqual(await check(()=>[played.length,played[0],played.at(-1)]),[4,[0,105],[3,105]])
   // プリンライブは曲の時計で判定する。消音でも先頭と末尾の判定、途中停止、再開が同じ。
   await page.reload()
   await page.click('#gigButton')
   await page.click('#listen')
   assert.equal(await check(()=>!!demo),true)
   await page.selectOption('#mix',{index:4})
   await page.click('#gigSound')
   await page.click('#gigSound')
   assert.deepEqual(await check(()=>[demo,$('listen').disabled,sound]),[null,true,false])
   await check(()=>{window.ms=10000;performance.now=()=>ms})
   await page.click('#tracks button:first-child')
   await check(()=>{
     window.goToStep=(step,offset=0)=>{ms=1000*(gig.origin+step*gig.unit+offset);advanceGig();draw()}
     goToStep(0,-.07)
   })
   await page.keyboard.press('Space')
   await page.keyboard.press('Space')
   await check(()=>{goToStep(4,.14);tapGig();goToStep(8,.21);pauseGig()})
   assert.deepEqual(await check(()=>[gig.grades,gig.points,gig.max]),[['perfect','good','miss'],160,2])
   await check(()=>{ms+=15000;$('gigAgain').click();ms+=200;advanceGig();tapGig()})
   assert.equal(await check(()=>gig.grades.length),3)
   await check(()=>{ms+=810;advanceGig();goToStep(12);tapGig();goToStep(65)})
   assert.deepEqual(await check(()=>[gig.hits,gig.grades.length,read('gig-104'),concert.open]),[3,16,'260',true])
   await check(()=>{$('gigAgain').click();goToStep(65)})
   assert.equal(await check(()=>read('gig-104')),'260')
   await page.click('#pickTrack')
   await page.click('#tracks button:last-child')
   await check(()=>{
     for(const step of gig.track.chart){goToStep(step);tapGig()}
     goToStep(65)
   })
   assert.deepEqual(await check(()=>[gig.points,gig.max,gig.perfect,read('gig-132'),best]),[2400,24,24,'2400',41])
   await page.click('#exitGig')
   assert.deepEqual(await check(()=>[gig,mode,stack.length,school.open,concert.open]),[null,'move',0,false,false])
   // スタンプは各モードの保存済みの記録から数え、集めた数で味が選べるようになる。
   await check(()=>{
     for(const key of Object.keys(localStorage))if(key.startsWith('purutower-'))localStorage.removeItem(key)
     const put=(k,v)=>localStorage.setItem('purutower-'+k,v)
     put('best',20);put('medal-0',1);put('wins-0',1);put('gig-104',1199);put('skin','gold')
   })
   await page.reload()
   assert.deepEqual(await check(()=>[stampCount(),taste,$('stamps').classList.contains('fresh')]),[4,'plain',true])
   // カードを開いている間は、スペースキーでプリンを落とさない。
   await check(()=>$('stamps').click())
   await page.keyboard.press('Space')
   assert.equal(await check(()=>mode),'move')
   // まだ選べない味は押しても変わらない。
   await check(()=>{$('tastes').children[1].click();$('tastes').children[2].click()})
   assert.deepEqual(await check(()=>[card.open,taste,pudSkin===skins.choco,$('stamps').classList.contains('fresh'),$('stampGrid').querySelectorAll('.got').length]),[true,'choco',true,false,4])
   await check(()=>{card.close();localStorage.setItem('purutower-gig-104',1200);reset()})
   assert.deepEqual(await check(()=>[stampCount(),$('stampCount').textContent,$('stamps').classList.contains('fresh')]),[5,'5',true])
   // 後のライブの確認に影響しないよう、ここで足した記録は消しておく。
   await check(()=>localStorage.removeItem('purutower-gig-104'))
   await page.reload()
   assert.deepEqual(await check(()=>[taste,pudSkin===skins.choco]),['choco',true])
   assert.deepEqual(errors,[])
   console.log('注文、メダル、かざりの保存、倒壊、復活、通常モード、空の教室、CPU・ふたり対戦、ホイップ、おじゃま解除、試聴、プリンライブ OK')
 }finally{
   server.close()
   await browser.close()
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
