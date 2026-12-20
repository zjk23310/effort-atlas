const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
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
const viewIds=['overview','daily','weekly','ranking','completed','project-share','tag-share','cumulative','weekday','timeline','comparison','footprints','journey','replay','discoveries','detail'];
const views=viewIds.map(id=>{const e=new Element('view-'+id);e.dataset.view=id;return e});
get('range').value='7';
const t=(id,extra)=>({id,title:id,projectId:'p',tagIds:['a','b'],isDone:false,subTaskIds:[],timeSpentOnDay:{},...extra});
const api={
  saved: [], loadSyncedData: async()=>null,
  persistDataSynced: async(value,key)=>{api.saved.push([value,key]);},
  getTasks:async()=>[t('parent',{subTaskIds:['child'],timeSpentOnDay:{'2026-12-19':10800000}}),t('child',{parentId:'parent',timeSpentOnDay:{'2026-12-19':7200000}})],
  getArchivedTasks:async()=>[t('<archived>',{isDone:true,doneOn:new Date(2026,11,20,1).getTime(),timeEstimate:7200000,timeSpent:3600000,timeSpentOnDay:{'2026-12-19':3600000}})],
  getAllProjects:async()=>[{id:'p',title:'项目'}],getAllTags:async()=>[{id:'a',title:'标签 A'},{id:'b',title:'标签 B'}],
  getDayContext:async()=>({todayStr:'2026-12-20',startOfNextDayDiffMs:4*3600000})
};
vm.runInNewContext(script,{document:{documentElement:{},getElementById:get,querySelectorAll:selector=>selector==='[data-view]'?views:[]},PluginAPI:api,Date,Map,Set,Number,String,Math,Object,Array});
setImmediate(()=>{
  assert.equal(views.find(v=>v.dataset.view==='overview').hidden,false);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,true);
  get('navigation').handlers.click({target:{closest:()=>({dataset:{navigate:'daily'}})}});
  assert.equal(views.find(v=>v.dataset.view==='overview').hidden,true);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,false);
  assert.match(get('navigation').innerHTML,/data-navigate="daily" aria-pressed="true"/);
  assert.equal(get('total').textContent,'4 小时 ');
  get('language').onclick();
  assert.match(get('total').textContent,/4 hr/);
  assert.match(get('comparison').innerHTML,/Estimate/);
  assert.match(get('timeline').innerHTML,/&lt;archived&gt;/);
  get('language').onclick();
  assert.equal(get('completed').textContent,'1 件');
  assert.equal(get('active').textContent,'1 天');
  assert.match(get('daily').innerHTML,/2026-12-19 · 4 小时/);
  assert.match(get('done-chart').innerHTML,/2026-12-19 · 完成 1 件/);
  assert.match(get('project-donut').innerHTML,/100\.0%/);
  assert.match(get('tag-donut').innerHTML,/50\.0%/);
  assert.match(get('cumulative').innerHTML,/累计投入 4 小时/);
  assert.match(get('weekday').innerHTML,/周六 · 平均 4 小时/);
  assert.match(get('timeline').innerHTML,/&lt;archived&gt;/);
  assert.match(get('comparison').innerHTML,/共 1 个任务/);
  assert.match(get('comparison').innerHTML,/2 小时/);
  assert.match(get('comparison').innerHTML,/1 小时/);
  assert.match(get('footprints').innerHTML,/项目/);
  assert.match(get('discoveries').innerHTML,/1 天记录了时间/);
  get('footprints').handlers.click({target:{closest:()=>({dataset:{project:'p'}})}});
  assert.equal(views.find(v=>v.dataset.view==='journey').hidden,false);
  assert.equal(views.find(v=>v.dataset.view==='daily').hidden,true);
  assert.match(get('journey').innerHTML,/4 小时/);
  assert.match(get('journey').innerHTML,/&lt;archived&gt;/);
  get('replay-controls').handlers.change({target:{id:'replay-date',value:'2026-12-19'}});
  assert.match(get('replay').innerHTML,/4 小时/);
  assert.match(get('replay').innerHTML,/&lt;archived&gt;/);
  get('replay-controls').handlers.change({target:{id:'replay-mode',value:'month'}});
  assert.match(get('replay').innerHTML,/2026-12-01 — 2026-12-31/);
  get('language').onclick();
  assert.match(get('journey').innerHTML,/First tracked time/);
  assert.match(get('replay').innerHTML,/Completed tasks/);
  assert.match(get('discoveries').innerHTML,/tracked time/);
  get('language').onclick();
  get('daily-mode').handlers.click({target:{dataset:{mode:'tag'}}});
  assert.match(get('legend').innerHTML,/标签 A 2 小时/);
  assert.match(get('legend').innerHTML,/标签 B 2 小时/);
  get('tag').value='a';get('tag').handlers.change();
  assert.equal(get('total').textContent,'4 小时 ');
  get('tag').value='missing';get('tag').handlers.change();
  assert.match(get('discoveries').innerHTML,/没有足够的记录/);
  assert.match(get('replay').innerHTML,/没有计时记录/);
  setImmediate(async()=>{
    assert.deepEqual(api.saved.map(x=>x[0]), ['en','zh','en','zh']);
    assert.ok(api.saved.every(x=>x[1]==='language'));
    const isolated = new Map();
    const el = id => { if (!isolated.has(id)) isolated.set(id,new Element(id)); return isolated.get(id); };
    el('range').value='7';
    const missingDay = {...api, getDayContext:undefined, loadSyncedData:async()=> 'en', persistDataSynced:async()=>{throw new Error('storage unavailable')}};
    vm.runInNewContext(script,{document:{documentElement:{},getElementById:el,querySelectorAll:()=>[]},PluginAPI:missingDay,Date,Map,Set,Number,String,Math,Object,Array});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(el('error').textContent,/Day context is unavailable/);
    el('language').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(el('storage-status').hidden,false);
    assert.match(el('storage-status').textContent,/无法同步/);
    console.log('Dashboard aggregation, language, and synced storage checks passed');
  });
});
