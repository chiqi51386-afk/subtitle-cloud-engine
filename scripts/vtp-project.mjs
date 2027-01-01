import { autoHealSrtCues } from './vn-style-merge.js';
export function parseSrtToRawCues(srtText) {
  const clean = String(srtText || '').replace(/^\uFEFF/, '').trim();
  if (!clean) return [];
  const toSec = (ts) => {
    const [h, m, s] = ts.replace(',', '.').split(':');
    return Number(h) * 3600 + Number(m) * 60 + parseFloat(s);
  };
  const cues = [];
  for (const block of clean.split(/\r?\n\r?\n+/)) {
    const rawLines = block.split(/\r?\n/).map((l) => l.replace(/\r$/, ''));
    while (rawLines.length && rawLines[0] === '') rawLines.shift();
    if (rawLines.length < 2) continue;
    const ti = rawLines[1]?.includes('-->') ? 1 : (rawLines[0]?.includes('-->') ? 0 : -1);
    if (ti < 0) continue;
    const m = rawLines[ti].trim().match(/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)/);
    if (!m) continue;
    // Preserve raw leading/trailing spaces & pure-space cues so SRT Auto-Doctor can reconstruct word boundaries
    const textRaw = rawLines.slice(ti + 1).join('\n');
    if (textRaw.length > 0) {
      cues.push({ start: toSec(m[1]), end: toSec(m[2]), text: textRaw, _timeUnit: 'sec' });
    }
  }
  return cues;
}


export function projectCues(item, input, locale) {
  if (!Array.isArray(input)) return null;
  const cues = input.filter(c=>Number.isFinite(c.start) && Number.isFinite(c.end) && c.end > c.start && c.text != null)
    .map(c=>({...c, text:String(c.text).normalize('NFC'), _timeUnit:'sec'})).sort((a,b)=>a.start-b.start);
  if (item.style?.engine === 'maria19' || cues.some(c=>c.words?.length || c.chars?.length)) return cues;
  return autoHealSrtCues(cues, {kind:item.kind === 'overlay' ? 'overlay' : 'subtitle'});
}

// Both UI surfaces own a local, non-uploading SRT project. The clock is independent of wall time during seek.
export function projectLanguage(cues, fallback='vi') {
  return cues?.some(c=>/[\u1780-\u17ff\u19e0-\u19ff]/.test(c.text)) ? 'km' : fallback;
}

export function projectControls(container, onChange) {
  const box = document.createElement('div');
  box.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:12px system-ui;padding:4px 0';
  box.innerHTML='<button type="button">本地 SRT</button><input hidden type="file" accept=".srt,text/plain"><button type="button" hidden>暂停</button><input aria-label="字幕时间" type="range" min="0" step="0.001" value="0" hidden><output>演示</output><button type="button" hidden>清除</button>';
  const [open,file,toggle,slider,label,clear] = box.children;
  const lengthInput=document.createElement('input');
  Object.assign(lengthInput,{type:'number',min:'0.001',step:'0.001',hidden:true,title:'原视频时长（秒），须与导出相同'});
  lengthInput.setAttribute('aria-label',lengthInput.title);
  lengthInput.style.width='84px';
  box.insertBefore(lengthInput,clear);
  lengthInput.onchange=()=>{
    const n=lengthInput.valueAsNumber;
    if (n>0 && Number.isFinite(n)) set(cues,n,Math.min(n,time()));
    else lengthInput.value=duration;
  };
  let cues=null, language, duration=0, epoch=0, paused=false, frozen=0;
  container.append(box);
  function time(now=performance.now()) {
    if (!cues) return null;
    const t = paused ? frozen : Math.max(0,now-epoch)/1000 % duration;
    slider.value = t;
    label.textContent=t.toFixed(3)+' s';
    return t;
  }
  function set(next, length, t) {
    language=projectLanguage(next,null);
    cues=next; duration=length||Math.max(1,(cues?.at(-1)?.end||0)+.5);
    frozen=t??0; paused=t!=null; epoch=performance.now();
    lengthInput.value=duration;
    lengthInput.hidden=toggle.hidden=slider.hidden=clear.hidden=!cues;
    toggle.textContent=paused?'播放':'暂停';slider.max=duration;
    if(cues) time();else label.textContent='演示';
    onChange();
  }
  open.onclick=()=>file.click();
  file.onchange=async()=>{
    const data=await file.files[0]?.text();file.value='';
    if (data==null) return;
    const rows=parseSrtToRawCues(data);
    set(rows); if (!rows.length) label.textContent='无有效字幕';
  };
  slider.oninput=()=>{frozen=+slider.value;paused=true;toggle.textContent='播放';onChange()};
  toggle.onclick=()=>{frozen=time();epoch=performance.now()-1000*frozen;paused=!paused;toggle.textContent=paused?'播放':'暂停';onChange()};
  clear.onclick=()=>set(null);
  return {set,time,get language(){return language},get cues(){return cues},get duration(){return duration}};
}
