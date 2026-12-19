const ink='#512b35',milk='#fffdf0',pink='#ff8895'
function sprite(w,h,draw){
 const s=document.createElement('canvas');s.width=w;s.height=h
 const c=s.getContext('2d')
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){let l=Math.floor(a*Math.sqrt(1-(i/(b+.25))**2));r(x-l,y+i,2*l+1,1,col)}
 }
 function line(x,y,X,Y,t,col){
  let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
  for(let i=0;i<=n;i++) r(x+(X-x)*i/n,y+(Y-y)*i/n,t,t,col)
 }
 function band(y,spans,col){for(let [x,len,h] of spans){r(x,y,len,h,col);y+=h}}
 function put(s,x,y){c.drawImage(s,x,y)}
 draw({c,r,oval,line,band,put,w,h});return s
}
function rim(s,col,n=1,shadow=0){
 return sprite(s.width,s.height,({c,r,put,w,h})=>{
  for(let j=-n;j<=n+shadow;j++)for(let i=-n;i<=n;i++)if(Math.abs(i)+Math.max(-j,j-shadow)<=n*1.6)put(s,i,j)
  c.globalCompositeOperation='source-in';r(0,0,w,h,col);c.globalCompositeOperation='source-over';put(s,0,0)
 })
}
const shine=sprite(9,11,({r})=>{r(4,0,1,11,milk);r(0,5,9,1,milk);r(3,3,3,5,milk);r(2,4,5,3,milk)})
const star=rim(sprite(13,15,({r,band})=>{
 band(2,[[6,1,2],[5,3,2],[3,7,1],[1,11,1],[3,7,1],[5,3,2],[6,1,2]],'#ffad32')
 r(6,4,1,6,'#ffed59');r(4,6,5,2,'#ffed59');r(5,6,2,2,milk)
}),ink)
function cherry(){
 return rim(sprite(17,18,({r,oval,line})=>{
 line(7,10,9,5,1,'#6d3a34');line(9,5,13,2,1,'#6d3a34');r(12,2,3,1,'#6d3a34')
 oval(7,11,5,5,'#c63448');oval(6,10,4,4,'#ff5057');r(7,6,2,2,'#9e3443');r(4,8,3,2,milk);r(4,10,1,1,milk);r(8,14,2,1,pink)
 }),ink)
}
const topFruit=cherry()
function pudding(face=0){
 let s=sprite(46,32,({r,oval,band,line})=>{
 band(4,[[10,26,1],[8,30,2],[7,32,4],[6,34,5],[5,36,4],[4,38,5],[5,36,1],[7,32,1],[10,26,1],[15,16,1]],'#ec8738')
 band(6,[[9,28,3],[8,30,5],[7,31,4],[6,33,4],[7,31,2],[10,26,2],[16,14,1]],'#ffb73b')
 band(8,[[8,28,6],[7,29,4],[6,31,4],[9,26,1],[13,19,1]],'#ffe168')
 r(12,16,17,7,'#ffe777');r(10,16,2,3,'#fff6b1');r(9,19,2,2,'#fff6b1')
 r(32,13,3,6,'#ffce43');r(34,18,2,3,'#ffce43')
 const glaze='#9c4026'
 band(3,[[13,20,1],[9,28,1],[7,32,6],[8,30,1],[11,24,1],[16,14,1]],glaze)
 r(10,10,4,4,glaze);r(11,14,2,1,glaze);r(28,10,4,5,glaze);r(29,15,2,1,glaze);r(34,9,3,4,glaze)
 band(3,[[13,20,1],[9,28,1],[8,30,3],[10,26,1],[13,20,1]],'#d86429')
 r(10,5,23,3,'#f18a36');r(13,4,19,1,'#f18a36')
 r(12,5,6,1,'#fff6bc');r(10,6,5,1,'#fff6bc');r(19,5,2,1,'#ffdb78');r(35,6,2,1,'#ffbe66')
 r(11,11,2,2,'#d96428');r(29,11,2,3,'#d96428')
 for(let x of [15,28]){
   if(face===1){r(x-1,17,5,1,ink);r(x,16,3,1,ink)}
   else if(face===2)r(x,18,3,1,ink)
   else{r(x,16,3,4,ink);r(x,16,1,1,milk)}
 }
 for(let x of [11,31]){r(x,20,5,2,'#ff8f78');r(x+1,20,2,1,'#ffb093')}
 if(face===3)r(22,20,2,3,ink)
 else if(face===1){r(20,19,6,3,ink);r(21,22,4,1,ink);r(21,21,4,1,pink)}
 else{r(20,19,1,2,ink);r(25,19,1,2,ink);r(21,21,4,1,ink)}
 })
 return rim(s,ink,1,1)
}
const puds=[0,1,2,3].map(face=>pudding(face))
function flavor(colors){
 return puds.map(img=>sprite(img.width,img.height,({put,c,w,h})=>{
  put(img,0,0)
  const data=c.getImageData(0,0,w,h),v=data.data
  const swaps=[0xec8738,0xffb73b,0xffe168,0xffe777,0xffce43,0xfff6b1]
  for(let i=0;i<v.length;i+=4){
    const k=swaps.indexOf((v[i]<<16)+(v[i+1]<<8)+v[i+2])
    if(k<0)continue
    const color=colors[k]
    v[i]=color>>16;v[i+1]=(color>>8)&255;v[i+2]=color&255
  }
  c.putImageData(data,0,0)
 }))
}
const berry=flavor([0xd8615f,0xfe8990,0xffb9bc,0xffc5bf,0xff9999,0xffede5])
const matcha=flavor([0x669853,0x90bf59,0xc3e875,0xd0ec88,0xadde6a,0xf3ffd0])
const frost=flavor([0x5f9fd6,0x94cdf0,0xd2efff,0xe2f6ff,0xb7e2fa,0xffffff])
// つるつるの注文では、ひんやりした色のプリンになる
// スタンプカードのごほうびで選べる味。pudSkin が今のふつうのプリン
const skins={plain:puds,
 choco:flavor([0x74452c,0xa0663b,0xc68a56,0xd29863,0xb47747,0xf3d5ad]),
 grape:flavor([0x7650b3,0x9f77dd,0xcbadfb,0xd7bdff,0xb590ef,0xf4eaff]),
 gold:flavor([0xb8860b,0xe6b41f,0xfff07a,0xfffbd0,0xffd84a,0xffffff])}
