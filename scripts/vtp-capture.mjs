import { BrowserRenderHost } from './vtp-host-browser.mjs';
import { frameTimeSec } from './vtp-runtime.mjs';

async function post(path,body) {
  const r = await fetch(path, {method:'POST',body});
  if (!r.ok) throw Error('Capture rejected: '+r.status);
}

async function main() {
  const job = await (await fetch('/project')).json();
  const { item,width,height,locale,fontsMap,overrides,cues,duration,parts } = job;
  const canvas = document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  document.body.append(canvas);
  const ctx=canvas.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});
  const host=new BrowserRenderHost({locale,fontsMap});
  const plan=host.preparePlan({item,overrides,cues,duration});
  const media={};
  host.fontAliases=job.aliases;
  await host.ready(item,overrides);
  await Promise.all(job.stills.map(async k=>{
    const img=new Image();img.src='/stills/'+encodeURIComponent(k);
    await img.decode();media[k]=[img];
  }));
  await document.fonts.ready;
  let pending;
  const stride=width*4;
  for(let i=0;i<job.count;i++){
    const t=job.times?.[i] ?? (frameTimeSec(i,job.num,job.den)+job.offset);
    await Promise.all(Object.entries(parts).map(async ([k,p])=>{
      const f=Math.floor(Math.max(0,t)*job.num/job.den+1e-6)%p.n;
      if (f===p.last) return;
      const c=p.canvas ||= Object.assign(document.createElement('canvas'),{width:p.w,height:p.h});
      const raw=await (await fetch('/part/'+encodeURIComponent(k)+'/'+f)).arrayBuffer();
      c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),p.w,p.h),0,0);
      media[k]=[c];p.last=f;
    }));
    const ok=host.renderFrame({canvas,item,overrides,plan,timeSec:t,media});
    if (!ok) throw Error('No renderer for '+item.id);
    // Read the complete surface. Strip only proven transparent rows, never a guessed ROI.
    const bytes=ctx.getImageData(0,0,width,height).data;
    const pixels=new Uint32Array(bytes.buffer);
    let start=0,end=pixels.length;
    while(start<end && !pixels[start]) start++;
    while(end>start && !pixels[end-1]) end--;
    const top=Math.floor(start/width), bottom=Math.ceil(end/width);
    if(pending) await pending;
    pending=post('/frame/'+i+'/'+top,bytes.subarray(top*stride,bottom*stride));
  }
  await pending;
  await post('/done','');
}
main().catch(e=>post('/failure',String(e.stack||e)));
