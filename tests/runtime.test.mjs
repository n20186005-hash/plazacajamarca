import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import worker from '../src/worker.ts';
const env={ASSETS:{fetch:async()=>new Response('asset',{headers:{'Content-Type':'text/html'}})}};
test('retired weather API returns the official forecast link and respects HEAD', async () => {
  const url = 'https://plazacajamarca.com/api/weather?latitude=0';
  const response = await worker.fetch(new Request(url), env);
  assert.equal(response.status, 410);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal((await response.json()).forecast, 'https://www.senamhi.gob.pe/?dp=06&localidad=0011&p=pronostico-detalle');

  const head = await worker.fetch(new Request(url, {method: 'HEAD'}), env);
  assert.equal(head.status, 410);
  assert.equal(await head.text(), '');
});
test('all-route Worker entry redirects static assets and APIs to HTTPS, preserving query/path',async()=>{let fetched=0;const assets={ASSETS:{fetch:async()=>{fetched++;return new Response('asset');}}};for(const path of ['/','/images/example.jpg?x=1','/api/weather?lang=en','/en/privacy/?x=1']){const response=await worker.fetch(new Request('http://plazacajamarca.com'+path),assets);assert.equal(response.status,301);assert.equal(response.headers.get('Location'),'https://plazacajamarca.com'+path);}assert.equal(fetched,0);assert.equal(JSON.parse(fs.readFileSync('wrangler.jsonc','utf8')).assets.run_worker_first,true);});
test('actual Worker provider canonicalization boundary serves designed ES/EN404 and strips Location; HEAD empty',async()=>{const assets={ASSETS:{fetch:async request=>{const path=new URL(request.url).pathname;if(['/404.html','/404/'].includes(path))return Response.redirect('https://plazacajamarca.com/404',301);if(path==='/404'||path==='/en/404/')return new Response(fs.readFileSync(path==='/404'?'dist/404.html':'dist/en/404/index.html'),{headers:{'Content-Type':'text/html',Location:'/must-not-leak'}});return new Response(null,{status:404});}}};for(const path of ['/missing','/404','/404/','/404.html','/404/index.html','/en/missing','/en/404','/en/404/','/en/404.html','/en/404/index.html'])for(const method of ['GET','HEAD']){const response=await worker.fetch(new Request('https://plazacajamarca.com'+path,{method}),assets);assert.equal(response.status,404);assert.equal(response.headers.get('Location'),null);assert.equal(response.headers.get('X-Robots-Tag'),'noindex');const body=await response.text();if(method==='HEAD')assert.equal(body,'');else assert.match(body,path.startsWith('/en/')?/Page not found/:/Página no encontrada/);}});
function analytics(mode = 'ok', previous = false) {
  let stored = previous ? JSON.stringify({analytics: true}) : null;
  const key = 'cajamarca-cookie-preferences';
  const handlers = {};
  const scripts = [];
  const status = {textContent: ''};
  const banner = {hidden: false};
  const buttons = ['accept', 'reject'].map(action => ({
    dataset: {cookieAction: action},
    addEventListener: (_event, handler) => { handlers[action] = handler; }
  }));
  const listeners = {};
  const localStorage = {
    getItem: () => stored,
    setItem: (_key, value) => {
      if (mode === 'throw') throw Error('denied');
      if (mode !== 'ignore') stored = value;
    }
  };
  const window = {addEventListener: (type, handler) => { listeners[type] = handler; }};
  const document = {
    cookie: '_ga=old',
    documentElement: {lang: 'en'},
    head: {appendChild: script => scripts.push(script)},
    createElement: () => ({dataset: {}}),
    querySelector: () => banner,
    querySelectorAll: selector => selector === '[data-cookie-action]' ? buttons : [status]
  };
  vm.runInNewContext(fs.readFileSync('public/analytics.js', 'utf8'), {
    window, document, localStorage, location: {hostname: 'plazacajamarca.com'}
  });
  const storageEvent = (choice, {changedKey = key, area = localStorage, eventChoice = choice} = {}) => {
    const newValue = eventChoice === null ? null : JSON.stringify({analytics: eventChoice});
    if (area === localStorage && (changedKey === key || changedKey === null)) {
      stored = choice === null ? null : JSON.stringify({analytics: choice});
    }
    listeners.storage?.({key: changedKey, storageArea: area, newValue});
  };
  return {window, handlers, scripts, status, banner, stored: () => stored, storageEvent};
}
test('actual existing banner/settings accept-reject-regrant retains JSON contract and one library',()=>{const a=analytics();assert.equal(a.scripts.length,0);a.handlers.accept();assert.equal(JSON.parse(a.stored()).analytics,true);assert.equal(a.banner.hidden,true);a.handlers.reject();assert.equal(a.window['ga-disable-G-HXM22WWPKP'],true);assert.equal(JSON.parse(a.stored()).analytics,false);a.handlers.accept();assert.equal(a.scripts.length,1);});
test('actual throwing/ignored withdrawal of old grant remains off and reports failed persistence',()=>{for(const mode of ['throw','ignore']){const a=analytics(mode,true);a.handlers.reject();assert.equal(a.window['ga-disable-G-HXM22WWPKP'],true);assert.match(a.status.textContent,/could not be saved/);assert.match(a.status.textContent,/later page or reload/);assert.equal(JSON.parse(a.stored()).analytics,true);assert.equal(a.banner.hidden,false);}});

test('cross-tab late grant, immediate revoke, and regrant reuse the same analytics tag', () => {
  const a = analytics();
  const disabled = 'ga-disable-G-HXM22WWPKP';
  assert.equal(a.window[disabled], true);
  assert.equal(a.scripts.length, 0);

  a.storageEvent(true);
  assert.equal(a.window[disabled], false);
  assert.equal(a.scripts.length, 1);
  assert.equal(a.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-HXM22WWPKP');
  const initialCommands = Array.from(a.window.dataLayer, args => args[0]);
  assert.deepEqual(initialCommands, ['js', 'config']);

  a.storageEvent(false);
  assert.equal(a.window[disabled], true);
  assert.equal(a.scripts.length, 1);

  a.storageEvent(false, {eventChoice: true});
  assert.equal(a.window[disabled], true);

  a.storageEvent(true);
  assert.equal(a.window[disabled], false);
  assert.equal(a.scripts.length, 1);
  assert.deepEqual(Array.from(a.window.dataLayer, args => args[0]), initialCommands);
});

test('cross-tab removal or clear disables analytics and ignores unrelated storage', () => {
  const a = analytics('ok', true);
  const disabled = 'ga-disable-G-HXM22WWPKP';
  a.storageEvent(null, {changedKey: 'other-preference'});
  a.storageEvent(null, {changedKey: null, area: {}});
  assert.equal(a.window[disabled], false);
  a.storageEvent(null);
  assert.equal(a.window[disabled], true);
  a.storageEvent(true);
  assert.equal(a.window[disabled], false);
  a.storageEvent(null, {changedKey: null});
  assert.equal(a.window[disabled], true);
  assert.equal(a.scripts.length, 1);
});
