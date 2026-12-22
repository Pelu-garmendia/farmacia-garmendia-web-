const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), M = process.argv[2];
const srv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><script type="module" src="/escena.js"></script>'); }
  const p = q.url === '/escena.js' ? 'escena.js' : M + q.url; r.setHeader('content-type', 'text/javascript'); fs.existsSync(p) ? fs.createReadStream(p).pipe(r) : r.writeHead(404).end(); }).listen(8124);
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); fs.mkdirSync('png', { recursive: true });
  await Promise.all([['medicamentos', 32, 152, 152, [.9, .34, .22]], ['dermocosmetica', 32, 152, 152, [.89, .42, .2]], ['presion', 32, 152, 152, [.93, .26, .2]], ['carga', 36, 160, 240, [.905, .42, .16]]].map(async ([n, ...a]) => {
    const p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); p.on('console', m => m.type() == 'error' && console.log(m.text())); await p.goto('http://localhost:8124/'); await p.waitForFunction('window.listo');
    fs.writeFileSync(`png/${n}.png`, await p.evaluate(([n, a]) => tira(n, ...a), [n, a]), 'base64'); console.log(n); }));
  await b.close(); srv.close(); })();