let pudSkin=puds
const atLevel=i=>ruleAt(i)==='ice'?frost:(i+1)%10===0?matcha:(i+1)%5===0?berry:pudSkin
const plate=rim(sprite(91,23,({oval,r})=>{
 oval(45,13,35,7,'#6495c7');oval(45,12,34,7,'#97d7ea')
 oval(45,11,43,8,'#6bb3de');oval(45,9,43,8,'#c6f7ff');oval(45,8,42,7,'#fffef4')
 oval(45,8,36,5,'#68b4dd');oval(45,9,36,5,'#b1e5f5');oval(45,10,32,4,'#e1faff')
 r(7,11,5,1,'#fff');r(15,13,8,1,'#fff');r(76,12,4,1,'#fff')
}),ink)
const trophy=rim(sprite(21,20,({r,oval})=>{
 for(let x of [2,14]){r(x,4,5,2,'#ffbb1d');r(x,5,2,4,'#ffbb1d');r(x+3,5,2,4,'#ffbb1d');r(x+1,9,3,1,'#ffbb1d')}
 r(9,10,3,6,'#ea8a2b');r(6,15,9,2,'#ffcd28');oval(10,8,4,4,'#ee8930');r(5,2,11,6,'#ffae21')
 r(6,2,8,7,'#ffdd3c');r(5,2,11,2,'#ffed6b');r(7,4,2,4,milk);r(9,9,3,1,'#ffdd3c')
}),ink)
const soda=sprite(66,86,({put,r,oval,line})=>{
 const d='#654251'
 oval(32,79,31,5,'#ee8d98');oval(32,78,27,4,'#ffdbbc')
 put(rim(sprite(66,83,({r,oval,line,put,band})=>{
 oval(32,77,18,3,'#619bc0');oval(32,76,18,3,'#d9fff8')
 oval(32,75,10,2,'#7ad6de');r(28,59,9,17,'#7ebddd');r(29,62,5,14,'#baf4f2');r(30,64,2,11,milk)
 oval(32,60,10,4,'#80cede')
 oval(32,46,21,17,'#92d9e6')
 band(28,[[9,47,9],[10,45,7],[11,43,5]],'#a2e3ec')
 oval(32,43,20,17,'#d0fbff')
 oval(32,44,18,15,'#16afa9')
 band(31,[[12,41,7],[13,39,6],[14,37,5]],'#25ceab')
 oval(32,34,20,5,'#87fcd7');oval(32,43,16,12,'#45e7ac')
 for(let [x,y] of [[18,38],[38,44],[26,50],[30,36]]){r(x,y,6,5,'#8bffcd');r(x+1,y,4,1,milk);r(x,y+1,1,2,milk)}
 for(let [x,y] of [[25,41],[35,50],[21,46],[27,54],[41,39],[30,44],[43,50],[37,55]])r(x,y,2,2,'#edffdc')
 r(12,34,2,7,milk);r(14,42,2,6,milk);r(16,48,2,2,milk);r(49,36,2,8,'#9efbf1');r(48,44,2,4,'#9efbf1')
 oval(32,29,24,5,'#75add2');oval(32,28,24,5,milk);oval(32,28,22,4,'#68efcb')
 line(6,3,18,29,5,'#ad5663');line(6,3,18,29,4,'#fff5de')
 for(let i=0;i<5;i++)line(6+i*2,4+i*5,9+i*2,5+i*5,2,'#ff6265')
 oval(35,24,14,10,'#d99967');oval(35,23,14,10,'#ffdf96');oval(34,21,12,9,'#fff1c8')
 for(let i=0;i<5;i++)oval(22+i*6,28,4,3,'#fff5ca')
 r(28,17,4,2,milk);r(26,19,2,2,milk);r(39,24,3,2,'#ffdc99')
 }),d),0,0)
 put(topFruit,29,0);put(shine,5,31);put(shine,45,47)
})
const cake=sprite(90,61,({put,r,oval})=>{
 oval(45,54,43,6,'#ea8e99')
 put(plate,0,36)
 put(rim(sprite(90,54,({oval,r,band,line})=>{
  for(let x=15;x<=74;x++){
   let y=26-Math.floor(Math.abs(x-54)*.25), h=22
   r(x,y,1,h,'#e88245');r(x,y,1,h-2,'#ffbf65');r(x,y,1,h-7,'#ffe4a3');r(x,y+10,1,6,milk)
   if(x>54)r(x,y,1,h-1,'#e69756')
  }
  for(let i=0;i<3;i++){let x=21+i*12,y=31+i*3;oval(x,y,4,3,'#ff6060');r(x-1,y-1,2,2,'#ffab84')}
  for(let x=55;x<75;x++)r(x,36-Math.floor((x-54)*.25),1,6,'#ffdfc3')
  for(let x=15;x<=74;x++){
   let y=23-Math.floor(Math.abs(x-54)*.25)
   r(x,y,1,6,'#fcb699');r(x,y,1,5,'#fff7db')
  }
  oval(47,18,24,7,'#fff7db');oval(33,17,16,5,'#fff7db')
  for(let x=20;x<=70;x+=9)oval(x,24-Math.floor(Math.abs(x-54)*.25),5,4,'#fffee7')
  for(let x of [45,61]){oval(x,15,6,6,'#ffdbb2');oval(x-1,14,5,5,milk);r(x-2,7,3,4,milk)}
 }), '#644052'),0,0)
 put(rim(sprite(22,23,({r,oval,band})=>{
  band(4,[[8,6,2],[6,10,2],[5,12,2],[4,14,3],[3,16,5],[5,12,2],[8,6,1]],'#dc384a')
  oval(10,12,6,6,'#ff5550');r(8,2,4,4,'#56b875');r(5,4,12,2,'#369967');r(8,5,4,2,'#96ce65')
  for(let [x,y] of [[8,9],[13,10],[10,13],[6,14],[14,15],[9,17]])r(x,y,1,2,'#ffeaa4')
  r(6,10,2,2,milk)
 }),ink),26,0)
 put(shine,66,27)
})
const logo=(()=>{
 let base=sprite(114,29,({r,line})=>{
 const col='#ffc338', red='#ff7185'
 r(6,8,12,3,col);r(15,10,3,4,col);line(15,13,10,18,3,col);r(7,19,5,3,col)
 for(let [x,y,w,h] of [[18,4,3,1],[17,5,1,3],[21,5,1,3],[18,8,3,1]])r(x,y,w,h,col)
 r(26,7,3,9,col);r(34,7,3,10,col);line(34,16,30,20,3,col);r(28,20,4,3,col)
 line(42,7,46,9,3,col);r(42,19,6,3,col);line(47,19,53,13,3,col);r(53,10,3,5,col)
 line(63,6,59,12,3,red);r(63,7,10,3,red);r(70,9,3,5,red);line(70,13,63,20,3,red);r(61,20,4,3,red);line(64,12,69,15,2,red)
 r(78,7,14,3,red);r(78,9,3,5,red);r(89,8,3,7,red);line(89,14,83,20,3,red);r(81,20,4,3,red)
 r(96,13,13,3,red)
 })
 let b=base.getContext('2d')
 b.globalCompositeOperation='source-atop'
 b.fillStyle='#ffed6c';b.fillRect(0,0,57,14);b.fillStyle='#ff9aa2';b.fillRect(57,0,57,14)
 for(let [x,y] of [[7,8],[26,7],[34,7],[42,7],[64,7],[79,7],[97,13]]){b.fillStyle='#fffce4';b.fillRect(x,y,2,1)}
 return rim(rim(base,ink,2,1),'#fffdf3',1,1)
})()
function sky(width,height){
 return sprite(width,height,({r,c,oval,w,h,put})=>{
  const g=c.createLinearGradient(0,0,0,h*.78)
  g.addColorStop(0,'#6dc7f7');g.addColorStop(.63,'#a1e7ff');g.addColorStop(1,'#fffae4')
  r(0,0,w,h,g)
  let seed=46634
  const rand=()=> (seed=(seed*16807)%2147483647)/2147483647
  function cloud(x,y,k){
   const lumps=[[-20,-3,6],[-13,-6,8],[-6,-10,10],[4,-8,8],[11,-5,6],[17,-4,5],[23,-2,3]]
   for(let [dy,col] of [[2,'#9ad5f5'],[0,'#d7efff'],[-3,'#fffefa']]){
    for(let [u,v,a] of lumps)oval(Math.round(x+u*k),Math.round(y+(v+dy)*k),Math.ceil(a*1.23*k),Math.ceil(a*.88*k),col)
    r(x-23*k,y+(dy-5)*k,47*k,5*k,col)
   }
   r(x+19*k,y-1,14*k,1,'#d7efff');r(x-33*k,y-5*k,11*k,1,'white')
  }
  cloud(w*.03,h*.32,1.2);cloud(w*.22,h*.19,.58);cloud(w*.81,h*.265,.86);cloud(w*.998,h*.17,.57)
  cloud(w*.27,h*.515,.43);cloud(w*.675,h*.555,.5)
  for(let i=0;i<w/7;i++){
   let x=rand()*w,y=rand()*h*.57
   if(Math.abs(x-w/2)<w*.24&&y<.27*h)continue
   if(i%5==0){r(x-1,y,3,1,'#ffffffcd');r(x,y-1,1,3,'#ffffffcd')}
   else r(x,y,1,1,'#ffffffbb')
  }
  for(let [x,y,k] of [[.13,.39,1],[.72,.12,0],[.82,.46,1],[.29,.29,0],[.64,.31,1],[.38,.58,0],[.925,.31,0],[.19,.55,0]]){
   const a=Math.round(w*x),b=Math.round(h*y);r(a-2,b,5,1,milk);r(a,b-3,1,7,milk);if(k)r(a-1,b-1,3,3,'#fff4a2')
  }
  for(let i=0;i<2;i++){
   const mounds=[]
   for(let x=-10;x<w+22;){let a=Math.round(11+rand()*17);mounds.push([x,Math.round(h*(.71+i*.045)-Math.abs(x-w/2)/w*52+rand()*14),a]);x+=Math.round(a*1.15)}
   for(let [dy,col] of [[0,'#fffefa'],[6,'#e1f5ff'],[10,i?'#cee7fc':'#bce4ff']]){
    for(let [x,y,a] of mounds){oval(x,y+dy,a+3,a,col);r(x-a,y+dy,a*2,h,col)}
   }
  }
 })
}
function table(w,h){
 return sprite(w,h,({r,oval})=>{
  r(0,0,w,h,'#ffebd9')
  for(let y=0;y<h;){
   let l=Math.round(6+y*.23)
   for(let j=0;j<l;j++){
    let s=(15+(y+j)*.18)
    for(let x=Math.floor(-w/2/s)-1;x<w/s/2+1;x++){
     let a=Math.round(w/2+s*(2*x-.5))
     r(a,y+j,Math.round(w/2+s*(2*x+.5))-a,1,'#ff9eac99')
    }
   }
   y+=l
   let n=Math.round(6+y*.23);r(0,y,w,n,'#ff819666')
   for(let j=0;j<n;j++){
    let s=15+(y+j)*.18
    for(let x=Math.floor(-w/2/s)-1;x<w/s/2+1;x++){
     let a=Math.round(w/2+s*(2*x-.5))
     r(a,y+j,Math.round(w/2+s*(2*x+.5))-a,1,'#ff859596')
    }
   }
   y+=n
  }
  r(0,0,w,1,'#d86e82');r(0,1,w,1,'#fff8ed')
 })
}

