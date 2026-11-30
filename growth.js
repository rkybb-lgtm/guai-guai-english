function initGrowth(){
 const valid=tasks.filter(t=>state.done.includes(t.id)).length;
 // The original prototype gave one energy per distinct task. Preserve those records.
 if(!Number.isFinite(state.xp))state.xp=valid*10;
 state.xp=Math.max(valid*10,Math.max(0,Math.floor(state.xp)));
 save();
}
function growthInfo(){const xp=state.xp||0,p=state.companion;const start=p?p.bornXp:0;const next=!p?{at:30,reward:'随机孵化一位幼年伙伴'}:p.look.form===2?{at:p.adultAt,reward:'随机长成软萌成年或神话成年'}:null;return {xp,level:Math.floor(xp/30)+1,name:p?fixedChoices.form[p.look.form]:'等待孵化',start,next,progress:next?Math.min(100,(xp-start)/(next.at-start)*100):100};}
function growthHome(){
 const g=growthInfo(),pet=state.companion,next=studyNext(studyEntries());
 return `<section class="pet-dashboard home-compact"><div class="pet-welcome"><span class="eyebrow">我的小窝</span><span class="pill">${g.name} · Lv.${g.level}</span></div><div class="pet-scene"><span class="pet-speech">陪你学一点 ♡</span><div class="scene-pet">${art(pet?'monster':'egg')}</div><div class="pet-nameplate"><strong>${pet?fixedChoices.creature[pet.look.creature]:'未知萌怪蛋'}</strong>${pet?'<small>'+petPersonalities[pet.personality].name+' · 点我聊聊</small>':''}</div></div><div class="progress growth-progress" role="progressbar" aria-label="宠物成长进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g.progress}"><span style="width:${g.progress}%"></span></div><p class="small muted">${g.next?`距${pet?'成年':'孵化'}还差 ${g.next.at-g.xp} XP`:'已成年 ♡'}</p></section>${microTodayCard()}<div class="home-footprint"><div><strong>学习足迹</strong><p class="small muted">${g.xp} XP · ${state.done.length} 次探索</p></div><button class="secondary" data-study-history>查看记录</button></div>`;
}
function learningHub(){return `<h1>今天想学什么？</h1>${microTodayCard()}<div class="actions"><button class="secondary" data-vocabulary-page>生词积累</button><button class="secondary" data-sprint-plan>12天任务安排</button></div>${learningCoverage()}<button class="secondary" data-adventure>✦ 未名群岛 · 随机冒险</button><p class="muted">选一个，学一点。</p><details class="panel"><summary><strong>按题型练 · 萌怪群岛</strong><p class="small muted">八种题型的方法入门</p></summary>${renderMap()}</details><details class="panel"><summary><strong>整套真题 · 分关练习</strong><p class="small muted">按年份和套卷选择，随时接着学</p></summary>${examLibrary()}</details><details class="panel"><summary><strong>快速方法练习</strong><p class="small muted">选一题，约 3～5 分钟</p></summary><div class="grid">${tasks.map(card).join('')}</div></details>`;}
