const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(require('node:path').join(__dirname, '../src/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(id) { this.id=id; this.value=''; this.hidden=false; this.textContent=''; this.innerHTML=''; this.dataset={}; this.handlers={}; }
  addEventListener(type, fn) { this.handlers[type]=fn; }
  setAttribute() {}
  querySelectorAll() { return []; }
  scrollIntoView() {}
}
const els = new Map();
const get = id => { if (!els.has(id)) els.set(id,new Element(id)); return els.get(id); };
const docRoot={attrs:{},setAttribute(name,value){this.attrs[name]=value}};
const viewIds=['overview','daily','weekly','ranking','completed','project-share','tag-share','cumulative','comparison','footprints','journey','discoveries','detail','achievements','records','matrix'];
const views=viewIds.map(id=>{const e=new Element('view-'+id);e.dataset.view=id;return e});
get('range').value='7';
const t=(id,extra)=>({id,title:id,projectId:'p',tagIds:['a','b'],isDone:false,subTaskIds:[],timeSpentOnDay:{},...extra});
const api={
  onReady: fn=>fn(),
  saved: [], loadSyncedData: async()=>null,
  persistDataSynced: async(value,key)=>{api.saved.push([value,key]);},
  getTasks:async()=>[t('parent',{subTaskIds:['child'],timeSpentOnDay:{'2026-12-19':10800000}}),t('child',{parentId:'parent',timeSpentOnDay:{'2026-12-19':7200000}})],
  getArchivedTasks:async()=>[t('<archived>',{isDone:true,doneOn:new Date(2026,11,20,1).getTime(),timeEstimate:7200000,timeSpent:3600000,timeSpentOnDay:{'2026-12-19':3600000}})],
  getAllProjects:async()=>[{id:'p',title:'项目'}],getAllTags:async()=>[{id:'a',title:'标签 A'},{id:'b',title:'标签 B'}],
  getDayContext:async()=>({todayStr:'2026-12-20',startOfNextDayDiffMs:4*3600000})
};
vm.runInNewContext(script,{document:{documentElement:docRoot,getElementById:get,querySelectorAll:selector=>selector==='[data-view]'?views:[]},PluginAPI:api,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
setImmediate(async()=>{
  assert.equal(views.find(v=>v.dataset.view==='overview').hidden,false);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,true);
  get('navigation').handlers.click({target:{closest:()=>({dataset:{navigate:'daily'}})}});
  assert.equal(views.find(v=>v.dataset.view==='overview').hidden,true);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,false);
  assert.match(get('navigation').innerHTML,/data-navigate="daily" aria-pressed="true"/);
  get('navigation').handlers.click({target:{closest:sel=>sel==='[data-group]'?{dataset:{group:'2'}}:null}});
  assert.equal(views.find(v=>v.dataset.view==='footprints').hidden,false);
  assert.match(get('navigation').innerHTML,/data-group="2" aria-pressed="true"/);
  get('navigation').handlers.click({target:{closest:sel=>sel==='[data-group]'?{dataset:{group:'1'}}:null}});
  assert.match(get('navigation').innerHTML,/项目日期矩阵/);
  get('navigation').handlers.click({target:{closest:sel=>sel==='[data-navigate]'?{dataset:{navigate:'matrix'}}:null}});
  assert.equal(views.find(v=>v.dataset.view==='matrix').hidden,false);
  assert.equal(get('total').textContent,'4 小时 ');
  assert.equal(docRoot.attrs['data-theme'],'light');
  get('theme').onclick();
  assert.equal(docRoot.attrs['data-theme'],'dark');
  assert.match(get('theme').textContent,/浅色/);
  get('language').onclick();
  assert.match(get('theme').textContent,/Light/);
  assert.match(get('total').textContent,/4 hr/);
  assert.match(get('comparison').innerHTML,/Estimate/);
  get('language').onclick();
  assert.equal(get('completed').textContent,'1 件');
  assert.equal(get('active').textContent,'1 天');
  assert.match(get('daily').innerHTML,/2026-12-19 · 4 小时/);
  assert.match(get('done-chart').innerHTML,/2026-12-19 · 完成 1 件/);
  assert.match(get('project-donut').innerHTML,/100\.0%/);
  assert.match(get('tag-donut').innerHTML,/50\.0%/);
  assert.match(get('cumulative').innerHTML,/累计投入 4 小时/);
  assert.match(get('comparison').innerHTML,/共 1 个任务/);
  assert.match(get('comparison').innerHTML,/2 小时/);
  assert.match(get('comparison').innerHTML,/1 小时/);
  assert.match(get('footprints').innerHTML,/项目/);
  assert.match(get('achievements').innerHTML,/2 \/ 13 已解锁/);
  assert.match(get('achievements').innerHTML,/2026-12-19/);
  assert.match(get('achievements').innerHTML,/累计投入时间 · 10 小时/);
  assert.equal((get('achievements').innerHTML.match(/<svg viewBox=/g)||[]).length,13);
  for(const id of ['weekday','timeline','task-profile','replay']) assert.doesNotMatch(html,new RegExp('data-view=\"'+id+'\"'));
  assert.match(get('personal-records').innerHTML,/2026-12-19/);
  assert.match(get('review-matrix').innerHTML,/项目/);
  get('achievements').handlers.change({target:{id:'hide-locked',checked:true}});
  assert.doesNotMatch(get('achievements').innerHTML,/多方探索/);
  get('achievements').handlers.change({target:{id:'hide-locked',checked:false}});
  get('personal-records').handlers.click({target:{closest:()=>({dataset:{recordDay:'2026-12-19',recordKind:'done'}})}});
  assert.equal(get('detail-panel').hidden,false);
  assert.match(get('detail').innerHTML,/&lt;archived&gt;/);
  assert.match(get('discoveries').innerHTML,/1 天记录了时间/);
  get('footprints').handlers.click({target:{closest:()=>({dataset:{project:'p'}})}});
  assert.equal(views.find(v=>v.dataset.view==='journey').hidden,false);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,true);
  assert.match(get('journey').innerHTML,/4 小时/);
  assert.match(get('journey').innerHTML,/记录日平均投入/);
  assert.match(get('journey').innerHTML,/&lt;archived&gt;/);
  get('language').onclick();
  assert.match(get('journey').innerHTML,/First tracked time/);
  assert.match(get('discoveries').innerHTML,/tracked time/);
  assert.match(get('achievements').innerHTML,/First footprint/);
  assert.match(get('personal-records').innerHTML,/Most time in one day/);
  get('language').onclick();
  get('daily-mode').handlers.click({target:{dataset:{mode:'tag'}}});
  assert.match(get('legend').innerHTML,/标签 A 2 小时/);
  assert.match(get('legend').innerHTML,/标签 B 2 小时/);
  get('tag').value='a';get('tag').handlers.change();
  assert.equal(get('total').textContent,'4 小时 ');
  get('tag').value='missing';get('tag').handlers.change();
  assert.match(get('discoveries').innerHTML,/没有足够的记录/);
  assert.match(get('review-matrix').innerHTML,/暂无计时记录/);
  get('tag').value='a'; get('saved-name').value='学习';
  await get('saved-save').onclick();
  assert.match(get('saved-select').innerHTML,/学习/);
  get('tag').value=''; get('saved-select').value='0'; get('saved-apply').onclick();
  assert.equal(get('tag').value,'a');
  assert.equal(get('range').value,'7');
  get('saved-name').value='学习'; await get('saved-save').onclick();
  assert.match(get('saved-message').textContent,/已存在/);
  get('saved-select').value='0'; await get('saved-delete').onclick();
  assert.doesNotMatch(get('saved-select').innerHTML,/学习/);
  setImmediate(async()=>{
    assert.deepEqual(api.saved.filter(x=>x[1]==='language').map(x=>x[0]), ['en','zh','en','zh']);
    assert.deepEqual(api.saved.filter(x=>x[1]==='theme').map(x=>x[0]), ['dark']);
    assert.equal(api.saved.filter(x=>x[1]==='saved-views').length,2);
    const isolated = new Map();
    const el = id => { if (!isolated.has(id)) isolated.set(id,new Element(id)); return isolated.get(id); };
    el('range').value='7';
    const missingDay = {...api, getDayContext:undefined, loadSyncedData:async()=> 'en', persistDataSynced:async()=>{throw new Error('storage unavailable')}};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:el,querySelectorAll:()=>[]},PluginAPI:missingDay,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(el('error').hidden,true);
    assert.equal(el('date-warning').hidden,false);
    assert.match(el('date-warning').textContent,/local calendar day/);
    assert.equal(el('content').hidden,false);
    el('language').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(el('storage-status').hidden,false);
    assert.match(el('storage-status').textContent,/无法同步/);
    const failedDayEls = new Map();
    const fd = id => { if(!failedDayEls.has(id)) failedDayEls.set(id, new Element(id)); return failedDayEls.get(id); };
    fd('range').value='7';
    const failedDay = {...api, getDayContext:async()=>{throw new Error('day context failed')}, loadSyncedData:async()=>null};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:fd,querySelectorAll:()=>[]},PluginAPI:failedDay,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(fd('error').hidden,true);
    assert.equal(fd('date-warning').hidden,false);
    assert.match(fd('date-warning').textContent,/本地自然日/);
    assert.equal(fd('content').hidden,false);
    const more = new Map();
    const m = id=>{if(!more.has(id))more.set(id,new Element(id));return more.get(id)};
    m('range').value='84';
    const special={...api,loadSyncedData:async key=>key==='saved-views'?JSON.stringify([{name:'Custom',range:'custom',start:'2026-12-01',end:'2026-12-19',project:'p',tag:''}]):null,getTasks:async()=>[
      t('long',{timeSpentOnDay:{'2026-11-01':5*3600000,'2026-12-19':5*3600000}}),
      t('untracked',{isDone:true,doneOn:new Date(2026,11,19,12).getTime()}),
      t('short',{isDone:true,doneOn:new Date(2026,11,19,12).getTime(),timeSpentOnDay:{'2026-12-19':14*60000}}),
      ...[15,30,60,120].map(minutes=>t('boundary'+minutes,{isDone:true,doneOn:new Date(2026,11,19,12).getTime(),timeSpentOnDay:{'2026-12-19':minutes*60000}}))
    ],getArchivedTasks:async()=>[]};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:m,querySelectorAll:()=>[]},PluginAPI:special,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(m('saved-select').innerHTML,/Custom/);
    m('saved-select').value='0'; m('saved-apply').onclick();
    assert.equal(m('range').value,'custom');
    assert.equal(m('start').value,'2026-12-01');
    assert.match(m('achievements').innerHTML,/2026-12-19/);
    m('footprints').handlers.click({target:{closest:()=>({dataset:{project:'p'}})}});
    assert.match(m('journey').innerHTML,/最长记录间隔：48 天/);
    const allEls=new Map();
    const ae=id=>{if(!allEls.has(id))allEls.set(id,new Element(id));return allEls.get(id)};
    ae('range').value='all';
    const allApi={...api,loadSyncedData:async()=>null,getTasks:async()=>[
      t('old',{timeSpentOnDay:{'2020-01-02':7200000,'2026-12-19':3600000}}),
      t('older-completion',{isDone:true,doneOn:new Date(2018,2,1,12).getTime()}),
      t('other-project',{projectId:'q',timeSpentOnDay:{'2024-06-01':3600000}})
    ],getArchivedTasks:async()=>[],getAllProjects:async()=>[{id:'p',title:'P'},{id:'q',title:'Q'}]};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:ae,querySelectorAll:()=>[]},PluginAPI:allApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(ae('total').textContent,'4 小时 ');
    assert.match(ae('review-matrix').innerHTML,/按月汇总/);
    assert.match(ae('review-matrix').innerHTML,/2020-01/);
    assert.match(ae('done-chart').innerHTML,/2018-03-01/);
    ae('project').value='q';ae('project').handlers.change();
    assert.equal(ae('total').textContent,'1 小时 ');
    assert.doesNotMatch(ae('review-matrix').innerHTML,/2020-01/);
    ae('saved-name').value='全部';await ae('saved-save').onclick();
    ae('range').value='7';ae('saved-select').value='0';ae('saved-apply').onclick();
    assert.equal(ae('range').value,'all');
    ae('project').value='missing';ae('project').handlers.change();
    assert.equal(ae('total').textContent,'0 分钟');
    assert.match(ae('review-matrix').innerHTML,/暂无计时记录/);
    const milestoneEls=new Map();
    const me=id=>{if(!milestoneEls.has(id))milestoneEls.set(id,new Element(id));return milestoneEls.get(id)};
    me('range').value='7';
    const days={'2026-01-01':60000,'2026-01-31':60000};
    for(let i=0;i<50;i++){const date=new Date(Date.UTC(2026,3,1+i)).toISOString().slice(0,10);days[date]=60000}
    for(let i=1;i<=5;i++)days['2026-04-0'+i]=24*3600000;
    const milestoneTasks=[t('history',{timeSpentOnDay:days}),
      t('q1',{projectId:'q',timeSpentOnDay:{'2026-02-10':3600000}}),
      t('q2',{projectId:'q',timeSpentOnDay:{'2026-02-10':7200000}}),
      ...Array.from({length:25},(_,i)=>t('done'+i,{doneOn:new Date(2026,0,1+i,12).getTime(),isDone:true}))];
    const milestoneApi={...api,loadSyncedData:async()=>null,getTasks:async()=>milestoneTasks,getArchivedTasks:async()=>[],getAllProjects:async()=>[{id:'p',title:'P'},{id:'q',title:'Q'}]};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:me,querySelectorAll:()=>[]},PluginAPI:milestoneApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    const badge=name=>me('achievements').innerHTML.match(new RegExp('<details class="badge [^"]+">(?:(?!</details>)[\\s\\S])*?<strong>'+name+'</strong>(?:(?!</details>)[\\s\\S])*?</details>'))?.[0]||'';
    assert.match(badge('慢慢来'),/达成日期：2026-04-01/);
    assert.match(badge('回到旅程'),/达成日期：2026-01-31/);
    assert.match(badge('方向明确'),/达成日期：2026-02-10/);
    assert.match(badge('阶段收获'),/达成日期：2026-01-25/);
    assert.match(badge('小步前进'),/达成日期：2026-05-18/);
    assert.match(badge('积少成多'),/等级 3[\s\S]*累计投入时间 · 100 小时/);
    assert.match(badge('方向明确'),/单日同一项目累计投入达到 3 小时 · 3 小时/);
    me('language').onclick();
    assert.match(me('achievements').innerHTML,/Taking your time/);
    assert.match(me('achievements').innerHTML,/A milestone reached/);
    const restored = new Map();
    const rr=id=>{if(!restored.has(id))restored.set(id,new Element(id));return restored.get(id)};
    rr('range').value='7';
    const restoredRoot={attrs:{},setAttribute(k,v){this.attrs[k]=v}};
    const restoredApi={...api,loadSyncedData:async key=>key==='theme'?'dark':null};
    vm.runInNewContext(script,{document:{documentElement:restoredRoot,getElementById:rr,querySelectorAll:()=>[]},PluginAPI:restoredApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(restoredRoot.attrs['data-theme'],'dark');
    assert.match(rr('theme').textContent,/浅色/);
    const failed = new Map();
    const f=id=>{if(!failed.has(id))failed.set(id,new Element(id));return failed.get(id)};
    f('range').value='7';
    const failStore={...api,loadSyncedData:async()=>null,persistDataSynced:async()=>{throw Error('sync failed')}};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:f,querySelectorAll:()=>[]},PluginAPI:failStore,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await new Promise(resolve=>setImmediate(resolve));
    f('saved-name').value='Not saved';
    await f('saved-save').onclick();
    assert.match(f('saved-message').textContent,/保存失败/);
    assert.doesNotMatch(f('saved-select').innerHTML,/Not saved/);
    f('theme').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(f('theme-status').hidden,false);
    f('range').value='custom';f('start').value='2026-02-30';f('end').value='2026-02-30';
    await f('saved-save').onclick();
    assert.match(f('saved-message').textContent,/有效的日期范围/);
    // Older iframe bridges may expose onReady but never call it, and preference reads may hang.
    const startupEls=new Map(),timers=[];
    const se=id=>{if(!startupEls.has(id))startupEls.set(id,new Element(id));return startupEls.get(id)};
    se('range').value='7';let readyCallback,taskReads=0;
    const olderApi={...api,onReady:fn=>{readyCallback=fn},getDayContext:undefined,
      loadSyncedData:()=>new Promise(()=>{}),getTasks:async()=>{taskReads++;return api.getTasks()}};
    const fakeSetTimeout=(fn,ms)=>{const timer={fn,ms,cleared:false};timers.push(timer);return timer};
    const fakeClearTimeout=timer=>{timer.cleared=true};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:se,querySelectorAll:()=>[]},PluginAPI:olderApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout:fakeSetTimeout,clearTimeout:fakeClearTimeout});
    assert.equal(taskReads,0);
    timers.find(timer=>timer.ms===700).fn();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(taskReads,1);
    assert.equal(se('content').hidden,false);
    assert.equal(se('loading').hidden,true);
    assert.equal(se('date-warning').hidden,false);
    readyCallback();
    assert.equal(taskReads,1);
    for(const timer of timers.filter(timer=>timer.ms===5000&&!timer.cleared))timer.fn();
    await new Promise(resolve=>setImmediate(resolve));
    for(const timer of timers.filter(timer=>timer.ms===500&&!timer.cleared))timer.fn();
    await new Promise(resolve=>setImmediate(resolve));
    for(const timer of timers.filter(timer=>timer.ms===5000&&!timer.cleared))timer.fn();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(se('content').hidden,false);
    assert.match(se('saved-message').textContent,/无法读取/);
    // A slow initial response must not overwrite a more recent manual refresh.
    const raceEls=new Map();
    const re=id=>{if(!raceEls.has(id))raceEls.set(id,new Element(id));return raceEls.get(id)};
    re('range').value='7';let finishOld,readNo=0;
    const raceApi={...api,loadSyncedData:async()=>null,getTasks:()=>++readNo===1?new Promise(resolve=>{finishOld=resolve}):Promise.resolve([t('new',{timeSpentOnDay:{'2026-12-19':3600000}})]),getArchivedTasks:async()=>[]};
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:re,querySelectorAll:()=>[]},PluginAPI:raceApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    await re('refresh').onclick();
    assert.equal(re('total').textContent,'1 小时 ');
    finishOld([t('stale',{timeSpentOnDay:{'2026-12-19':7200000}})]);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(re('total').textContent,'1 小时 ');
    // The legacy test app injects PluginAPI after the plugin script and stores one unkeyed blob.
    const legacyEls=new Map(),legacyTimers=[];
    const le=id=>{if(!legacyEls.has(id))legacyEls.set(id,new Element(id));return legacyEls.get(id)};
    le('range').value='7';let legacyRaw=null,legacyReads=0;
    const legacyApi={getTasks:()=>++legacyReads===1?new Promise(()=>{}):Promise.resolve([t('legacy',{timeSpentOnDay:{'2026-12-19':3600000}})]),getArchivedTasks:async()=>[],getAllProjects:api.getAllProjects,getAllTags:api.getAllTags,getDayContext:api.getDayContext,loadSyncedData:async()=>legacyRaw,persistDataSynced:async function(value){legacyRaw=value}};
    const legacySetTimeout=(fn,ms)=>{const timer={fn,ms,cleared:false,fired:false};legacyTimers.push(timer);return timer};
    const legacyClearTimeout=timer=>{timer.cleared=true};
    const tick=ms=>{const timer=legacyTimers.find(x=>x.ms===ms&&!x.cleared&&!x.fired);assert.ok(timer,'missing timer '+ms);timer.fired=true;timer.fn()};
    const legacyContext=vm.createContext({document:{documentElement:{setAttribute(){}},getElementById:le,querySelectorAll:()=>[]},Date,Map,Set,Number,String,Math,Object,Array,setTimeout:legacySetTimeout,clearTimeout:legacyClearTimeout});
    vm.runInContext(script,legacyContext);
    assert.equal(legacyReads,0);
    legacyContext.PluginAPI=legacyApi;
    tick(50);tick(300);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(legacyReads,1);
    tick(3500);
    await new Promise(resolve=>setImmediate(resolve));
    tick(500);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(legacyReads,2);
    assert.equal(le('content').hidden,false);
    assert.equal(le('total').textContent,'1 小时 ');
    le('language').onclick();le('theme').onclick();le('saved-name').value='Test';
    await le('saved-save').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    const stored=JSON.parse(legacyRaw);
    assert.equal(stored.schema,'effort-atlas-preferences-v1');
    assert.equal(stored.values.language,'en');
    assert.equal(stored.values.theme,'dark');
    assert.equal(JSON.parse(stored.values['saved-views'])[0].name,'Test');
    const reloadEls=new Map();
    const rl=id=>{if(!reloadEls.has(id))reloadEls.set(id,new Element(id));return reloadEls.get(id)};
    rl('range').value='7';const reloadRoot={attrs:{},setAttribute(k,v){this.attrs[k]=v}};
    const reloadContext=vm.createContext({document:{documentElement:reloadRoot,getElementById:rl,querySelectorAll:()=>[]},PluginAPI:legacyApi,Date,Map,Set,Number,String,Math,Object,Array,setTimeout:legacySetTimeout,clearTimeout:legacyClearTimeout});
    vm.runInContext(script,reloadContext);tick(300);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(reloadRoot.lang,'en');
    assert.equal(reloadRoot.attrs['data-theme'],'dark');
    assert.match(rl('saved-select').innerHTML,/Test/);
    // Opening index.html outside the host is a local preview: no red host errors and language still switches.
    const standaloneEls = new Map();
    const sl = id => { if(!standaloneEls.has(id)) standaloneEls.set(id, new Element(id)); return standaloneEls.get(id); };
    sl('range').value='7';sl('error').hidden=true;sl('date-warning').hidden=true;sl('storage-status').hidden=true;
    const standaloneWindow = {}; standaloneWindow.parent = standaloneWindow;
    vm.runInNewContext(script,{document:{documentElement:{setAttribute(){}},getElementById:sl,querySelectorAll:()=>[]},window:standaloneWindow,Date,Map,Set,Number,String,Math,Object,Array,setTimeout,clearTimeout});
    assert.equal(sl('loading').hidden,true);
    assert.equal(sl('error').hidden,true);
    assert.equal(sl('date-warning').hidden,false);
    assert.match(sl('date-warning').textContent,/本地预览/);
    sl('language').onclick();
    assert.equal(sl('error').hidden,true);
    assert.equal(sl('storage-status').hidden,true);
    assert.equal(sl('language').textContent,'中文');
    assert.match(sl('date-warning').textContent,/Local preview/);
    sl('refresh').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(sl('error').hidden,true);
    assert.equal(sl('loading').hidden,true);
    console.log('Dashboard aggregation, language, and synced storage checks passed');
  });
});