// 金の実はプリンの赤い飾りと区別できるよう、葉と白い縁を付ける。
const goldFruit=rim(rim(sprite(20,21,({oval,line,r})=>{
 line(9,10,12,4,1,ink)
 line(12,4,15,2,1,ink)
 r(7,3,4,3,'#389957');r(6,3,4,1,'#8fe964')
 oval(9,13,6,5,'#df6f1d');oval(9,12,6,5,'#ffba24')
 oval(8,12,5,4,'#ffe844')
 r(6,10,3,2,'#fffffa');r(5,12,1,1,milk)
 r(8,7,3,2,'#ee8d27');r(12,15,2,1,'#ffde40')
}),ink),milk)
const wing=rim(sprite(19,15,({band,r})=>{
 band(2,[[1,4,1],[1,7,1],[2,10,1],[3,12,1],[5,12,1],[3,14,2],[5,12,1],[8,9,2],[11,5,1]],'#a3dfff')
 band(2,[[1,4,1],[1,7,1],[2,10,1],[4,11,1],[8,9,1]],milk)
 r(4,7,11,1,milk);r(6,8,10,1,milk);r(9,10,7,1,milk)
}),ink)

// 喫茶店のお客さん。耳だけの絵はクリア特典にも使う。
// 0ネコ 1ウサギ 2クマ 3カエル 4ペンギン 5クロネコ
const coats=['#ffa755','#fff7eb','#c88055','#86d45c','#4d6296','#54435f']
const shadows=['#dd6d30','#edb7ac','#935039','#4f9f45','#35467a','#372a41']
function earPair(kind){
 return rim(sprite(36,17,({oval,r,line})=>{
   const color=coats[kind]
   for(const flip of [false,true]){
     const box=(x,y,w,h,c)=>r(flip?36-x-w:x,y,w,h,c)
     const round=(x,y,a,b,c)=>oval(flip?35-x:x,y,a,b,c)
     if(kind===3){
       // カエルは頭の上に目がある
       round(9,9,6,6,color);round(9,8,4,4,milk);box(8,5,3,4,ink);box(8,5,1,1,milk)
     }else if(kind===4){
       // ペンギンのニット帽
       box(15,0,3,4,milk);box(13,1,5,2,milk)
       box(9,4,9,3,'#ff5d6c');box(7,6,11,5,'#ff5d6c');box(7,8,11,1,'#ffc9c4')
       box(5,11,13,5,'#fff1dd');box(7,11,2,5,'#f3c9b8');box(12,11,2,5,'#f3c9b8');box(16,11,2,5,'#f3c9b8')
     }else if(kind===0||kind===5){
       for(let i=0;i<10;i++)box(5,3+i,2+i,1,color)
       for(let i=0;i<6;i++)box(7,7+i,1+i,1,'#ff817b')
       box(5,4,1,6,kind?'#84708f':'#ffe09e')
     }else if(kind===1){
       round(10,8,4,7,color)
       round(10,9,2,5,'#ff9fa3')
       box(9,5,1,5,'#ffcdca')
     }else{
       round(8,8,6,6,color)
       round(8,9,4,4,'#874438')
       round(8,9,3,3,'#ffc47b')
     }
   }
 }),ink)
}
const ears=coats.map((_,kind)=>earPair(kind))
function customer(kind,happy){
 const color=coats[kind]
 return sprite(40,38,({put,oval,r})=>{
   put(ears[kind],2,0)
   put(rim(sprite(40,38,({r,oval,band})=>{
     oval(19,22,15,11,shadows[kind]);oval(19,21,15,11,color)
     r(12,10,15,3,color)
     if(kind===0){
       for(const x of [15,19,23])r(x,10,2,x===19?5:3,'#d77635')
       oval(19,27,10,5,'#ffecc1')
       for(let x of [4,31]){r(x,19,4,2,'#d77635');r(x,23,4,2,'#d77635')}
     }
     if(kind===2)oval(19,25,7,5,'#ffe5ae')
     if(kind===3)oval(19,28,10,4,'#d6f5a0')
     if(kind===4)oval(19,24,11,8,milk)
     // クロネコは顔が暗いので、線を明るい色で描く
     const pen=kind===5?'#fff3d6':ink
     for(const x of [12,26]){
       const e=kind===4?(x<19?x+2:x-2):x
       if(kind===3){}
       else if(happy){r(e-2,21,5,1,pen);r(e-1,20,3,1,pen)}
       else if(kind===5){r(e-2,19,5,4,'#ffe14f');r(e,19,1,4,ink)}
       else {r(e-1,19,3,4,ink);r(e-1,19,1,1,milk)}
       r(x+(x<19?-4:0),24,5,2,kind===5?'#c0607a':'#ff9083')
     }
     if(kind===3){
       r(13,24,13,1,ink);r(12,23,1,1,ink);r(26,23,1,1,ink)
       if(happy){r(15,25,9,2,ink);r(16,26,7,1,'#ff8593')}
     }else if(kind===4){
       r(17,22,5,2,'#ffa62b');r(18,24,3,1,'#e9781f')
       if(happy)r(18,25,3,2,'#ff8593')
     }else{
     r(18,23,3,2,kind===1||kind===5?'#e76877':ink)
     r(19,25,1,2,pen);r(16,26,3,1,pen);r(20,26,3,1,pen)
     r(15,25,1,1,pen);r(23,25,1,1,pen)
     if(happy){r(17,27,5,2,kind===5?'#2a1c30':ink);r(18,28,3,1,'#ff8593')}
     }
   }),ink),0,0)
   for(let x of [7,24])put(rim(sprite(11,9,({oval,r})=>{
      oval(5,4,4,3,color);r(3,5,1,2,shadows[kind]);r(6,5,1,2,shadows[kind])
   }),ink),x,28)
 })
}
const customers=coats.map((_,i)=>[customer(i,false),customer(i,true)])
const love=rim(sprite(15,14,({r,band})=>{
 r(2,2,4,1,pink);r(9,2,4,1,pink)
 r(1,3,6,2,pink);r(8,3,6,2,pink)
 band(5,[[1,13,2],[2,11,1],[3,9,1],[4,7,1],[5,5,1],[6,3,1],[7,1,1]],'#fa5369')
 r(3,3,2,2,milk)
}),ink)

