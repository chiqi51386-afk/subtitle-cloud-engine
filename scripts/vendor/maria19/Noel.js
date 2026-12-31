const Noel=(()=>{
const {sin,cos,PI,abs,max,min,pow,floor,sqrt}=Math,TAU=2*PI,cl=x=>min(1,max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),frac=x=>x-floor(x),rnd=x=>frac(sin(x*199.71+14.25)*1976.72),wave=x=>.5+.5*cos(TAU*x),ease=x=>1-(1-cl(x))**3,bump=x=>1-pow(1-cl(x),3)*cos(cl(x)*6.2)
const fonts={Be:'BeVietnamPro-Bold.ttf',BeBlack:'BeVietnamPro-Black.ttf',MontBlack:'Montserrat-Black.ttf',Lora:'Lora-Bold.ttf',Anton:'Anton-Regular.ttf',Khmer:'NotoSansKhmer_wdth_wght.ttf',Battambang:'Battambang-Bold.ttf',Kantum:'KantumruyPro_wght.ttf'}
const types=[
['H01','双天使 · 玻璃祈祷心','半透明滚动','Be','A01 A02 A03','五行柔边上滚，冬青叶随金色重音走，最后一句停在心口。'],
['H02','报喜鸽 · 雪夜圣窗','半透明滚动','Lora','A04 A02 A03','双鸽衔十字架，拱窗内三行接力，窗沿两束光循环相遇。'],
['H03','黄梅报春 · 阖家平安','半透明滚动','BeBlack','L04 A05','两只小羊守岁，梅花玻璃心，祝福逐行上移，金星落在词尾。'],
['O01','蓝宝石 · 弧形领读','闪光描边','MontBlack','M02','合掌青光描边，四行扇弧字依次换红，白边掠过星芒。'],
['O02','红丝绒 · 金线签名','闪光描边','BeBlack','A04','两句错拍推近，反射光只走字的金边。'],
['O03','十字星 · 珠光描边','闪光描边','Lora','M04','珍珠光沿着字肩滚动，金色十字星划过重音行。'],
['J01','讲道 · 一拍换句','快速跳字','BeBlack','','低位短句快速切换，首拍轻弹，句间没有空白。'],
['J02','独词 · 重拍落点','快速跳字','MontBlack','','同一位置一次一个词，重词放大落稳，句尾多留一拍。'],
['J03','接力 · 一字一跃','快速跳字','BeBlack','','整句保持可见，每个词独立弹起变金再落回原位。'],
['S01','日出 · 金粉显影','粒子扫描','Anton','','薄金光线拖着碎星写出标题，下方副题慢半拍跟进。'],
['S02','冰川 · 双向点亮','粒子扫描','BeBlack','','两道冰蓝光从字心相向展开，紫色外沿散出冰晶。'],
['S03','朱砂 · 春联回扫','粒子扫描','Lora','','上下两行反向扫出，暖白字叠朱红边，飘出金箔。'],
['L01','圣母 · 羔羊与天使','羔羊','BeBlack','M06 L01 L05','圣母祈祷像与双轨光环，左侧小羊低头觅食，右侧天使回应，红底逐词跟读。'],
['L02','星野 · 铃铛小羊','羔羊','BeBlack','M06 L02 L05','小羊起落，金星沿草地前行，蓝色底板上逐词弹起。'],
['L03','新春 · 衔来第一封信','羔羊','BeBlack','L03 A05','小羊衔红包，春节祝词向上弹入，梅枝下落金箔。'],
['L04','团圆 · 双羊迎春','羔羊','Lora','L04 A05','双羊碰鼻，年份翻到新年，春联字边亮起。'],
['R01','圣母 · 水晶念珠','念珠','BeBlack','M01 M03','手托圣母，五端念珠依次折射青紫光，糖杖缝边短句逐词展开。'],
['R02','法蒂玛 · 玫瑰花冠','念珠','Be','M04','粉晶心形念珠与珍珠十字架，祷文在双行绸带上轮替。'],
['R03','晨祷 · 金珠回廊','念珠','Lora','M02 A04','双鸽下方的合掌念珠，珠光环绕，十字架随链摆动。']]
const texts=[
['Lạy Chúa Giêsu,|đêm Giáng Sinh này,|xin ghé thăm|từng mái nhà.|Xin ôm lấy|người cô đơn,|ủi an người đau yếu,|và dẫn người xa quê|trở về bên gia đình.|Xin ban cho chúng con|một mùa Giáng Sinh|đầy bình an.','ឱព្រះយេស៊ូ|ក្នុងរាត្រីនេះ|សូមយាងមក|គ្រប់គ្រួសារ។|សូមឱបក្រសោប|អ្នកឯកា|កម្សាន្តចិត្តអ្នកជំងឺ|និងនាំអ្នកនៅឆ្ងាយ|ឱ្យត្រឡប់មកផ្ទះ។|សូមប្រទានឱ្យយើង|នូវសេចក្ដីសុខសាន្ត។|អាម៉ែន។'],
['Lạy Chúa,|trong năm mới,|xin chúc lành|cho gia đình con.|Xin gìn giữ|cha mẹ con|luôn mạnh khỏe.|Xin cho mỗi nhà|được bình an.|Xin cho chúng con|biết yêu thương.|Amen.','ឱព្រះអម្ចាស់|ក្នុងឆ្នាំថ្មីនេះ|សូមប្រទានពរ|ដល់គ្រួសារខ្ញុំ។|សូមថែរក្សា|ឪពុកម្តាយខ្ញុំ|ឱ្យមានសុខភាពល្អ។|សូមឱ្យគ្រប់ផ្ទះ|បានសុខសាន្ត។|សូមឱ្យយើង|ចេះស្រឡាញ់គ្នា។|អាម៉ែន។'],
['Lạy Mẹ Maria,|xin cầu cho chúng con.|Xin dẫn chúng con|đến cùng Chúa.|Xin Mẹ chở che|từng gia đình.|Xin gìn giữ|những người con yêu.|Mẹ ơi,|xin ở bên con.|Con cám ơn Mẹ.|Amen.','ឱព្រះនាងម៉ារី|សូមជួយអធិស្ឋាន|សម្រាប់យើងខ្ញុំ។|សូមនាំយើង|ទៅរកព្រះអម្ចាស់។|សូមការពារ|គ្រប់គ្រួសារ។|ឱព្រះមាតា|សូមគង់នៅ|ជាមួយយើងខ្ញុំ។|អាម៉ែន។'],
['Chúa|luôn|ở|bên con|Hãy|vững tin|vào|tình yêu|của|Người|Bình an|cho con','ព្រះអង្គ|គង់នៅ|ជាមួយ|យើង|ចូរ|មានជំនឿ|លើ|សេចក្ដីស្រឡាញ់|របស់|ព្រះអង្គ|សូមបាន|សុខសាន្ត'],
['Mừng Chúa Giáng Sinh|Bình an cho mọi nhà|Đêm thánh vô cùng|Ánh sao dẫn đường|Chúc mừng năm mới|Vạn sự bình an','រីករាយបុណ្យណូអែល|សុខសាន្តគ្រប់គ្រួសារ|រាត្រីដ៏វិសុទ្ធ|ពន្លឺផ្កាយនាំផ្លូវ|សួស្តីឆ្នាំថ្មី|សូមបានសុខសាន្ត']]
function config(code,lang='vi'){
 let [,title,group,font,parts,info]=types.find(z=>z[0]===code),k=code[0],a=code==='J02'?3:k==='S'?4:k==='R'||code==='O03'?2:['H03','L03','L04','S03'].includes(code)?1:0
 return {code,title,group,font:lang==='km'?'Battambang':font,parts:parts?parts.split(' '):[],info,lang,lines:texts[a][+(lang==='km')].split('|'),beat:code==='J02'?.46:k==='S'?2:k==='O'?1.05:k==='J'?.98:k==='H'?1.58:1.36,size:1,opacity:.49,roll:k==='H',year:2027,layer:'all'}
}
function duration(o){return o.beat*o.lines.length}
const memo=new Map
function pathPts(key,segments,n){
 let id=key+n;if(memo.has(id))return memo.get(id)
 let all=[],len=0,last=segments[0],r=last
 for(let l of segments.slice(1)){let a=r;for(let i=1;i<=120;i++){let u=i/120,m=1-u,z=[0,1].map(j=>m**3*a[j]+3*m*m*u*l[j]+3*m*u*u*l[j+2]+u**3*l[j+4]);len+=Math.hypot(z[0]-last[0],z[1]-last[1]);all.push([...z,len]);last=z}r=last}
 let j=0,P=[];for(let i=0;i<n;i++){while(all[j][2]<i*len/n)j++;P.push(all[j].slice(0,2))}memo.set(id,P);return P
}
const heart=[[360,594],[195,421,9,525,51,728],[74,865,268,995,360,1083],[454,995,647,865,669,728],[711,525,525,421,360,594]]
const arch=[[360,468],[534,503,645,563,646,690],[646,800,646,937,646,1008],[566,1055,155,1055,74,1008],[74,935,74,800,74,690],[75,563,186,503,360,468]]
function draw(c,time,o,media={}){
 const {code:k,font,lang,lines:L,beat,layer}=o,N=L.length,km=lang==='km',t=time,cat=k[0],v=+k[2],show=x=>layer==='all'||layer===x||layer==='glass'&&cat==='H'&&(x==='frame'||x==='text')
 const cues=Array.isArray(o.srtCues)&&o.srtCues.length?o.srtCues:null
 let p=frac(t/duration(o))*N,i=floor(p),f=p-i,srtActive=true,srtLinePos=null,srtActiveCue=-1
 if(cues){
  let activeIdx=-1,prevIdx=-1
  for(let idx=0;idx<cues.length;idx++){
   if(t>=cues[idx].start&&t<=cues[idx].end){activeIdx=idx;break}
   if(t>cues[idx].end)prevIdx=idx
  }
  srtActiveCue=activeIdx
  if(activeIdx>=0){
   i=activeIdx;f=cl((t-cues[i].start)/max(0.05,cues[i].end-cues[i].start));p=i+f
   if(cat==='H'){const nxt=cues[i+1];srtLinePos=i+(nxt?s((f-.65)/.35)*.5:0)}
  }else{
   srtActive=false
   if(cat==='H'){
    if(prevIdx<0){i=0;f=0;p=0;srtLinePos=0}
    else if(prevIdx>=cues.length-1){i=cues.length-1;f=1;p=i+1;srtLinePos=cues.length-1}
    else{
     const c0=cues[prevIdx],c1=cues[prevIdx+1],gapU=cl((t-c0.end)/max(0.05,c1.start-c0.end))
     i=prevIdx;f=1;p=prevIdx+.5+.5*s(gapU);srtLinePos=p
    }
   }else if(['O','S','L','R'].includes(cat)&&prevIdx>=0){
    const grpSize=(cat==='O'&&v===1)?4:(cat==='L'&&v===2)?1:2
    const grpStart=prevIdx-(prevIdx%grpSize),grpEnd=min(cues.length-1,grpStart+grpSize-1)
    if(t>=cues[grpStart].start&&t<=cues[grpEnd].end){
     srtActive=true;i=prevIdx;f=1;p=prevIdx+.5
    }
   }
  }
 }
 const gold='#ffcf42',ivory='#fffaf1',wine='#a40830',blue='#1d338e',aqua='#72fff6',sun='#ffea67',white='#ffffff'
 const lhScale=Number.isFinite(Number(o.lh))&&Number(o.lh)>0?Number(o.lh):1
 c.save();{const _s=min(c.canvas.width/720,c.canvas.height/1280);c.translate((c.canvas.width-720*_s)/2,(c.canvas.height-1280*_s)/2);c.scale(_s,_s);}c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
 function at(x,y,z,fn,r=0,a=1){if(a<=0)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(z,z);c.globalAlpha*=cl(a);fn();c.restore()}
 function rect(x,y,w,h,r,col,edge,l=1){c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=l;c.strokeStyle=edge;c.stroke()}}
 function grad(x,y,u,v,...ls){let g=c.createLinearGradient(x,y,u,v);ls.forEach((z,i)=>g.addColorStop(i/(ls.length-1),z));return g}
 function dot(x,y,r,col){if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function glow(x,y,r,col,a=1){if(r<.3||a<=.01)return;c.save();c.globalAlpha*=cl(a);let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,white);g.addColorStop(.18,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 function line(x,y,u,v,col,n=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=n;c.stroke()}
 function star(x,y,r,col=gold,a=1,rot=0){if(r<.6)return;glow(x,y,r*1.46,col,a*.48);at(x,y,r,()=>{c.beginPath();c.moveTo(0,-1.25);for(let h=0;h<4;h++){c.quadraticCurveTo(.05,-.075,1.25,0);c.rotate(PI/2)}c.closePath();c.fillStyle=white;c.fill()},rot,a)}
 function asset(key,x,y,w,h,outline){
  let m=media[key];if(!m)return
  let [im,b]=m, [X,Y,W,H]=b||[0,0,im.videoWidth||im.width,im.videoHeight||im.height]
  let z=min(w/W,h/H)
  function paint(){c.drawImage(im,X,Y,W,H,x-W*z/2,y-H*z/2,W*z,H*z)}
  if(outline){c.save();c.shadowColor=outline;c.shadowBlur=7;for(let j=0;j<6;j++){c.shadowOffsetX=cos(j*PI/3)*4;c.shadowOffsetY=sin(j*PI/3)*4;paint()}c.restore()}
  paint()
 }
 function face(sz,F=font){const wt=o.bold===false?'400 ':(o.bold===true?'800 ':(km&&F!=='Battambang'?'800 ':''));const st=o.italic?'italic ':'';c.font=st+wt+sz+'px "'+F+'"'}
 const lsPx=(!km&&Number.isFinite(Number(o.ls)))?Number(o.ls):0
 function measureLs(str){return c.measureText(str).width+(lsPx!==0&&!km&&str.length>1?lsPx*(Array.from(str).length-1):0)}
 function fit(str,sz,w){const ww=w*(Number(o.wrapW)>0?Number(o.wrapW):1);face(sz*o.size);return min(sz*o.size,sz*o.size*ww/max(1,measureLs(str)))}
 function wrapBalanced(str,baseSz,maxW,maxLines=3){
  const ww=maxW*(Number(o.wrapW)>0?Number(o.wrapW):1),raw=String(str||'').trim()
  let sz=baseSz*o.size;face(sz)
  if(!raw||measureLs(raw)<=ww)return{lines:[raw],sz}
  const ws=words(raw),gap=km?'':' '
  const joinW=(arr)=>arr.join(gap)
  const tryWrap=(testSz)=>{
    face(testSz)
    const lines=[];let cur=[]
    for(const w of ws){
      const cand=cur.length?joinW([...cur,w]):w
      if(cur.length&&measureLs(cand)>ww){lines.push(joinW(cur));cur=[w]}
      else cur.push(w)
    }
    if(cur.length)lines.push(joinW(cur))
    return lines
  }
  const minReadable=min(sz,max(38*o.size,sz*.62))
  let bestSz=sz,bestLines=tryWrap(sz)
  while(bestLines.length>maxLines&&bestSz>minReadable){
    bestSz=max(minReadable,bestSz*.88);bestLines=tryWrap(bestSz)
  }
  if(bestLines.length<=maxLines&&bestLines.length>1){
    // Rebalance lines evenly by character/word weight while respecting maxW
    const targetN=bestLines.length,avg=ws.length/targetN,re=[]
    let idx=0
    for(let li=0;li<targetN;li++){
      const end=li===targetN-1?ws.length:max(idx+1,Math.round((li+1)*avg))
      let slice=ws.slice(idx,end)
      while(slice.length>1&&measureLs(joinW(slice))>ww)slice.pop()
      re.push(joinW(slice));idx+=slice.length
    }
    if(idx<ws.length)re[re.length-1]=joinW([re[re.length-1],...ws.slice(idx)].filter(Boolean))
    if(re.every(ln=>measureLs(ln)<=ww*1.06))bestLines=re
  }
  // Final safety clamp if any single long line still exceeds ww
  face(bestSz);const widest=max(1,...bestLines.map(ln=>measureLs(ln)))
  if(widest>ww)bestSz=max(24,bestSz*(ww/widest))
  return{lines:bestLines,sz:bestSz}
 }
 function drawBoxLines(lines,x,y,sz,lineStep,padX=20,padY=10){
  if(!o.boxOn||o.roll)return
  face(sz);const bw=max(1,...lines.map(ln=>measureLs(ln)))+padX*2
  const bh=(lines.length-1)*lineStep+sz*1.36+padY,br=Number.isFinite(Number(o.br))?Number(o.br):14
  const ba=Number.isFinite(Number(o.bo))?cl(Number(o.bo)/100):.85,bc=o.bc||'#181818'
  c.save();c.globalAlpha*=ba;rect(x-bw/2,y-bh/2,bw,bh,br,bc);c.restore()
 }
 function drawBoxBehind(str,x,y,sz,padX=20,padY=10){
  if(!o.boxOn||o.roll)return
  face(sz);const bw=measureLs(str)+padX*2,bh=sz*1.36+padY,br=Number.isFinite(Number(o.br))?Number(o.br):14
  const ba=Number.isFinite(Number(o.bo))?cl(Number(o.bo)/100):.85,bc=o.bc||'#181818'
  c.save();c.globalAlpha*=ba;rect(x-bw/2,y-bh/2,bw,bh,br,bc);c.restore()
 }
 function txt(str,x,y,sz,fill,edge,sw=4,shadow=0){
  face(sz);if(shadow){c.shadowColor='rgba(64,18,24,.84)';c.shadowBlur=shadow;c.shadowOffsetY=2}
  const hasStroke=o.strokeOn===false?false:(o.strokeOn===true||Boolean(edge&&sw));
  const effSw=o.strokeOn===false?0:(Number.isFinite(o.sw)?o.sw:(sw||4));
  const effEdge=o.sc||(edge||(o.strokeOn===true?'#000000':null));
  if(lsPx!==0&&!km&&str.length>1){
   const chars=Array.from(str),ws=chars.map(ch=>c.measureText(ch).width),total=ws.reduce((a,b)=>a+b,0)+lsPx*(chars.length-1)
   let cx=x-total/2
   if(hasStroke&&effEdge&&effSw>0){c.lineWidth=effSw;c.strokeStyle=effEdge;let sx=cx;chars.forEach((ch,idx)=>{c.strokeText(ch,sx+ws[idx]/2,y);sx+=ws[idx]+lsPx});c.shadowBlur=0;c.shadowOffsetY=0}
   c.fillStyle=fill;chars.forEach((ch,idx)=>{c.fillText(ch,cx+ws[idx]/2,y);cx+=ws[idx]+lsPx});c.shadowBlur=0;c.shadowOffsetY=0
   return
  }
  if(hasStroke&&effEdge&&effSw>0){c.lineWidth=effSw;c.strokeStyle=effEdge;c.strokeText(str,x,y);c.shadowBlur=0;c.shadowOffsetY=0}
  c.fillStyle=fill;c.fillText(str,x,y);c.shadowBlur=0;c.shadowOffsetY=0
 }
 function words(str){if(!km)return str.trim().split(/\s+/);return typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('km',{granularity:'word'}).segment(str)].map(u=>u.segment):[str]}
 function run(str,sz,phase,fn){let list=words(str),gap=km?'':' ';face(sz);let g=c.measureText(gap).width,w=list.map(x=>c.measureText(x).width),total=w.reduce((a,b)=>a+b,0)+g*(list.length-1),u=-total/2,idx=min(list.length-1,floor(cl(phase)*list.length));list.forEach((z,j)=>{fn(z,u+w[j]/2,w[j],j===idx,phase*list.length-j,j);u+=w[j]+g})}
 function leaf(x,y,z,hot){
  at(x,y,z,()=>{for(let r of [-.8,.5])at(0,0,1,()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-11,-11,0,-24);c.quadraticCurveTo(10,-14,0,0);c.fillStyle=grad(-5,0,5,0,'#1d6028','#70b537','#065b41');c.fill();line(0,0,0,-18,'#cbe461',.85)},r);for(let h=0;h<3;h++){let a=h*TAU/3;dot(cos(a)*4,sin(a)*4,4.8,hot?gold:'#bd0624');dot(cos(a)*4-1.5,sin(a)*4-1.8,1.35,white)}})
 }
 function curve(path){c.beginPath();c.moveTo(...path[0]);path.slice(1).forEach(l=>c.bezierCurveTo(...l));c.closePath()}
 function ring(path,col,w){curve(path);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function snow(warm=false){
  for(let j=0;j<73;j++){let q=frac(rnd(j+300)+t/12*(1+j%2)),x=31+658*rnd(j+32)+sin(TAU*(q+rnd(j)))*10,y=34+1210*q,a=s(q*9)*s((1-q)*9)*(.38+.62*wave(t/2+j*.17));if(x>104&&x<616&&y>506&&y<988)continue
   if(j%6===0)star(x,y,5+6*wave(t/3+j),warm?gold:'#ffce74',a)
   else if(j%5===0)glow(x,y,9+18*rnd(j+85),warm?'#ffb21a':'#ff6c2d',a*.56)
   else at(x,y,1,()=>{if(warm){rect(-2,-4,4,8,1,j%2?gold:'#ff6855')}else{for(let n=0;n<3;n++){line(-5,0,5,0,white,1.15);c.rotate(PI/3)}}},TAU*q,a*.75)}
 }
 function corner(){
  for(let j=0;j<4;j++)at(j%2?702:18,j<2?18:1262,1,()=>{c.scale(j%2?-1:1,j<2?1:-1);let g=grad(0,0,112,0,'#fff4ad','#dca343','#fdeb9e00');line(0,0,112,0,g,2);line(0,0,0,112,grad(0,0,0,112,'#fff4ad','#dca343','#fdeb9e00'),2);at(14,16,1,()=>leaf(0,0,1.1,false),2.4);star(43,5,6+wave(t/2+j*.25)*4)})
 }
 function glass(){
  let ar=v===2,path=ar?arch:heart,metal=grad(45,512,623,1047,'#b8863b','#fff1a3','#d88628','#fff7d7','#f0ac32','#fff5b7')
  c.save();curve(path);c.clip();c.globalAlpha=o.opacity
  c.fillStyle=o.bc?o.bc:(v===1?grad(0,525,0,1068,'#f8e8db','#bfa3a2','#ae9290','#f9dbba'):v===2?grad(0,490,0,1040,'#70cdf9','#183e83','#202c74','#479fb6'):grad(0,485,0,1080,'#ff9d65','#aa0926','#ae1136','#fa7c49'))
  c.fillRect(0,436,720,685)
  c.globalAlpha=.28;let tx=frac(t/6)*1150-270
  c.fillStyle=grad(tx,600,tx+170,660,'#fffdfa00','#fff7df88','#ffffff00');c.fillRect(0,450,720,680)
  c.globalAlpha=.5;ring(path,'#fffbed',31);ring(path,'#f3c66b',24);c.restore()
  ring(path,'#966034',11);ring(path,metal,8);ring(path,'#fffcdd',2)
  let pts=pathPts('H'+v,path,76)
  pts.forEach(([x,y],j)=>{let u=wave(t/3-abs(j/76-.5)*2),m=u**8;glow(x,y,8+17*m,ar?'#80e9ff':'#ffbc3f',.52+.48*u);dot(x,y,2.5+1.9*m,ivory);if(m>.56&&j%3===0)star(x,y,m*15,gold)})
  for(let j=0;j<12;j++){let [x,y]=pts[(j*13+8)%76];star(360+(x-360)*.91,750+(y-750)*.91,13*wave(t/2+j*.333)**4,white,.89,t*.45)}
 }
 function hymn(){
  let ar=v===2,mid=ar?743:776,baseStep=ar?91:58,step=baseStep*lhScale,drop=ar?1.74:2.40
  let linePos=srtLinePos!==null?srtLinePos:(ar?i+s((f-.63)/.37):v===3?i+s((f-.58)/.42):p-.5)
  if(i===0&&srtLinePos===null)linePos=max(0,linePos)
  linePos=min(N-1,linePos)
  let head=mid-baseStep*drop,tail=mid+baseStep*drop
  c.save();c.beginPath();c.rect(65,head,590,tail-head);c.clip()
  let rows=[]
  for(let j=0;j<N;j++){
   let y=mid+(j-linePos)*step
   if(y<head-20||y>tail+20)continue
   let alpha=s((y-head+18)/56)*s((tail-y+22)/57)
   if(alpha<.003)continue
   let active=srtActive&&i===j,sw=ar?463:min(478,500-max(0,y-751)*1.28),sz=fit(L[j],ar?51:km?36:39,sw-22)
   at(360,y,1,()=>{
    run(L[j],sz,active?f:0,(z,x,w,on,u,idx)=>{
     let lit=on&&active,hot=lit?1:0,hl=v===2?'#9afffb':sun
     if(lit){
      let xx=x,ww=w
      rect(xx-ww/2-6,sz*.58,ww+12,3,1.5,o.hc||hl)
      if(v===3)star(xx+ww/2+9,-sz*.32,11,o.hc||hl)
      if(v===1)leaf(xx+ww/2+7,-sz*.52-3*sin(PI*u),.72,false)
      if(v===2)star(xx+ww/2+4,-sz*.45,12,aqua)
     }
     txt(z,x,0,sz,lit?(o.hc||hl):(o.tc||ivory),v===1?'#804b3b':v===2?'#184376':'#9e1330',lit?4:2.6,4)
    })
   },0,alpha)
  }
  c.restore()
 }
 function traceHands(x,y,h){
  const path=[[89,0],[84,4],[80,7],[78,12],[77,17],[77,22],[75,25],[71,28],[70,33],[70,38],[70,43],[70,48],[69,53],[69,58],[69,63],[68,68],[67,73],[67,78],[66,83],[65,88],[63,93],[63,98],[62,103],[62,108],[61,113],[60,118],[60,123],[60,128],[60,133],[61,138],[62,143],[63,148],[63,153],[64,158],[65,163],[66,168],[66,173],[67,178],[67,183],[67,188],[65,193],[62,198],[61,203],[61,208],[63,213],[61,218],[61,223],[61,228],[64,233],[66,237],[66,242],[66,247],[69,252],[72,256],[72,261],[72,266],[74,271],[79,273],[79,278],[79,283],[83,288],[87,291],[87,296],[88,301],[87,306],[82,309],[78,314],[74,319],[70,324],[66,329],[62,334],[58,339],[55,344],[53,349],[52,354],[50,359],[48,364],[44,369],[39,373],[34,378],[29,382],[25,387],[21,392],[17,397],[15,402],[13,407],[12,412],[12,417],[12,422],[13,427],[12,432],[9,437],[6,442],[3,447],[1,452],[0,457],[0,462],[0,467],[2,472],[6,477],[11,481],[16,484],[21,488],[26,491],[31,494],[36,497],[41,499],[46,502],[51,504],[56,506],[61,507],[66,508],[71,509],[76,511],[81,513],[86,515],[91,516],[96,518],[101,519],[106,521],[111,522],[116,523],[121,523],[126,524],[131,524],[136,524],[141,524],[146,524],[151,524],[156,524],[161,524],[166,524],[171,524],[176,524],[181,524],[186,524],[191,524],[196,524],[201,524],[206,523],[211,522],[216,521],[221,519],[226,517],[231,516],[236,516],[241,515],[246,515],[251,514],[256,512],[261,510],[266,508],[271,505],[276,504],[281,503],[286,502],[291,500],[296,498],[301,494],[306,491],[311,486],[315,481],[320,478],[325,475],[330,471],[335,466],[338,461],[340,456],[342,451],[343,446],[343,441],[343,436],[343,431],[343,426],[342,421],[340,416],[338,411],[335,406],[332,401],[329,396],[329,391],[329,386],[329,381],[328,376],[327,371],[325,366],[323,361],[319,356],[314,351],[309,346],[304,342],[299,338],[294,335],[290,331],[288,326],[285,321],[282,316],[278,311],[273,307],[268,304],[263,302],[260,298],[258,293],[255,288],[251,283],[246,279],[241,277],[236,275],[231,275],[229,272],[234,269],[235,264],[235,259],[235,254],[238,249],[241,244],[241,239],[241,234],[241,229],[245,224],[245,219],[245,214],[244,209],[245,204],[245,199],[245,194],[243,189],[240,185],[240,180],[240,175],[236,170],[231,169],[229,165],[225,161],[223,156],[220,151],[218,146],[217,141],[215,136],[213,131],[212,126],[211,121],[208,116],[204,111],[200,106],[197,101],[195,96],[193,91],[192,86],[189,81],[184,79],[181,74],[176,72],[171,72],[166,69],[162,64],[157,59],[153,54],[149,49],[145,44],[142,39],[138,34],[134,29],[130,24],[126,19],[122,14],[117,11],[112,11],[108,8],[104,3],[99,0],[94,0]]
  at(x,y,h/525,()=>{
   c.translate(-172,-262)
   c.beginPath();path.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.strokeStyle='#00e7f4';c.shadowColor='#0bbfff';c.shadowBlur=13;c.lineWidth=8;c.stroke();c.shadowBlur=0;c.strokeStyle='#c1ffff';c.lineWidth=2;c.stroke()
   for(let side of [0,.5]){
    for(let j=0;j<45;j++){
     let a=frac(t/3+side-j/path.length),[X,Y]=path[floor(a*path.length)]
     dot(X,Y,4*(1-j/48),j<12?white:aqua);if(j===0)star(X,Y,17,aqua)
    }
   }
  })
  asset('M02',x,y,h*.79,h)
  at(x,y,h/525,()=>{
   c.translate(-172,-262)
   let pearls=[[173,82],[183,100],[187,120],[185,141],[180,164],[172,186],[161,206],[147,219],[148,237],[148,256],[148,303],[148,356],[147,303],[149,256],[148,236],[148,219],[129,211],[113,195],[101,177]]
   pearls.forEach(([x,y],j)=>{let a=wave(t/3-j/pearls.length)**44;if(a>.05){glow(x,y,19,aqua,.68*a);star(x-2,y-1,13*a,white)}})
   star(149,300,28*wave(t/3-.55)**12,gold)
  })
 }
 function amen(){
  let a=.68+.32*wave(t/3)
  at(360,1171,1,()=>{
   c.save();c.shadowColor='#c27c28';c.shadowBlur=10;txt('AMEN',0,0,38,'#ffedbf','#a86b3a',2);c.restore()
   c.beginPath();c.ellipse(0,-37,31,7,0,0,TAU);c.strokeStyle='#ffeac0';c.lineWidth=3;c.stroke()
   for(let side of [-1,1]){c.save();c.scale(side,1)
    for(let j=0;j<4;j++){c.beginPath();c.moveTo(71,9-j*8);c.bezierCurveTo(92+j*4,8-j*5,106+j*3,-8-j*12,99+j*4,-31-j*11);c.quadraticCurveTo(87,-7-j*12,71,-16-j*5);c.lineWidth=2.7;c.stroke()}
    c.beginPath();c.moveTo(4,48);c.bezierCurveTo(15,23,48,17,63,27);c.bezierCurveTo(69,42,45,41,49,32);c.stroke();c.restore()
   }
   line(0,23,0,63,'#ffe5a4',4);line(-12,36,12,36,'#ffe5a4',4);star(0,34,9,gold)
  },0,a)
 }
 function curved(){
  let start=i-i%4,end=min(start+4,N),n=end-start,age=p-start,off=(4-n)*42
  const gSizes=[];for(let j=start;j<end;j++){const s0=km?L[j]:L[j].toLocaleUpperCase('vi');gSizes.push(fit(s0,km?61:68,496))}
  const minGSz=gSizes.length?min(...gSizes):68
  for(let j=start;j<end;j++){
   let str=km?L[j]:L[j].toLocaleUpperCase('vi'),active=cues?(j===srtActiveCue):(j===i),sz=min(gSizes[j-start],minGSz*1.18),y=704+off+(j-start)*93*lhScale
   let a=cues
    ?s((max(0,t-cues[start].start)+.12-.05*(j-start))/.26)*(1-.85*s((.18-max(0,cues[end-1].end-t))/.18))
    :s((age+.21-.055*(j-start))/.29)*(1-.78*s((p-end+.18)/.18))
   at(360,y+12*(1-a),active?1+.065*sin(PI*cl(f*3)):1,()=>{
    face(sz);let chars=km?[str]:Array.from(str),ws=chars.map(m=>c.measureText(m).width),len=ws.reduce((a,b)=>a+b,0),x=-len/2
    const doStroke=o.strokeOn!==false,effSw=Number.isFinite(o.sw)?o.sw:10,effSc=o.sc||white
    for(let pass=(doStroke&&effSw>0?0:1);pass<2;pass++){x=-len/2;chars.forEach((z,m)=>{let xx=x+ws[m]/2;at(xx,xx*xx/2430,1,()=>{face(sz);if(!pass){c.lineWidth=effSw;c.strokeStyle=effSc;c.shadowColor='#5e4368';c.shadowBlur=3;c.shadowOffsetY=3;c.strokeText(z,0,0)}else{c.fillStyle=active?(o.hc||'#c41027'):(o.tc||'#192f8d');c.fillText(z,0,0)}},Math.atan(xx/1215));x+=ws[m]})}
    if(active){let u=f*len-len/2;star(u,u*u/2430-sz*.4,10+6*wave(f*3),gold,sin(f*PI))}
   },0,a)
  }
 }
 function shine(){
  let start=i-i%2,end=min(N,start+2)
  const gSizes=[];for(let j=start;j<end;j++)gSizes.push(fit(L[j],v===3?64:68,490))
  const minGSz=gSizes.length?min(...gSizes):68
  for(let j=start;j<end;j++){
   let y=766+123*lhScale*(j-start),active=cues?(j===srtActiveCue):(j===i),str=L[j],sz=min(gSizes[j-start],minGSz*1.18)
   let u=cues?(max(0,t-cues[start].start)/.5-.1*(j-start)):(p-start-.1*(j-start))
   at(360,y+22*(1-ease(u*3)),.84+.16*bump(u*2.7),()=>{
    face(sz);let w=c.measureText(str).width,r=(active?f:1)*1.04-.02,x=w*(r-.5)
    let edge=grad(x-90,0,x+90,0,v===3?'#c0f5ff':'#f9b421','#fff7bc',white,'#ffe584',v===3?'#a7ebff':'#fdb744')
    const mainFill=active?(o.hc||(v===3?'#2357c6':'#be1043')):(o.tc||(v===3?'#603287':'#8e0f29'))
    drawBoxBehind(str,0,0,sz,24,14)
    if(o.strokeOn===false||o.sc||Number.isFinite(o.sw)){
     txt(str,0,0,sz,mainFill,o.sc||white,Number.isFinite(o.sw)?o.sw:5,5)
    }else{
     txt(str,0,0,sz,o.tc||ivory,edge,17,5);txt(str,0,0,sz,mainFill,white,5)
    }
    if(active){star(x,-sz*.45,16,gold,sin(PI*f));star(x-20,sz*.4,8,aqua,sin(PI*f))}
   },0,s((u+.14)*5))
  }
 }
 function jump(){
  let str=L[i],{lines,sz}=wrapBalanced(str,v===2?98:62,560,3),lineStep=sz*1.24*lhScale,y=v===2?776:944
  const drawLines=(ox,oy,fill,edge,sw,sh=0)=>{const y0=oy-(lines.length-1)*lineStep/2;lines.forEach((ln,li)=>txt(ln,ox,y0+li*lineStep,sz,fill,edge,sw,sh))}
  if(v===1){at(360,y+18*(1-ease(f*7)),.921+.079*bump(f*4),()=>{drawBoxLines(lines,0,0,sz,lineStep,22,12);drawLines(0,0,o.hc||o.tc||'#ffec4d','#933116',7,5)})}
  if(v===2){at(360,y+39*(1-ease(f*4))-13*sin(PI*cl(2*f)),.49+.51*bump(f*2.65),()=>{
   const f2=o.hc||o.tc||(i%2?ivory:sun)
   drawBoxLines(lines,0,0,sz,lineStep,24,14)
   if(o.strokeOn===false||o.sc||Number.isFinite(o.sw)){drawLines(0,0,f2,'#c2193d',10)}
   else{drawLines(0,3,'#e7442d','#9b1733',17);drawLines(0,0,f2,'#c2193d',10)}
   face(sz);let w=max(1,...lines.map(ln=>measureLs(ln)));for(let j of [-1,1])star(j*(w/2+23),-8,16*sin(PI*f),gold)
  },-.045*(1-s(f*4)))}
  if(v===3){
   if(o.boxOn)at(360,y,1,()=>drawBoxLines(lines,0,0,sz,lineStep,24,14))
   const flat=words(str),gap=km?'':' ',idx=min(max(0,flat.length-1),floor(cl(f)*max(1,flat.length)))
   let gi=0;const y0=y-(lines.length-1)*lineStep/2
   lines.forEach((ln,li)=>{
    const lwList=words(ln);face(sz);const g=c.measureText(gap).width,ws=lwList.map(x=>c.measureText(x).width),tot=ws.reduce((a,b)=>a+b,0)+g*(lwList.length-1);let u=-tot/2
    lwList.forEach((z,lj)=>{const on=gi===idx,uu=f*flat.length-gi,leap=sin(PI*cl(uu)),ly=y0+li*lineStep;at(360+u+ws[lj]/2,ly-30*leap,1+.08*leap,()=>txt(z,0,0,sz,on?(o.hc||sun):(o.tc||ivory),'#46318f',7,4));if(on)rect(360+u,ly+sz*.66,ws[lj],5,3,o.hc||gold);u+=ws[lj]+g;gi++})
   })
  }
 }
 function fitOrWrap(str,baseSz,maxW,maxLines=2){
  const s1=fit(str,baseSz,maxW)
  if(s1>=38*o.size)return{lines:[String(str||'').trim()],sz:s1}
  return wrapBalanced(str,min(baseSz,58),maxW,maxLines)
 }
 function scan(){
  let st=i-i%2,end=min(st+2,N),u=(p-st)*2/max(1,end-st),col=v===1?'#ffa628':v===2?'#47efff':'#ff9364',dark=v===1?'#a31a38':v===2?'#5334ba':'#b90e36'
  const m0=fitOrWrap(L[st],v===1?80:66,580,2)
  const m1=(st+1<end)?fitOrWrap(L[st+1],52,580,2):null
  if(m1){m0.sz=min(m0.sz,m1.sz*(v===1?1.48:1.28))}
  const step0=m0.sz*1.24*lhScale,h0=(m0.lines.length-1)*step0+m0.sz
  const step1=m1?m1.sz*1.24*lhScale:0,h1=m1?((m1.lines.length-1)*step1+m1.sz):0
  face(m0.sz);let maxW=max(1,...m0.lines.map(ln=>measureLs(ln)))
  if(m1){face(m1.sz);maxW=max(maxW,...m1.lines.map(ln=>measureLs(ln)))}
  const w=max(620,maxW+80)
  for(let j=st;j<end;j++){
   let sub=j>st,str=L[j],{lines,sz}=sub?m1:m0,lineStep=sub?step1:step0,y=500+(sub?max(98,h0/2+h1/2+28)*lhScale:0)
   let clipH=max(196,(lines.length-1)*lineStep+sz*1.85)
   let q=cues?(j===srtActiveCue?f:(j<i?1.2:-1)):(u-(sub?.47:0));if(q<0)continue
   let progress=cl((q+.16)/.99)
   if(cues){
    const cueDur=max(0.25,cues[j].end-cues[j].start),elapsed=max(0,t-cues[j].start)
    const revealDur=min(0.45,max(0.15,cueDur*0.4))
    progress=(j<i)?1:cl(elapsed/revealDur)
   }
   let r=v===3&&sub?-1:1
   let grpAlpha=cues?(1-.85*s((.18-max(0,cues[end-1].end-t))/.18)):(1-.62*s((u-1.86)/.14))
   at(360,y,1,()=>{
    let x=-w/2+w*progress,cx=progress*w*.5
    c.save();c.beginPath()
    if(v===2)c.rect(-cx,-clipH/2,cx*2,clipH);else c.rect(r>0?-w/2:-x,-clipH/2,progress*w,clipH)
    c.clip()
    if(sub&&v===1){face(sz);let w2=max(1,...lines.map(ln=>measureLs(ln))),bh2=(lines.length-1)*lineStep+sz*1.52;rect(-w2/2-19,-bh2/2,w2+38,bh2,9,'#fffae9');rect(-w2/2-19,-bh2/2,9,bh2,3,dark)}
    else{drawBoxLines(lines,0,0,sz,lineStep,24,14)}
    const y0=-(lines.length-1)*lineStep/2
    lines.forEach((ln,li)=>txt(ln,0,y0+li*lineStep,sz,sub?(o.hc||o.tc||(v===1?dark:ivory)):(o.tc||(v===1?'#fff184':ivory)),sub&&v===1?null:dark,sub?5:10,3));c.restore()
    if((cues&&progress<1)||(!cues&&(q<1||!sub&&q>1.02))){
     let rep=q>1.02,phase=rep?cl((q-1.02)/.87):progress
     function laser(b,side){
      let z=sin(PI*phase)**.6;if(z<=.02)return
      c.save();c.globalAlpha*=z;c.shadowColor=col;c.shadowBlur=15
      let ht=max(sub?59:86,clipH*.45)
      line(b,-ht,b,ht,col,7);line(b,-ht,b,ht,white,2.6);c.shadowBlur=0;star(b,ht*cos(q*9)*.83,21,col)
      for(let h=1;h<71;h++){
       let age=frac(t*2.6+rnd(h)),xx=b-side*age**1.65*(15+rnd(h+50)*74),yy=(rnd(h+123)-.5)*ht*1.83-14*age
       let rad=(1-age)*(1.2+2*rnd(h+602));dot(xx,yy,rad,h%2?ivory:col)
       if(!(h%14))star(xx,yy,rad*2.5,col)
      }c.restore()
     }
     if(v===2){for(let m of [-1,1])laser(m*(rep?1-phase:phase)*w/2,m*(rep?-1:1))}else laser((phase-.5)*w*r*(rep?-1:1),r*(rep?-1:1))
    }
   },0,grpAlpha)
  }
 }
 function halo(){
  let u=TAU*t/3
  for(let j=0;j<2;j++){
   let a=u*(v===1?1:-1)+j*PI,col=j?v===1?'#bb7eff':'#70e5ff':'#ffde58',r=213
   c.save();c.shadowColor=col;c.shadowBlur=14
   for(let m=0;m<65;m++){let z=m/65,b=a-z*2.85,x=360+r*cos(b),y=331+r*sin(b)
    dot(x,y,6*(1-z**2),col);dot(x,y,2.4*(1-z**2),ivory)
    let q=r+8+rnd(m)*12+sin(t*TAU+m)*4
    dot(360+q*cos(b),331+q*sin(b),rnd(m+31)*2.3*(1-z),ivory)
   }
   c.restore();star(360+r*cos(a),331+r*sin(a),16,col)
  }
 }
 function stringFrame(){
  rect(27,28,666,1224,26,null,'#ffce779c',1.8)
  for(let j=0;j<2;j++){
   let x=j?693:27
   for(let m=0;m<64;m++){
    let q=frac(m/64),a=wave(q-t/6+j/2)**44
    dot(x,60+1160*q,2+4*a,'#ffd668');if(a>.54)glow(x,60+1160*q,14*a,gold)
   }
   let u=frac(t/3+.5*j)
   star(49+622*u,28+j*1224,13,gold)
  }
 }
 function lamb(){
  if(v===1||v===2){
   asset('M06',360,331,397,397)
   asset(v===1?'L01':'L02',175,1031,248,268)
   asset('L05',555,1024,211,294)
   for(let j=0;j<9;j++){let a=frac(t/3-j*.023);star(165+405*a,1105-146*sin(PI*a)+sin(j)*9,11*(1-j/10),gold,sin(a*PI))}
  }else{
   asset('A05',360,196,540,268);asset(v===3?'L03':'L04',360,907,v===3?386:506,456)
   if(v===4)at(360,390,1,()=>{let val=String(o.year),w=91
    for(let j=0;j<val.length;j++){
     let a=frac(t/6),flip=s((a-.21-j*.044)*4.6)-s((a-.86)*9),last=j===val.length-1,x=(j-1.5)*w
     at(x,0,1,()=>{rect(-40,-56,80,112,13,'#b7062c','#ffdc73',3)
      c.save();c.scale(1,last?max(.02,abs(cos(PI*flip))):1);face(68,'BeBlack');c.fillStyle='#ffe99d';c.fillText((last&&flip<.5?String(o.year-1):val)[j],0,0);c.restore();line(-39,0,39,0,'#8d122344',2)
     })}star(184,-56,20*wave(t/2),gold)
   })
  }
 }
 function readTwo(){
  let start=i-i%2,y=v<3?710:528
  if(v===2){
   let str=L[i],sz=fit(str,68,525),u=f
   at(360,737+22*(1-ease(u*5)),1,()=>{
    face(sz);let w=c.measureText(str).width+68
    rect(-w/2,-55,w,110,52,'#183479cc','#79edff',3)
    run(str,sz,u,(z,x,b,on,phase)=>{
     let a=sin(PI*cl(phase))
     txt(z,x,-12*a,sz,on?(o.hc||sun):(o.tc||ivory),'#283c92',4)
     if(on)star(x,sz*.61,12+6*a,gold)
    })
   });return
  }
  if(v===4){
   let end=min(start+2,N)
   const gSizes=[];for(let j=start;j<end;j++)gSizes.push(fit(L[j],55,485))
   const minGSz=gSizes.length?min(...gSizes):55
   for(let j=start;j<end;j++){
    let active=cues?(j===srtActiveCue):(j===i),str=L[j],sz=min(gSizes[j-start],minGSz*1.18),r=j===start?-1:1
    let u=cues?max(0,t-cues[start].start):(p-start)
    at(360+28*r*(1-ease(u*4)),532+87*lhScale*(j-start),1,()=>{
     face(sz);let w=c.measureText(str).width+75
     rect(-w/2,-39,w,78,7,grad(-w/2,0,w/2,0,'#8c0721','#d41e26','#a40a1b'),'#ffd874',3)
     rect(12-w/2,-33,w-24,66,3,null,'#ffdc7b',1)
     txt(str,0,0,sz,active?(o.hc||'#fff188'):(o.tc||ivory),'#991024',2)
     for(let m of [-1,1])star(m*(w/2-13),0,10*(active?1:0.5),gold)
     if(active)star((w-28)*(f-.5),34,12,gold)
    })
   }return
  }
  const end2=min(N,start+2)
  const gSizes2=[];for(let j=start;j<end2;j++)gSizes2.push(fit(L[j],57,540))
  const minGSz2=gSizes2.length?min(...gSizes2):57
  for(let j=start;j<end2;j++){
   let str=L[j],sz=min(gSizes2[j-start],minGSz2*1.18),curr=cues?(j===srtActiveCue):(j===i)
   let u=cues?max(0,t-cues[start].start):(p-start)
   at(360,y+88*lhScale*(j-start)+(v>2?25:6)*(1-ease(u*4)),1,()=>{
    if(v===3||v===4){face(sz);let w=c.measureText(str).width+37;rect(-w/2,-39,w,78,14,curr?'#bb0e2e':'#fff6de','#ffc45c',3)}
    run(str,sz,curr?f:(j<i?1:0),(z,x,w,on,u)=>{
     let hit=curr&&on
     if(hit&&v<=2)at(x,0,1,()=>{rect(-w/2-7,-sz*.66,w+14,sz*1.37,8,'#c40b2b')})
     txt(z,x,0,sz,hit?(o.hc||sun):(o.tc||(v>2&&!curr?wine:ivory)),v<=2?'#591746':null,v<=2?4:0,v<=2?4:0)
    })
   },0,.36+.64*ease(u*4))
  }
 }
 function bead(x,y,r,col,a,j){
  if(a>.1)glow(x,y,r*(1.45+1.3*a),col,.82*a)
  let g=c.createRadialGradient(x-r*.32,y-r*.44,r*.04,x,y,r)
  for(let [o,v]of [[0,white],[.19,'#fffef2'],[.38,col],[.67,col],[.89,violet(col)],[1,ivory]])g.addColorStop(o,v)
  dot(x,y,r,g);dot(x-r*.32,y-r*.41,r*.18,ivory)
  c.beginPath();c.arc(x,y,r*.77,.19,1.32);c.strokeStyle='#ffffffa5';c.lineWidth=1.6;c.stroke()
  if(a>.73)star(x-r*.2,y-r*.42,r*1.52,col,(a-.73)/.27)
 }
 function violet(col){return col===gold?'#ad4910':col==='#ff86a1'?'#b42259':col===ivory?'#c28762':col===aqua?'#008bce':'#5831b7'}
 function rosary(){
  let path=v===1?[[360,973],[234,887,103,678,103,356],[103,126,222,27,302,85],[410,163,344,222,509,259],[748,310,613,733,360,973]]:v===2?[[360,947],[142,742,-13,518,104,263],[167,119,298,150,360,270],[462,115,628,163,643,359],[673,655,479,839,360,947]]:[[360,927],[76,896,65,407,126,236],[170,94,273,66,360,66],[508,66,619,149,629,357],[652,644,580,862,360,927]]
  let P=pathPts('R'+v,path,55),a=t/6,hue=wave(t/3)
  function col(j){let blend=wave(t/3-j/55);return v===1?('#'+[171-57*blend,150+105*blend,255-9*blend].map(z=>Math.round(z).toString(16).padStart(2,'0')).join('')):v===2?(j%11===0?ivory:'#ff86a1'):j%11===0?ivory:gold}
  ring(path,'#fef4b6',2.6)
  P.forEach(([x,y],j)=>{let hot=wave(j/55-a)**55,big=j%11===0,co=col(j)
   if(big){for(let h=0;h<5;h++){let q=TAU*h/5+a*TAU;bead(x+cos(q)*14,y+sin(q)*14,9,co,hot,j)}}
   bead(x,y,big?14:12.8,co,hot,j)
  })
  let off=path[0][1]
  at(360,off,1,()=>{
   for(let j=1;j<=5;j++)bead(0,24*j,10,col(j),wave(j/10-t/2)**9,j)
   let y=164
   for(let m=0;m<2;m++){c.save();c.shadowColor=col(1);c.shadowBlur=15
    let ink=m?'#fffaf1':col(1);line(-46,y,46,y,ink,m?10:25);line(0,y-42,0,y+87,ink,m?10:25);c.restore()}
   for(let [x,d] of [[-46,0],[46,0],[0,-42],[0,87],[0,0]])bead(x,y+d,12,col(1),wave(a*2+d)**6,0)
   star(0,y,16*hue,gold)
  },.09*sin(TAU*t/3))
 }
 function candy(){
  let start=i-i%2,end=min(N,start+2)
  const gSizes=[];for(let j=start;j<end;j++)gSizes.push(fit(L[j],52,470))
  const minGSz=gSizes.length?min(...gSizes):52
  for(let j=start;j<end;j++){
   let str=L[j],active=cues?(j===srtActiveCue):(i===j),ls=words(str)
   let revF=f
   if(cues&&v===1&&active){
    const cueDur=max(0.25,cues[j].end-cues[j].start),elapsed=max(0,t-cues[j].start)
    revF=cl(elapsed/min(0.45,max(0.15,cueDur*0.45)))
   }
   let step=min(ls.length-1,floor(revF*ls.length)),shown=j<i||v!==1?str:ls.slice(0,step+1).join(km?'':' '),sz=min(gSizes[j-start],minGSz*1.18)
   if(j>i&&v===1)continue
   face(sz);let w=c.measureText(shown).width+51,yy=862+(j-start)*95*lhScale
   at(360,yy,1,()=>{
    let bg=v===1?'#990724':v===2?'#a32250':'#8b350b'
    rect(-w/2,-41,w,82,15,bg,'#fff0ce',5)
    c.save();c.lineDashOffset=-t*15;c.setLineDash([8,7]);rect(-w/2,-41,w,82,15,null,v===1?'#f93838':gold,5);c.restore()
    rect(-w/2+6,-34,w-12,68,10,null,'#ffd99999',1)
    txt(shown,0,0,sz,(v===1||!active)?(o.tc||ivory):(o.hc||'#fff491'),null,0)
    leaf(-w/2,-29,.95,v>1)
    if(active&&v===1)at(w/2+3,3,1,()=>{
     for(let h=0;h<2;h++){c.save();if(h)c.setLineDash([6,6]);c.beginPath();c.moveTo(0,20);c.lineTo(0,-42);c.bezierCurveTo(0,-65,32,-66,32,-44);c.lineWidth=h?8:11;c.strokeStyle=h?'#e50d26':white;c.stroke();c.restore()}
    },.36+.11*cos(TAU*f*ls.length))
    if(v>1)star(w/2,-33,13,gold)
   },0,active||v===1?1:.84)
  }
 }
 const offX=(Number(o.dx)||0)*7.2,offY=(Number(o.dy)||0)*12.8
 const shiftGlass=layer==='glass'&&(offX!==0||offY!==0)
 if(shiftGlass){c.save();c.translate(offX,offY)}
 if(show('frame')){
  if(cat==='H'){glass();if(layer!=='glass')corner()}
  if(cat==='R')rosary()
  if(cat==='L'){stringFrame();if(v<3)halo()}
 }
 if(shiftGlass)c.restore()
 if(show('fx')&&['H','R','L'].includes(cat))snow((cat==='L'&&v>=3)||(cat==='H'&&v===3))
 if(show('art')){
  if(cat==='H'){
   asset(v===1?'A01':v===2?'A04':'L04',360,v===2?256:274,v===1?393:470,v===2?319:377)
   asset(v===3?'A05':'A02',360,v===2?459:510,v===3?456:553,v===3?210:183)
   if(v!==3)asset('A03',360,v===2?974:990,122,135)
   for(let j=-1;j<=1;j++)star(360+j*139,(v===2?468:520)+j*5,12*wave(t/2+j*.27),gold)
   amen()
  }
  if(cat==='L')lamb()
  if(cat==='R'){
   if(v===1){asset('M01',355,510,340,730);asset('M03',560,147,188,201);asset('A02',360,835,348,118)}
   if(v===2)asset('M04',360,540,353,535)
   if(v===3){asset('A04',360,284,326,215);traceHands(360,591,399)}
  }
  if(cat==='O'){
   if(v===1){traceHands(360,352,525)
   }else if(v===2)asset('A04',360,402,483,435);else asset('M04',360,367,372,563)
  }
 }
 if(show('text')&&(cat==='H'||srtActive)){
  if(offX!==0||offY!==0){c.save();c.translate(offX,offY)}
  if(cat==='H')hymn()
  if(cat==='O'){if(v===1)curved();else shine()}
  if(cat==='J')jump()
  if(cat==='S')scan()
  if(cat==='R')candy()
  if(cat==='L')readTwo()
  if(offX!==0||offY!==0)c.restore()
 }
 c.restore()
}
return {config,draw,duration,types,fonts}
})();if(typeof window!=='undefined')window.Noel=Noel;if(typeof module!=='undefined')module.exports=Noel

