// Gera sw.js com a lista de arquivos e um hash do conteúdo (troca o cache a cada versão).
// Rodar antes de publicar: node tools/build-sw.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..');
const files = ['./', 'index.html', 'calc.js', 'condutas.js', 'doencas.js', 'infusoes.js', 'rotinas.js', 'doses.js', 'protocolos.js', 'antibioticos.js', 'chamados.js', 'app.js', 'manifest.webmanifest',
  ...fs.readdirSync(path.join(raiz, 'fonts')).sort().map((f) => 'fonts/' + f),
  ...fs.readdirSync(path.join(raiz, 'icons')).sort().map((f) => 'icons/' + f)];
const h = crypto.createHash('sha256');
for (const f of files.slice(1)) h.update(fs.readFileSync(path.join(raiz, f)));
const tpl = `const CACHE='plantao-cm-${h.digest('hex').slice(0, 10)}';
const FILES=${JSON.stringify(files)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('index.html'))));
});
`;
fs.writeFileSync(path.join(raiz, 'sw.js'), tpl);
console.log('sw.js gerado com', files.length, 'arquivos');