const crown=rim(sprite(36,17,({oval,r,line})=>{
 for(let i=0;i<9;i++){
   r(6+Math.floor(i/4),4+i,2+i,1,'#ffce32')
   r(28-i-Math.floor(i/4),4+i,2+i,1,'#ffce32')
   r(17-i,3+i,2+i*2,1,'#ffe457')
 }
 r(8,11,20,4,'#eb8b23');r(8,11,20,2,'#fff18a')
 for(const [x,y] of [[6,4],[17,2],[29,4]])oval(x,y,1,1,'#ffef61')
 r(16,8,4,5,'#b63c44');r(17,8,3,4,'#ff5364');r(17,9,1,1,milk)
 r(10,10,2,2,'#48abbf');r(24,10,2,2,'#48abbf')
}),ink)

// 左右の小さなクリームまで着地可能。中央の山が2段ボーナスの目印。
const whip=rim(sprite(51,20,({oval,r,band})=>{
 for(const x of [6,14,36,44]){
   oval(x,15,5,3,'#c8ebf4')
   oval(x,14,5,3,'#fffff6')
 }
 band(2,[[26,4,2],[23,6,2],[19,12,3],[16,18,3],[13,24,4],[14,22,2],[17,16,1]],'#ffca85')
 oval(25,13,12,4,'#fff5d0')
 oval(25,10,9,3,'#ffe2a4')
 oval(24,9,8,2,'#fffdf1')
 oval(25,6,5,2,'#fffdf1')
 r(26,3,3,3,'#fffdf1')
 r(17,12,8,2,'white')
 r(22,13,5,2,'white')
}),ink)

