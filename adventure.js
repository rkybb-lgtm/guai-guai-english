function adventureState(){return state.adventure||(state.adventure={version:1,active:null,completed:[],seals:[]});}
function adventureStart(regionId){
 const a=adventureState(),region=adventureRegions.find(r=>r.id===regionId);
 const position=adventureRegions.indexOf(region);
 if(!state.companion||a.active||!region||position>0&&!a.seals.includes(adventureRegions[position-1].id))return false;
 const pool=adventureEvents.map((e,i)=>({e,i})).filter(({e,i})=>e[0]===regionId&&!a.completed.some(c=>c.event===i));
 if(!pool.length)return false;
 const chosen=pool[Math.floor(Math.random()*pool.length)];
 a.lastCompleted=null;
 a.active={event:chosen.i,step:0,choices:[],checkpoint:state.xp||0,startedAt:new Date().toISOString()};
 save();return true;
}
function adventurePick(choice){
 const active=adventureState().active;if(!active||![0,1].includes(choice)||active.choices[active.step]!==undefined)return;
 active.choices[active.step]=choice;save();
}
function adventureAdvance(){
 const a=adventureState(),active=a.active;
 if(!active||active.choices[active.step]===undefined||(state.xp||0)-active.checkpoint<10)return false;
 if(active.step<2){active.step++;active.checkpoint=state.xp||0;save();return true;}
 const event=adventureEvents[active.event];
 a.completed.push({...active,finishedAt:new Date().toISOString()});a.lastCompleted=a.completed.length-1;
 if(!a.seals.includes(event[0]))a.seals.push(event[0]);a.active=null;save();return true;
}
function adventureStudyTarget(category){
 const entries=studyEntries(),compatible=entries.filter(e=>e.category===category);
 return studyNext(compatible.length?compatible:entries);
}
function adventureChoices(active){
 const event=adventureEvents[active.event];
 return active.step===0?['先仔细观察','先问问当地人']:active.step===1?['整理已知线索','和伙伴讨论一下']:[event[6],event[7]];
}
function adventureEcho(active){
 const choice=active.choices[active.step];if(choice===undefined)return '';
 const echoes=[['你们先留意现场的细节，把看见的事情和自己的猜测分别记下。','你们请当地人把经过讲完整，再核对手里的记录。'],['你们把零散线索按顺序放好，暂时不急着下结论。','你们交换了不同的看法，决定先找依据，再作判断。']];
 return active.step<2?echoes[active.step][choice]:'你们决定：'+adventureChoices(active)[choice]+'。这份选择会留在旅途记录里。';
}
function adventurePage(){
 const a=adventureState(),active=a.active;
 const lore=`<details class="panel"><summary>未名群岛 · 我们为什么出发？</summary><p>群岛上的伙伴从故事种子中诞生。它们长得各不相同，也带着自己的性格。岛与岛之间原本有一条回声航路，靠居民彼此理解、回应和往来维持。</p><p>后来，记录渐渐散落，误会没有及时解释，航路就安静了下来。你接手旧孵化小屋，发现一封没有署名的信：“如果灯塔再次亮起，请替我看看海的另一边。”</p><p>你和伙伴从灯塔出发，寻找灯火、叶纹、信羽、水环四枚航路印记。学会一点新的表达，就多一点理解线索的能力。这里没有倒计时，离开几天，朋友们也不会受到惩罚。</p></details>`;
 let scene='';
 if(active){
  const event=adventureEvents[active.event],region=adventureRegions.find(r=>r.id===event[0]),selected=active.choices[active.step],ready=(state.xp||0)-active.checkpoint>=10;
  const target=adventureStudyTarget(region.category);
  scene=`<article class="panel adventure-scene"><span class="pill">${region.name} · ${event[1]} · 第 ${active.step+1} / 3 幕</span><h2>${event[2]}</h2><p class="story-prose">${event[3+active.step]}</p><aside class="story-companion">${adventureVoice[state.companion.personality]}</aside><div class="story-options" role="group" aria-label="这一步怎么做">${adventureChoices(active).map((label,i)=>`<button class="secondary" data-story-choice="${i}" aria-pressed="${selected===i}" ${selected!==undefined?'disabled':''}>${selected===i?'✓ ':''}${label}</button>`).join('')}</div>${selected!==undefined?`<p class="story-prose">${adventureEcho(active)}</p><div class="story-study"><strong>${ready?'学习小关已完成，可以继续故事':'下一段路，学一点再出发'}</strong><p class="small muted">${ready?'这次学习也留下了成长经验。':'首次完成或复盘一个尚未获得奖励的小关，获得 10 XP。原题与剧情分开，听、读、写、译均可推进。'}</p>${ready?`<button class="primary" data-story-next>${active.step===2?'收好这段冒险':'继续下一幕'} ↗</button>`:`<button class="primary" data-story-study="${escapeHTML(target.key)}">去学一小关 ↗</button>`}</div>`:'<p class="small muted">先选择你们的行动，离开后也会记住。</p>'}<p class="small muted">事件已存档，刷新不会重抽。学习后从小窝的冒险入口回来继续。</p></article>`;
 }
 if(!active&&Number.isInteger(a.lastCompleted)&&a.completed[a.lastCompleted]){const last=a.completed[a.lastCompleted],event=adventureEvents[last.event];scene=`<article class="panel"><span class="pill">旅途完成 · 已存档</span><h2>${event[2]}</h2><p class="story-prose">${event[8+last.choices[2]]}</p><p>获得纪念物：<strong>${event[10]}</strong></p><p class="small muted">完整记录已收进下方旅行手账。</p></article>`;}
 const regions=`<div class="adventure-regions">${adventureRegions.map((r,i)=>{const locked=i>0&&!a.seals.includes(adventureRegions[i-1].id),remaining=adventureEvents.filter((e,index)=>e[0]===r.id&&!a.completed.some(c=>c.event===index)).length;return `<article class="panel"><span class="adventure-symbol" aria-hidden="true">${r.icon}</span><h2>${r.name}</h2><p class="muted">${r.intro}</p><p class="small">${a.seals.includes(r.id)?'✦ 已获得'+r.seal+'印记':locked?'完成前一区域后开放':'等待第一次探索'} · ${4-remaining} / 4 事件</p>${!state.companion?'<p class="small muted">孵化伙伴后一起出发。</p>':locked?'<span class="pill">航路尚未连接</span>':active?'<span class="pill">先继续当前冒险</span>':remaining?`<button class="primary" data-story-start="${r.id}">随机遇见一件事 ↗</button>`:'<span class="pill">本区域事件已探索完</span>'}</article>`;}).join('')}</div>`;
 const finale=a.seals.length===4?`<section class="panel"><h2>回声航路，再次相连</h2><p>四枚印记在地图上亮起。灯塔收到森林的消息，邮局的信越过溪谷，两岸第一次把问候送到了同一个地方。原来航路没有等待一句神奇咒语，它等的是有人愿意听完整、说清楚、再确认一次。</p><p>你把新的地图放回孵化小屋。伙伴的名字也写在页边——这不是谁独自完成的旅途。主线第一卷结束了，群岛里的其他事件仍然等你们慢慢遇见。</p></section>`:'';
 const journal=`<details class="panel"><summary>旅行手账 · ${a.completed.length} 段回忆</summary>${a.completed.length?a.completed.map(c=>{const e=adventureEvents[c.event];return `<details class="story-memory"><summary>${e[2]} · ${e[10]}</summary><p>${e[8+c.choices[2]]}</p><p class="small muted">当时的选择：${['先仔细观察','先问问当地人'][c.choices[0]]} → ${['整理已知线索','和伙伴讨论一下'][c.choices[1]]} → ${e[6+c.choices[2]]}</p></details>`;}).join(''):'<p>完成冒险后，结局、选择和纪念物会留在这里。</p>'}</details>`;
 return `<button class="back" data-story-home>← 回小窝</button><div class="topline"><span class="eyebrow">未名群岛</span><span class="pill">航路印记 ${a.seals.length} / 4</span></div><h1>${active?'我们的冒险还在继续':'今天，去哪里看看？'}</h1>${scene}${finale}${active?`<details><summary>看看其他地方</summary>${regions}</details>`:regions}${journal}${lore}`;
}
function bindAdventure(){
 document.querySelectorAll('[data-adventure]').forEach(b=>b.onclick=()=>{page='adventure';render();});
 document.querySelector('[data-story-home]')?.addEventListener('click',()=>{page='home';render();});
 document.querySelectorAll('[data-story-start]').forEach(b=>b.onclick=()=>{if(adventureStart(b.dataset.storyStart))render();});
 document.querySelectorAll('[data-story-choice]').forEach(b=>b.onclick=()=>{adventurePick(Number(b.dataset.storyChoice));render();});
 document.querySelector('[data-story-next]')?.addEventListener('click',()=>{if(adventureAdvance()){render();toast('旅途已记录。');}});
 document.querySelector('[data-story-study]')?.addEventListener('click',e=>openStudyEntry(e.currentTarget.dataset.storyStudy));
}

function validateAdventure(a,companion){
 if(a===undefined)return;
 const fail=()=>{throw Error('冒险记录不完整，未改动当前进度。');};
 if(!a||a.version!==1||!Array.isArray(a.completed)||!Array.isArray(a.seals)||!a.seals.every(id=>adventureRegions.some(r=>r.id===id)))fail();
 const validRun=r=>r&&Number.isInteger(r.event)&&!!adventureEvents[r.event]&&Number.isInteger(r.step)&&r.step>=0&&r.step<=2&&Number.isFinite(r.checkpoint)&&r.checkpoint>=0&&Array.isArray(r.choices)&&r.choices.length<=3&&r.choices.every(x=>x===0||x===1);
 if(a.active&&(!companion||!validRun(a.active)||a.active.choices.length<a.active.step))fail();
 if(!a.completed.every(r=>validRun(r)&&r.step===2&&r.choices.length===3))fail();
 if(new Set(a.completed.map(r=>r.event)).size!==a.completed.length)fail();
 if(a.active&&a.completed.some(r=>r.event===a.active.event))fail();
}
