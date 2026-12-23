import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('all eight existing ES/EN pages have unique metadata, topic alternates, real assets and valid visitor schema',()=>{const titles=new Set();for(const prefix of ['','en/'])for(const topic of ['','privacy/','terms/','cookies/']){const route='/'+prefix+topic,html=fs.readFileSync('dist'+route+'index.html','utf8'),title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert.ok(title);assert.ok(!titles.has(title));titles.add(title);assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://plazacajamarca.com${route}"`));assert.ok(html.includes(`hreflang="x-default" href="https://plazacajamarca.com/${topic}"`));assert.ok(html.includes(`hreflang="${prefix?'en':'es'}"`));for(const [,url]of html.matchAll(/(?:src|href)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){if(!url||url.startsWith('//'))continue;assert.ok(fs.existsSync('dist'+url)||fs.existsSync('dist'+url+'index.html'),url);}for(const [,json]of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(json);if(!topic){assert.match(html,/Google Maps: [0-5][.,]\d\/5/);assert.match(html,/(?:valoraciones, consultado el|ratings, checked)/);assert.match(html,/2026/);assert.doesNotMatch(html,/aggregateRating|openingHours/);assert.match(html,/-7\.1569955/);assert.match(html,/-78\.5174615/);assert.match(html,/gallery-rights/);for(const licence of ['by-sa/4.0/','by-sa/2.0/','by/2.0/'])assert.ok(html.includes(licence));}}const xml=fs.readFileSync('dist/sitemap-0.xml','utf8');assert.doesNotMatch(xml,/404/);assert.ok(xml.includes('https://plazacajamarca.com/en/privacy/'));const styles=fs.readdirSync('dist/_astro').filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync('dist/_astro/'+f,'utf8')).join('');assert.ok(styles.includes('.weather-section'));});

test('both homepages link to the official forecast and the English homepage discloses the booking link', () => {
  const es = fs.readFileSync('dist/index.html', 'utf8');
  const en = fs.readFileSync('dist/en/index.html', 'utf8');
  for (const page of [es, en]) {
    const links = [...page.matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replaceAll('&amp;', '&'));
    assert.ok(links.includes('https://www.senamhi.gob.pe/?dp=06&localidad=0011&p=pronostico-detalle'));
    assert.doesNotMatch(page, /open-meteo\.com|data-weather-status/);
  }
  assert.doesNotMatch(es, /campaign=plazacajamarca-city-tour/);
  assert.match(en, /<a[^>]*campaign=plazacajamarca-city-tour[^>]*rel="sponsored"[^>]*aria-describedby="booking-disclosure"/);
  assert.match(en, /id="booking-disclosure"/);
});
