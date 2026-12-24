// SPDX-License-Identifier: GPL-3.0-only
// Joins the scripts in src/ into one self-contained page, build/index.html, and fills in the name and version from brand.json.
const fs=require('fs'),p=require('path'),root=p.join(__dirname,'..');
const brand=JSON.parse(fs.readFileSync(p.join(root,'brand.json'),'utf8'));
const js=['sim','rollback','data','audio','render','net','update','main'].map(f=>fs.readFileSync(p.join(root,'src',f+'.js'),'utf8')).join('\n');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
let html=fs.readFileSync(p.join(root,'src','index.html'),'utf8');
html=html.replace('/*__JS__*/',()=>js);
for(const [k,v] of Object.entries({NAME:brand.name,TAGLINE:brand.tagline,VERSION:brand.version,AUTHOR:brand.author,REPO:brand.repo}))html=html.split('__'+k+'__').join(esc(v));
fs.mkdirSync(p.join(root,'build'),{recursive:true});fs.writeFileSync(p.join(root,'build','index.html'),html);console.log('built',html.length,'bytes');
