// 任意の確認。保存するファイルの一覧に漏れがないことと、通信を切っても遊べることを確かめる。
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')

const root=path.join(__dirname,'..')
const types={html:'text/html',woff:'font/woff',css:'text/css',js:'application/javascript',png:'image/png',webmanifest:'application/manifest+json'}
const server=http.createServer((req,res)=>{
 const file=decodeURIComponent(req.url.split('?')[0]).slice(1)||'index.html'
 const full=path.join(root,file)
 if(!full.startsWith(root)||!fs.existsSync(full)||fs.statSync(full).isDirectory()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',types[file.split('.').pop()]||'application/octet-stream')
 res.end(fs.readFileSync(full))
})

async function run(){
 // sw.js の一覧と、実際に必要なファイルを照らし合わせる。
 const listed=eval(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const files=(\[[^\]]+\])/)[1])
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
 const needed=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(url=>!url.includes(':'))
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'))
 for(const file of [...needed,'dot.woff',...manifest.icons.map(icon=>icon.src)])assert.ok(listed.includes(file),file+' が sw.js の一覧にありません')
 for(const file of listed)assert.ok(fs.existsSync(path.join(root,file==='./'?'index.html':file)),file+' がありません')

 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
   const context=await browser.newContext({viewport:{width:390,height:844}})
   const page=await context.newPage()
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   const url='http://127.0.0.1:'+server.address().port+'/'
   await page.goto(url)
   await page.evaluate(()=>navigator.serviceWorker.ready)
   await page.waitForFunction(()=>navigator.serviceWorker.controller)
   // サーバーを止めて通信も切り、保存済みのファイルだけで起動する。
   await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})
   await context.setOffline(true)
   await page.reload()
   await page.waitForFunction(()=>typeof mode!=='undefined'&&mode==='move'&&document.fonts.status==='loaded')
   assert.equal(await page.evaluate(()=>document.fonts.check('16px dot')),true)
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>stack.length===1||mode==='miss'||mode==='end')
   assert.equal(await page.evaluate(()=>typeof openCard+typeof startRace+typeof musicTick),'functionfunctionfunction')
   assert.deepEqual(errors,[])
   console.log('保存するファイルの一覧、オフラインでの起動とプレイ OK')
 }finally{
   server.close()
   await browser.close()
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
