// SPDX-License-Identifier: GPL-3.0-only
// Renames the game everywhere:  node tools/rename.js "New Name" [app.id] [owner/repo]
// Do this before the first public release. A new app ID installs as a separate app, without the old one's progress.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),bf=path.join(root,'brand.json'),b=JSON.parse(fs.readFileSync(bf,'utf8'));
const name=(process.argv[2]||'').trim(),word=name.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
if(!word||/^\d/.test(word)){console.error('Usage: node tools/rename.js "New Name" [app.id] [owner/repo]');process.exit(1);}
const pkg=process.argv[3]||'com.'+b.author+'.'+word.replace(/-/g,''),repo=process.argv[4]||b.author+'/'+word;
if(!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg)){console.error('Not a valid app ID: '+pkg);process.exit(1);}
const site=r=>r.split('/')[0]+'.github.io/'+r.split('/')[1],html=s=>s.replace(/&/g,'&amp;');
for(const f of ['README.md','PRIVACY.md','CHANGELOG.md','docs/index.html','fastlane/metadata/android/en-US/title.txt','fastlane/metadata/android/en-US/full_description.txt']){
  const p=path.join(root,f),n=f.endsWith('.html')?html(name):name,o=f.endsWith('.html')?html(b.name):b.name;
  fs.writeFileSync(p,fs.readFileSync(p,'utf8').split(site(b.repo)).join('\u0001').split(b.repo).join('\u0002').split(o).join(n).split('\u0001').join(site(repo)).split('\u0002').join(repo));}
Object.assign(b,{name,package:pkg,repo});fs.writeFileSync(bf,JSON.stringify(b,null,2)+'\n');
console.log('Renamed to '+name+'\n  app ID '+pkg+'\n  repo   '+repo+'\nNow run: npm run site && npm run apk && node tools/screenshots.js');