// 空の教室の雲。氷の粒、三日月、風のしっぽ。
function cloudBadge(kind){
 return rim(sprite(45,33,({r,oval,line,put})=>{
   const night=kind==='dark',wind=kind==='rush'
   const light=night?'#a398df':wind?'#fff6cf':'#f4ffff'
   const edge=night?'#68599e':wind?'#ffb187':'#72c4ef'
   if(night){
     oval(32,8,7,7,'#ffdb56')
     oval(29,6,6,6,'#514784')
     r(29,3,1,5,milk);r(27,5,5,1,milk)
   }
   for(const [x,y,w,h] of [[10,19,8,7],[20,14,10,10],[31,19,9,7],[21,21,14,6]])oval(x,y,w,h,edge)
   for(const [x,y,w,h] of [[10,18,8,5],[20,13,10,9],[31,18,9,5],[21,19,13,5]])oval(x,y,w,h,light)
   r(15,8,5,2,milk);r(13,10,2,2,milk)
   const face=night?'#3f2855':ink
   r(14,15,2,4,face);r(25,15,2,4,face)
   r(10,19,4,2,pink);r(27,19,4,2,pink)
   r(19,20,3,1,face);r(18,19,1,1,face);r(22,19,1,1,face)
   if(wind){
     r(28,23,15,2,'#fffbed');r(17,27,20,2,'#fffbed');r(37,20,6,2,'#fffbed')
   }else if(night)put(shine,0,0)
   else for(const x of [10,20,30]){r(x,26,2,6,'#7ce6ff');r(x-2,28,6,2,'#7ce6ff')}
 }),ink)
}

