const learningCategoryOrder=['news','conversation','passage','cloze','match','reading','writing','translation'];
function learningMinutes(category){return {news:'约 3～5 分钟',conversation:'约 4～6 分钟',passage:'约 5～8 分钟',cloze:'约 6～10 分钟',match:'约 8～12 分钟',reading:'约 8～12 分钟',writing:'约 20～30 分钟',translation:'约 10～15 分钟'}[category]||'可分次完成';}
function learningRecommend(entries){
 if(!entries.length)return null;
 const recentFirst=(a,b)=>(Date.parse(b.time)||0)-(Date.parse(a.time)||0);
 const ongoing=entries.filter(e=>e.started&&!e.result).sort(recentFirst)[0];if(ongoing)return ongoing;
 const pending=entries.filter(e=>e.result&&!e.reflected).sort(recentFirst)[0];if(pending)return pending;
 const available=entries.filter(e=>!e.started&&(state.sound||!['news','conversation','passage'].includes(e.category)));
 if(!available.length)return entries.filter(e=>e.result).sort((a,b)=>(Date.parse(a.time)||0)-(Date.parse(b.time)||0))[0]||entries[0];
 const categories=learningCategoryOrder.map(category=>{
  const done=entries.filter(e=>e.category===category&&e.reflected),scored=done.filter(e=>Number.isFinite(e.result?.correct)&&e.result.total>0);
  const total=scored.reduce((n,e)=>n+e.result.total,0),errors=scored.reduce((n,e)=>n+e.result.total-e.result.correct,0);
  const latest=Math.max(0,...done.map(e=>Date.parse(e.time)||0));
  return {category,done:done.length,errorRate:total?errors/total:0,latest};
 }).filter(c=>available.some(e=>e.category===c.category));
 // First cover every type. Then balance practice count, using errors as a tie-breaker.
 categories.sort((a,b)=>a.done-b.done||b.errorRate-a.errorRate||a.latest-b.latest||learningCategoryOrder.indexOf(a.category)-learningCategoryOrder.indexOf(b.category));
 return available.find(e=>e.category===categories[0].category)||available[0];
}
function learningReason(entry){
 if(entry.started)return entry.result&&!entry.reflected?'先完成上次的复盘':'接着上次的位置，不必重做';
 const completed=studyEntries().filter(e=>e.category===entry.category&&e.reflected).length;
 return completed?'轮换题型，兼顾练习次数与已有错题情况':'补上一个尚未复盘过的题型';
}
function learningCoverage(){
 const entries=studyEntries();
 return `<details class="panel"><summary>八种题型 · 看看练习分布</summary><p class="small muted">按已复盘小关统计；练过不等于掌握，文字精练不当作听力水平。</p><div class="coverage-grid">${learningCategoryOrder.map(category=>{const rows=entries.filter(e=>e.category===category),done=rows.filter(e=>e.reflected).length,name=set2026Categories.find(c=>c[0]===category)?.[1]||category;return `<div><strong>${name}</strong><span>${done} / ${rows.length} 关</span></div>`;}).join('')}</div></details>`;
}
function learningReviewCards(){
 const cards=[];
 for(const entry of studyEntries().filter(e=>e.result||e.reflected)){
  for(const [word,meaning] of entry.words)cards.push({id:entry.key+':word:'+word.toLowerCase(),kind:'word',unit:entry.key,label:word,answer:meaning,source:entry.title});
  for(const {q,answer} of studyFinishQuestions(entry))if(answer&&answer!==q.key)cards.push({id:entry.key+':question:'+q.n,kind:'question',unit:entry.key,label:'第 '+q.n+' 题：'+q.stem,answer:'参考 '+q.key+' · '+(q.options?.[q.key.charCodeAt(0)-65]||'')+'\n'+(q.evidence||'')+'\n'+(q.why||''),source:entry.title});
 }
 for(const entry of Object.values(state.vocabulary||{}))cards.push({id:'vocabulary:'+entry.word,kind:'word',unit:null,label:entry.word,answer:entry.meaning,source:entry.source});
 if(typeof townTaskPool==='function')for(const [id,result] of Object.entries(state.micro?.results||{})){const task=townTaskPool().find(t=>t.id===id);if(task?.options&&result.correct===false)cards.push({id:'short:'+id,kind:'question',unit:null,label:task.prompt,answer:(task.options.find(o=>o.index===task.correct)?.text||'')+'\n'+(task.why||''),source:task.paper});}
 return cards;
}
function dueLearningCards(now=Date.now()){
 return learningReviewCards().filter(card=>!state.learningReview?.[card.id]||state.learningReview[card.id].due<=now).sort((a,b)=>(a.kind==='question'?-1:0)-(b.kind==='question'?-1:0)||(state.learningReview?.[a.id]?.due||0)-(state.learningReview?.[b.id]?.due||0));
}
function recordLearningRecall(id,rating,now=Date.now()){
 if(!['again','hard','good'].includes(rating)||!learningReviewCards().some(c=>c.id===id))return;
 state.learningReview??={};const previous=state.learningReview[id],level=rating==='good'?Math.min(4,(previous?.level||0)+1):0;
 const delay=rating==='again'?10*60*1000:rating==='hard'?86400000:[1,1,3,7,14][level]*86400000;
 state.learningReview[id]={level,due:now+delay,last:now,rating};save();
}
function learningReviewPanel(){
 const due=dueLearningCards();return `<section class="panel" id="recall-panel"><h2>今天先复习一点</h2><p class="small muted">${due.length?'有 '+due.length+' 张到期卡片，每次先做最多 6 张。先回想，再揭晓，按真实感觉选择。':'暂时没有到期卡片。学完小关后，生词与错题会来到这里。'}</p><div id="recall-card"></div>${due.length?'<button class="primary" id="recall-start">开始复习 · 约 2～3 分钟</button>':''}<p class="small muted">这是按你的自评安排回顾，不自动判断“已掌握”，也不重复发放经验。</p></section>`;
}
function bindLearningReview(){
 const start=document.querySelector('#recall-start');if(!start)return;
 start.onclick=()=>{
  start.hidden=true;const queue=dueLearningCards().slice(0,6);let index=0;
  const box=document.querySelector('#recall-card');
  const draw=()=>{
   const card=queue[index];if(!card){box.innerHTML='<p>这组复习完成。今天到这里也很好。</p>';return;}
   box.innerHTML=`<span class="pill">${index+1} / ${queue.length} · ${card.kind==='word'?'生词回想':'错题回想'}</span><h3>${escapeHTML(card.label)}</h3><p class="small muted">来自 ${escapeHTML(card.source)}</p><button class="secondary" id="recall-reveal">想好了，看看答案</button><div id="recall-answer"></div>`;
   box.querySelector('#recall-reveal').onclick=e=>{
    e.currentTarget.hidden=true;box.querySelector('#recall-answer').innerHTML=`<p class="recall-answer">${escapeHTML(card.answer)}</p><div class="actions"><button class="secondary" data-recall="again">没想起来</button><button class="secondary" data-recall="hard">有点模糊</button><button class="primary" data-recall="good">想起来了</button></div>${card.unit?'<button class="toggle" data-recall-source>回看原题</button>':''}`;
    box.querySelectorAll('[data-recall]').forEach(b=>b.onclick=()=>{recordLearningRecall(card.id,b.dataset.recall);index++;draw();});
    const source=box.querySelector('[data-recall-source]');if(source)source.onclick=()=>openStudyEntry(card.unit);
   };
  };draw();
 };
}
