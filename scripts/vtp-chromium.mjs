// Local, single-use browser job. Only fixed runtime modules and declared media are served.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const modules=['vtp-extensions.mjs','vtp-host-browser.mjs','vtp-project.mjs','vtp-runtime.mjs','vtp-capture.mjs',
  'vn-style-merge.js','vn-subtitle-renderer.js','vn-overlay-renderer.js','vk-kernel-bridge.js'];
import {MODULAR_VK_KERNEL_FILES} from './vtp-kernels.mjs';
const scripts=[...MODULAR_VK_KERNEL_FILES.map(f=>'vk-kernel/'+f),
  'advent/player.js','vendor/maria19/Noel.js','vendor/maria19/media.js'];
const html='<!doctype html><html lang="zh-CN"><meta charset=utf-8>'+scripts.map(p=>'<script src="/'+p+'"></script>').join('')+
  '<script type="module" src="/vtp-capture.mjs"></script>';
export function browserBinary() {
  if (process.env.VTP_CHROME) return process.env.VTP_CHROME;
  const candidates=['/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  for(const key of ['ProgramFiles','ProgramFiles(x86)','LOCALAPPDATA']){
    if(process.env[key])candidates.push(path.join(process.env[key],'Google/Chrome/Application/chrome.exe'));
  }
  return candidates.find(f=>fs.existsSync(f));
}
export async function renderChromium(job, onFrame) {
  try { return await runBrowser(job,onFrame) }
  catch (err) {
    // Only retry a failed browser startup. Never duplicate a frame sent to FFmpeg.
    if (err.code!=='VTP_BOOT_TIMEOUT') throw err;
    console.warn('[VTP] Chromium did not request its project. Retrying once with a fresh profile.');
    return runBrowser(job,onFrame);
  }
}
async function runBrowser(job, onFrame) {
  const binary=browserBinary();
  if(!binary) throw Error('Chromium unavailable. Set VTP_CHROME to the fixed browser executable, or explicitly select VTP_RENDERER=skia for legacy export.');
  const {width,height,animations={},fontFiles=[],cacheRoot='',count}=job;
  const stride=width*4, bytes=stride*height;
  const key=randomBytes(24).toString('hex');
  const files=new Map([...scripts,...modules].map(f=>['/'+f,path.join(root,f)]));
  const fontsMap={},aliases={},parts={},stills=[];
  for(const {family,localPath} of fontFiles.slice().sort((a,b)=>a.localPath.localeCompare(b.localPath))){
    const name=path.basename(localPath);
    const rel='fonts/'+name;
    files.set('/r2/'+rel,localPath);
    (fontsMap[family]??={all_ttfs:[]}).all_ttfs.push(rel);
  }
  for(const [alias,name] of Object.entries(job.aliases||{})){
    const fp=path.join(cacheRoot,'maria19/fonts',path.basename(name));
    if(fs.existsSync(fp)){const url='/alias/'+encodeURIComponent(alias);files.set(decodeURIComponent(url),fp);aliases[alias]=url}
  }
  for(const [k,a] of Object.entries(animations))parts[k]={n:a.frames.length,w:a.w,h:a.h};
  for(const k of job.stills||[]){
    if(!/^[\w-]+$/.test(k)||parts[k])continue;
    const fp=path.join(cacheRoot,'maria19/art',k+'.png');
    if(fs.existsSync(fp)){files.set('/stills/'+k,fp);stills.push(k)}
  }
  const payload=JSON.stringify({...job,cacheRoot:undefined,animations:undefined,fontFiles:undefined,parts,stills,aliases,fontsMap});
  let started=false,index=0,child,timer,origin,success,fail;
  const complete=new Promise((res,rej)=>{success=res;fail=rej});
  function watchdog(){
    clearTimeout(timer);
    timer=setTimeout(()=>fail(started ? Error('Chromium frame timeout at '+index)
      : Object.assign(Error('Chromium project startup timed out'),{code:'VTP_BOOT_TIMEOUT'})),started?60000:15000);
  }
  const server=http.createServer(async (req,res)=>{
    const reply=(code,body='',type='text/plain')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body)};
    try{
      if(req.headers.host!==origin.slice(7))return reply(403);
      const url=decodeURIComponent(req.url.split('?')[0]);
      if(url==='/'+key){
        res.setHeader('Set-Cookie','vtp='+key+'; Path=/; HttpOnly; SameSite=Strict');
        res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'");
        return reply(200,html,'text/html');
      }
      if(req.headers.cookie!=='vtp='+key || (req.method==='POST'&&req.headers.origin!==origin))return reply(403);
      if(url==='/project'){started=true;watchdog();return reply(200,payload,'application/json')}
      if(url==='/api/v1/fonts')return reply(200,JSON.stringify({ok:true,fonts:fontsMap}),'application/json');
      if(url.endsWith(".mjs") && !files.has(url)) throw Error("Missing browser module "+url);
      if(files.has(url))return reply(200,fs.readFileSync(files.get(url)),/\.m?js$/.test(url)?'application/javascript':'application/octet-stream');
      if(/^\/(?:advent(?:\/b)?|r2\/fonts(?:-km)?)\/[\w .()+-]+\.(?:ttf|otf|png|webp|jpg|woff2)$/i.test(url)){
        const f=path.basename(url);
        const fp=[path.join(root,url.slice(1)),path.join(cacheRoot,'advent-1',url.slice(8)),path.join(cacheRoot,'advent-1',f),path.join(cacheRoot,'fonts',f),files.get('/r2/fonts/'+f)].find(p=>p&&fs.existsSync(p));
        if(fp)return reply(200,fs.readFileSync(fp),'application/octet-stream');
      }
      const part=url.match(/^\/part\/([\w-]+)\/(\d+)$/);
      if(part && animations[part[1]]?.frames?.[+part[2]])return reply(200,animations[part[1]].frames[+part[2]],'application/octet-stream');
      if(req.method!=='POST')return reply(404);
      if(url==='/failure'){let msg='';for await(const b of req)msg+=b;throw Error(msg)}
      if(url==='/done'&&index===count){reply(200);success();return}
      const m=url.match(/^\/frame\/(\d+)\/(\d+)$/);
      const len=Number(req.headers['content-length']);
      if(!m||+m[1]!==index||len%stride||!Number.isSafeInteger(len)||len<0||+m[2]*stride+len>bytes)throw Error('Invalid frame '+index);
      const data=Buffer.alloc(bytes);let pos=+m[2]*stride;
      for await(const b of req){b.copy(data,pos);pos+=b.length}
      if(pos!==+m[2]*stride+len)throw Error('Incomplete frame');
      await onFrame(data,index,len>0);
      index++;watchdog();reply(200);
    }catch(e){reply(500);fail(e)}
  });
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'vtp-render-'));
  try{
    await new Promise((res,rej)=>{server.once('error',rej);server.listen(0,'127.0.0.1',res)});
    origin='http://127.0.0.1:'+server.address().port;
    child=spawn(binary,['--headless=new','--window-size=1280,720','--no-first-run','--disable-background-networking','--disable-extensions',
      '--no-default-browser-check','--force-color-profile=srgb','--force-device-scale-factor=1','--user-data-dir='+profile,origin+'/'+key],
      {stdio:'ignore',windowsHide:true});
    child.on('error',fail);
    child.once('exit',code=>fail(Error('Chromium exited before completion ('+code+')')));
    watchdog();await complete;
  }finally{
    clearTimeout(timer);server.close();server.closeAllConnections();
    if(child?.pid && child.exitCode==null) {
      await new Promise(done=>{child.once('close',done);child.kill();setTimeout(done,2000).unref()});
    }
    await fs.promises.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100}).catch(()=>{});
  }
}
