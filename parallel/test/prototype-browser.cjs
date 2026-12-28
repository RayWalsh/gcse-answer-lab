// Real Chromium checks of the prototype (not Safari, not a physical phone). Needs an
// already-installed Playwright; nothing is added to the repository.
//   node parallel/test/prototype-browser.cjs [screenshot-dir]
const path=require('path'),assert=require('assert');
const {chromium}=require('playwright');
const url='file://'+path.resolve(__dirname,'../prototype/index.html');
const shots=process.argv[2];
let passed=0;const ok=name=>{passed++;console.log('ok - '+name);};
(async()=>{
 const browser=await chromium.launch();
 const open=async(width,height,extra={})=>{
  const context=await browser.newContext({viewport:{width,height},...extra});
  const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>m.type()==='error'&&errors.push(m.text()));
  page.on('request',r=>!/^(file|data):/.test(r.url())&&requests.push(r.url()));
  await page.goto(url);return {context,page,errors,requests};
 };
 const h1=p=>p.locator('main h1').first().innerText();
 const go=async(p,hash)=>{await p.evaluate(h=>{location.hash=h},hash);await p.waitForFunction(h=>location.hash===h,hash);await p.waitForTimeout(30);};

 const s=await open(390,844);const p=s.page;
 assert.deepStrictEqual(await p.locator('nav a').allInnerTexts().then(a=>a.map(t=>t.split('\n').pop())),['Journey','Exam Lab','Training','Progress']);ok('exactly four destinations');
 assert.match(await p.locator('main').innerText(),/Picked for you[\s\S]*using the case[\s\S]*Course path/i);ok('journey explains the targeted skill, separate from the course path');
 await p.evaluate(()=>localStorage.setItem('lumen8-business-v1','LIVE-SENTINEL'));

 // independent challenge: no coaching or example before submit; strong sample celebrates
 await go(p,'#write/ju4');
 assert.doesNotMatch(await p.locator('main').innerText(),/example answer|one thing to try/i);ok('no hints or example before submitting');
 await p.getByRole('button',{name:'Use a strong answer'}).click();await p.getByRole('button',{name:'Submit answer'}).click();
 await p.getByText('Practice estimate from a pretend examiner').waitFor();
 assert.match(await h1(p),/Brilliant/);assert.doesNotMatch(await p.locator('main').innerText(),/One thing to try/);ok('strong answer is recognised with no required improvement');
 assert.match(await p.locator('main').innerText(),/Skill milestone/i);ok('milestone shown once');
 await go(p,'#progress');await go(p,'#feedback');

 // weaker answer -> one optional prompt -> improve (assisted) -> before/after
 await go(p,'#write/an5');await p.getByRole('button',{name:'Use a partly there answer'}).click();await p.getByRole('button',{name:'Submit answer'}).click();
 await p.getByText('Practice estimate from a pretend examiner').waitFor();
 assert.match(await p.locator('main').innerText(),/One thing to try \(optional\)/);ok('one optional prompt for a partial answer');
 await p.getByRole('link',{name:'Improve my answer'}).click();
 await p.locator('#answer').waitFor();
 assert.match(await p.locator('main').innerText(),/Improving with help/i);ok('a rewrite is labelled as helped, not independent');
 await p.getByRole('button',{name:'Use a partly there answer'}).click();await p.getByRole('button',{name:'Submit answer'}).click();
 await p.getByText('Practice estimate from a pretend examiner').waitFor();
 assert.match(await p.locator('main').innerText(),/improved with help/i);ok('assisted submission is recorded as assisted');
 // an11 has a mistaken sample for misconception handling
 await go(p,'#write/an11');await p.getByRole('button',{name:'Use a mistaken answer'}).click();await p.getByRole('button',{name:'Submit answer'}).click();
 await p.getByText('Practice estimate from a pretend examiner').waitFor();
 assert.match(await p.locator('main').innerText(),/Check one claim/);ok('misconception gets a check, not praise');

 await go(p,'#progress');assert.match(await p.locator('main').innerText(),/Before and after/i);
 // free text -> honest abstention
 await go(p,'#write/ju13');await p.locator('#answer').fill('my own words about queues');await p.getByRole('button',{name:'Submit answer'}).click();
 await p.getByText('Practice estimate from a pretend examiner').waitFor();
 assert.match(await h1(p),/can’t judge/);ok('unknown writing is declined, not guessed');

 // drill: practice only
 await go(p,'#progress');const before=await p.locator('.meter').evaluateAll(m=>m.slice(0,4).map(x=>x.getAttribute('aria-label')));
 await go(p,'#drill/d-depth-1');await p.locator('[data-option="1"]').click();
 assert.match(await p.locator('main').innerText(),/that’s it/);
 await go(p,'#progress');assert.deepStrictEqual(await p.locator('.meter').evaluateAll(m=>m.slice(0,4).map(x=>x.getAttribute('aria-label'))),before);ok('drill does not move command-word stages');

 // unfinished draft survives reload and is offered first
 await go(p,'#write/ju20');await p.locator('#answer').fill('half written');await p.reload();
 assert.strictEqual(await p.locator('#answer').inputValue(),'half written');await go(p,'#journey');
 assert.match(await p.locator('.tile').first().innerText(),/Finish your saved answer/);ok('unfinished answer is saved and resumed');
 await p.goBack();assert.match(await p.evaluate(()=>location.hash),/write\/ju20/);ok('browser Back returns to the previous view');
 assert.deepStrictEqual(await p.evaluate(()=>[Object.keys(localStorage).sort(),localStorage.getItem('lumen8-business-v1')]),[['lumen8-business-v1','lumen8-p4lab-v1'],'LIVE-SENTINEL']);ok('writes only its own key; live key untouched');

 // empty state and other personas
 await p.selectOption('#persona','new');await go(p,'#progress');assert.match(await p.locator('main').innerText(),/Nothing assessed yet/);ok('empty Progress state');
 await go(p,'#journey');assert.match(await p.locator('main').innerText(),/start small/);ok('insufficient-evidence Journey state');
 await p.selectOption('#persona','secure');await go(p,'#progress');assert.match(await p.locator('main').innerText(),/Consistent/);ok('consistent stage shown for secure persona');
 await p.selectOption('#persona','wobbly');await go(p,'#journey');assert.match(await p.locator('main').innerText(),/A quick win first[\s\S]*could not be assessed/);ok('struggling and uncertain handled gently');
 assert.deepStrictEqual(s.errors,[]);assert.deepStrictEqual(s.requests,[]);ok('no console errors and no network requests');
 await s.context.close();

 // layout, targets, labels across sizes
 for(const [w,h] of [[320,568],[375,667],[390,844],[1280,900]]){
  const v=await open(w,h);
  for(const hash of ['#journey','#lab','#training','#progress','#write/ju4','#drill/d-depth-1']){
   await go(v.page,hash);
   const r=await v.page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
    small:[...document.querySelectorAll('button,a,select,summary,textarea')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.height<43.5||b.width<43.5)}).map(e=>e.outerHTML.slice(0,80))}));
   assert.ok(r.overflow<=0,`${w}px ${hash} overflows by ${r.overflow}`);assert.deepStrictEqual(r.small,[],`${w}px ${hash} small targets`);
  }
  await v.context.close();
 }
 ok('no horizontal overflow and 44px targets at 320, 375, 390, 1280');
 const rm=await open(390,844,{reducedMotion:'reduce'});
 assert.strictEqual(await rm.page.evaluate(()=>getComputedStyle(document.querySelector('main')).animationName),'none');ok('reduced motion removes animation');
 await rm.page.keyboard.press('Tab');assert.ok(await rm.page.evaluate(()=>document.activeElement!==document.body));ok('keyboard focus reaches controls');
 await rm.context.close();
 if(shots){
  const v=await open(390,844,{deviceScaleFactor:2});
  for(const [hash,name] of [['#journey','journey'],['#progress','progress'],['#write/ju4','write']]){await go(v.page,hash);await v.page.waitForTimeout(400);await v.page.screenshot({path:path.join(shots,name+'.png')});}
  await v.page.getByRole('link',{name:/Exam Lab/}).click();await go(v.page,'#write/ju4');await v.page.getByRole('button',{name:'Use a strong answer'}).click();await v.page.getByRole('button',{name:'Submit answer'}).click();await v.page.getByText('Practice estimate from a pretend examiner').waitFor();await v.page.waitForTimeout(400);
  await v.page.screenshot({path:path.join(shots,'feedback.png')});await v.context.close();
 }
 await browser.close();console.log(`${passed} browser checks passed`);
})().catch(e=>{console.error(e);process.exit(1);});