// 3つのゾーンを突破したごほうび。両端の雲に小さな虹をかける。
const rainbow=rim(sprite(39,19,({r,oval,c})=>{
 const colors=['#ff7180','#ffb148','#fff371','#71e5b5','#71c7ff','#cb9fff']
 colors.forEach((col,i)=>oval(19,15,15-i*2,15-i*2,col))
 c.globalCompositeOperation='destination-out'
 oval(19,15,4,4,milk);r(0,16,39,3,milk)
 c.globalCompositeOperation='source-over'
 for(const x of [7,31]){
   oval(x,15,7,3,'#8dc4ed');oval(x,12,4,4,'#c4eeff')
   oval(x,14,7,2,milk);oval(x-1,12,4,3,milk)
   r(x-3,13,1,2,ink);r(x+2,13,1,2,ink)
 }
 r(12,4,1,4,milk);r(11,5,3,1,milk)
}),ink)

// ライブ用のマイクと、流れる音符
const micSprite=rim(sprite(24,25,({oval,line,r})=>{
 line(2,20,12,10,4,'#76598b');line(2,20,12,10,2,'#a5d7fa')
 oval(15,8,8,8,'#955e9b');oval(15,7,7,7,'#f47897');oval(14,6,6,5,'#ffaca8')
 line(9,2,20,13,2,ink);r(14,2,3,2,milk);r(9,9,2,2,milk)
}),ink)
const liveNote=rim(sprite(18,20,({oval,r})=>{
 oval(6,15,5,4,'#d73e77');oval(6,14,5,3,'#ff84a0')
 r(8,1,3,14,'#ff84a0');r(11,2,4,4,'#ff84a0');r(14,4,3,4,'#ff84a0')
 r(3,13,4,2,milk);r(9,2,2,6,milk)
}),ink)
const speaker=rim(sprite(26,43,({r,oval})=>{
 r(0,0,26,43,'#40234d');r(2,2,22,39,'#6c4371')
 for(const [y,radius] of [[10,6],[29,10]]){
   oval(13,y,radius,radius,'#2d203e');oval(13,y,radius-2,radius-2,'#886394')
   oval(13,y,radius-3,radius-3,'#422648');oval(13,y,2,2,'#ffd57e')
 }
}),ink)
