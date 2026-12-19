// 対戦本体の時計を60fpsで進める。入力と描画、音、保存は使わない。
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const source=fs.readFileSync(path.join(__dirname,'..','duel.js'),'utf8')
const noop=()=>{}
const context=vm.createContext({
 document:{getElementById:noop},$:()=>({}),tune:noop,buzz:noop,console
})
vm.runInContext(source,context,{filename:'duel.js'})
vm.runInContext('('+simulate.toString()+')()',context)

function simulate(){
 const runs=1000
 const names=['ミケ','ペン','ヨル']
 for(const [u,v,fixed] of [[1,1,false],[0,1,false],[1,2,false],[0,2,false],[0,2,true]]){
   let wins=0,draws=0,trails=0,comebacks=0
   const times=[]
   for(let g=0;g<runs;g++){
     // 同じ対戦番号は同じ乱数列で開始し、先に書いたCPUの左右を毎回入れ替える。
     let seed=70239+g*2027
     Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646
     const first=g%2?0:1
     const lanes=[0,1].map(i=>({
       i,bot:opponents[i===first?u:v],pile:[],chain:0,round:0,notice:'',flash:0,
       hex:null,curse:null,claim:false,dir:1,cream:false,creams:0,clears:0,burst:0
     }))
     duel={help:fixed?first:-1,lanes,elapsed:0,countdown:0,winner:null,celebrate:0,
       cherry:false,wait:cherryFirst,toss:null}
     lanes.forEach(nextPiece)
     let behind=null
     while(duel.winner===null){
       updateRace(1/60)
       if(duel.elapsed>300)throw Error('5分以内に決着しませんでした')
       const gap=lanes[0].pile.length-lanes[1].pile.length
       if(behind===null&&duel.winner===null&&Math.abs(gap)>=2)behind=gap<0?0:1
     }
     if(duel.winner===first)wins++
     if(duel.winner===2)draws++
     if(behind!==null)trails++
     if(duel.winner===behind)comebacks++
     times.push(duel.elapsed)
   }
   times.sort((a,b)=>a-b)
   const median=(times[runs/2-1]+times[runs/2])/2
   console.log(names[u]+' vs '+names[v],fixed?names[u]+'に固定':'自動',
     wins+'勝 / '+runs+'戦',draws+'分け','最初に2段遅れた側の逆転 '+comebacks+'/'+trails,
     '決着の中央値 '+median.toFixed(1)+'秒')
 }
}
