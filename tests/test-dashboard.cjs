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
const viewIds=['overview','daily','weekly','ranking','completed','project-share','tag-share','cumulative','comparison','footprints','journey','discoveries','detail','achievements','records'];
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
  assert.equal(get('total').textContent,'4 小时 ');
  get('language').onclick();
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
  assert.match(get('achievements').innerHTML,/1 \/ 8 已解锁/);
  assert.match(get('achievements').innerHTML,/2026-12-19/);
  assert.equal((get('achievements').innerHTML.match(/<svg viewBox=/g)||[]).length,8);
  for(const id of ['weekday','timeline','task-profile','replay']) assert.doesNotMatch(html,new RegExp('data-view=\"'+id+'\"'));
  assert.match(get('personal-records').innerHTML,/2026-12-19/);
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
    assert.equal(api.saved.filter(x=>x[1]==='saved-views').length,2);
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
    const more = new Map();
    const m = id=>{if(!more.has(id))more.set(id,new Element(id));return more.get(id)};
    m('range').value='84';
    const special={...api,loadSyncedData:async key=>key==='saved-views'?JSON.stringify([{name:'Custom',range:'custom',start:'2026-12-01',end:'2026-12-19',project:'p',tag:''}]):null,getTasks:async()=>[
      t('long',{timeSpentOnDay:{'2026-11-01':5*3600000,'2026-12-19':5*3600000}}),
      t('untracked',{isDone:true,doneOn:new Date(2026,11,19,12).getTime()}),
      t('short',{isDone:true,doneOn:new Date(2026,11,19,12).getTime(),timeSpentOnDay:{'2026-12-19':14*60000}}),
      ...[15,30,60,120].map(minutes=>t('boundary'+minutes,{isDone:true,doneOn:new Date(2026,11,19,12).getTime(),timeSpentOnDay:{'2026-12-19':minutes*60000}}))
    ],getArchivedTasks:async()=>[]};
    vm.runInNewContext(script,{document:{documentElement:{},getElementById:m,querySelectorAll:()=>[]},PluginAPI:special,Date,Map,Set,Number,String,Math,Object,Array});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(m('saved-select').innerHTML,/Custom/);
    m('saved-select').value='0'; m('saved-apply').onclick();
    assert.equal(m('range').value,'custom');
    assert.equal(m('start').value,'2026-12-01');
    assert.match(m('achievements').innerHTML,/2026-12-19/);
    m('footprints').handlers.click({target:{closest:()=>({dataset:{project:'p'}})}});
    assert.match(m('journey').innerHTML,/最长记录间隔：48 天/);
    const failed = new Map();
    const f=id=>{if(!failed.has(id))failed.set(id,new Element(id));return failed.get(id)};
    f('range').value='7';
    const failStore={...api,loadSyncedData:async()=>null,persistDataSynced:async()=>{throw Error('sync failed')}};
    vm.runInNewContext(script,{document:{documentElement:{},getElementById:f,querySelectorAll:()=>[]},PluginAPI:failStore,Date,Map,Set,Number,String,Math,Object,Array});
    await new Promise(resolve=>setImmediate(resolve));
    f('saved-name').value='Not saved';
    await f('saved-save').onclick();
    assert.match(f('saved-message').textContent,/保存失败/);
    assert.doesNotMatch(f('saved-select').innerHTML,/Not saved/);
    f('range').value='custom';f('start').value='2026-02-30';f('end').value='2026-02-30';
    await f('saved-save').onclick();
    assert.match(f('saved-message').textContent,/有效的日期范围/);
    console.log('Dashboard aggregation, language, and synced storage checks passed');
  });
});
