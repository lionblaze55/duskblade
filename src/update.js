// SPDX-License-Identifier: GPL-3.0-only
'use strict';
// Looks for a newer release on GitHub. Only copies you download need this (the app and the saved HTML file);
// the website always serves the newest version. The game never installs anything by itself: it opens the
// download in the phone's browser, and Android asks before installing.
(function(G){
const U=G.UPD={version:'__VERSION__',repo:'__REPO__',api:'https://api.github.com/repos/__REPO__/releases/latest',
  local:location.protocol==='file:',app:location.href.indexOf('file:///android_asset/')===0};
// 1.10.0 is newer than 1.9.3
U.newer=(a,b)=>{const x=String(a).replace(/^v/,'').split('.'),y=String(b).replace(/^v/,'').split('.');
  for(let i=0;i<3;i++){const d=(parseInt(x[i],10)||0)-(parseInt(y[i],10)||0);if(d)return d>0;}return false;};
// Calls back with {version, notes, url} for a newer release, null when up to date, or false when GitHub can't be reached.
U.check=cb=>{const stop=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(()=>stop&&stop.abort(),10000);
  fetch(U.api,{headers:{Accept:'application/vnd.github+json'},signal:stop?stop.signal:undefined}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(r=>{
    const v=String(r.tag_name||'').replace(/^v/,'');if(!/^\d+(\.\d+){1,2}$/.test(v))throw 0;if(!U.newer(v,U.version))return null;
    // only ever follow links into this game's own releases
    const own='https://github.com/'+U.repo+'/releases/',end=U.app?'.apk':'.html',a=(r.assets||[]).find(a=>String(a.name).endsWith(end)&&String(a.browser_download_url).indexOf(own)===0);
    return{version:v,notes:String(r.body||'').replace(/\r/g,'').replace(/^#+\s*/gm,'').replace(/^[-*]\s+/gm,'\u2022 ').replace(/[*`]/g,'').trim().slice(0,2000),url:a?a.browser_download_url:own+'latest'};
  }).then(x=>{clearTimeout(t);cb(x);},()=>{clearTimeout(t);cb(false);});};
})(window.G=window.G||{});
