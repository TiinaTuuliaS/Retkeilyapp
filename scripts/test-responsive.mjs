import { chromium } from '../.tools/offline-test/node_modules/playwright/index.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = '.tools/responsive-results';
await mkdir(dir, {recursive:true});
const fixtures = {};
for (const path of ['/parks','/parks/ukk','/locations','/reports']) {
  const r = await fetch('http://localhost:3000'+path); assert.ok(r.ok); fixtures[path]=await r.json();
}
const browser = await chromium.launch({headless:true});
const results=[];
try {
  for (const [width,height] of [[320,740],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[844,390]]) {
    const context=await browser.newContext({viewport:{width,height},isMobile:width<768||height<500,hasTouch:true});
    await context.route('http://localhost:3000/**',r=>r.fulfill({json:new URL(r.request().url()).pathname==='/auth/me' ? {id:999999,displayName:'Layout test'} : new URL(r.request().url()).pathname==='/account' ? {saved:[],observations:[]} : fixtures[new URL(r.request().url()).pathname] ?? []}));
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const audit=async name=>{
      const data=await page.evaluate(()=>({
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        small:[...document.querySelectorAll('button,summary,.nav-home,.account-link,.park-menu a')].filter(e=>e.checkVisibility() && !e.disabled && e.getBoundingClientRect().height<43).map(e=>({text:e.textContent.trim().slice(0,40),height:Math.round(e.getBoundingClientRect().height)})),
      }));
      results.push({width,height,name,...data});
      assert.equal(data.overflow,false,`${width} ${name}: horizontal overflow`);
      assert.deepEqual(data.small,[],`${width} ${name}: undersized touch controls`);
    };
    await page.goto('http://127.0.0.1:4175/');
    await page.locator('.map').waitFor();await audit('home');
    await page.getByRole('button',{name:'Kansallispuistot'}).click();
    await audit('navigation');await page.keyboard.press('Escape');
    await page.locator('.offline-status > details > summary').click();
    await page.locator('.offline-status .offline-area > details > summary').first().click();
    await audit('offline expanded');
    if(width===390) await page.screenshot({path:`${dir}/offline-${width}.png`});
    await page.goto('http://127.0.0.1:4175/#/location/96');
    await page.locator('#comment').waitFor();
    await page.locator('#comment').fill('Responsiivisuuden testiluonnos, ei lähetetä.');
    await audit('place and report');
    if([320,390,768,1440].includes(width)) await page.screenshot({path:`${dir}/place-${width}.png`});
    await page.goto('http://127.0.0.1:4175/#/parks/ukk');await page.locator('.map').waitFor();await audit('park');
    assert.deepEqual(errors,[]);
    await context.close();
  }
} finally {await browser.close();await writeFile(`${dir}/results.json`,JSON.stringify(results,null,2));}
console.log(JSON.stringify({passed:results.length,viewports:7,checks:['no horizontal overflow','touch controls >=44px','navigation','offline menu','report form','park page']}));
