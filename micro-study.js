let microCache=null,microCurrent=null;
function microRecord(){return state.micro||(state.micro={daily:{},results:{},drafts:{},choices:{},salt:Math.random().toString(36).slice(2)});}
function microDate(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function sprintDay(date=microDate()){return Math.max(1,Math.min(12,Math.floor((Date.parse(date+'T00:00:00+08:00')-Date.parse('2026-11-30T00:00:00+08:00'))/86400000)+1));}
function microShuffle(items,seed){let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619);const out=[...items];for(let i=out.length-1;i>0;i--){h^=h<<13;h^=h>>>17;h^=h<<5;const j=(h>>>0)%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
function microExcerpt(text,needle='',limit=95){
 const sentences=String(text).replace(/\n/g,' ').match(/[^.!?]+[.!?]*/g)||[String(text)];
 const keys=new Set(needle.toLowerCase().match(/[a-z]{4,}/g)||[]);
 let best=0,score=-1;sentences.forEach((s,i)=>{const hits=(s.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(w=>keys.has(w)).length;if(hits>score){score=hits;best=i;}});
 const selected=[sentences[best]||''];if(best>0)selected.unshift(sentences[best-1]);if(best+1<sentences.length)selected.push(sentences[best+1]);
 let result=selected.join(' ').trim();if(result.split(/\s+/).length>limit)result=(sentences[best]||result).trim();
 if(result.split(/\s+/).length>limit){const words=result.split(/\s+/),at=Math.max(0,words.findIndex(w=>keys.has(w.toLowerCase().replace(/[^a-z]/g,'')))-20);result=(at?'… ':'')+words.slice(at,at+limit).join(' ')+(at+limit<words.length?' …':'');}
 return result;
}
function microBuildPool(){
 if(microCache)return microCache;
 const out=[],first={id:'cet4-2026-06-1',title:'2026年6月 · 第1套',bank:set2026Bank,texts:set2026Texts,groups:set2026Groups,questions:set2026Questions,writing:set2026Writing,translation:set2026Translation};
 const addObjective=(paper,g,q,full,options,extra={})=>{
  let context=microExcerpt(full,q.evidence||'',105),correct=q.key.charCodeAt(0)-65,labels=options.map((text,index)=>({text,index}));
  if(g.category==='cloze'){
   const target='__'+q.n+'__';let filled=full.replace(/__(\d+)__/g,(whole,n)=>Number(n)===q.n?target:(paper.bank[(paper.questions.find(x=>x.n===Number(n))?.key||'').charCodeAt(0)-65]||'_____'));
   const at=filled.indexOf(target);if(at<0)return;
   const before=filled.slice(0,at).split(/\s+/).slice(-24).join(' '),after=filled.slice(at+target.length).split(/\s+/).slice(0,26).join(' ');context=(at>before.length?'… ':'')+before+' _____ '+after+' …';
   labels=[labels[correct],...microShuffle(labels.filter(x=>x.index!==correct),paper.id+q.n).slice(0,3)];
  }
  if(g.category==='match'){
   const paras=full.split(/\n(?=[A-O][)）.])/).filter(s=>s.trim());const decoy=paras.find(s=>!s.trim().startsWith(q.key+')')&&!s.trim().startsWith(q.key+'.')&&!s.includes(q.evidence))||'This paragraph introduces a different topic.';
   const snippets=microShuffle([{text:q.evidence,index:0},{text:microExcerpt(decoy,'',65),index:1}],paper.id+q.n);context=snippets.map((s,i)=>String.fromCharCode(65+i)+') '+s.text).join('\n\n');correct=snippets.findIndex(s=>s.index===0);labels=snippets.map((_,i)=>({text:'段落 '+String.fromCharCode(65+i),index:i}));
  }
  if(!labels[0]||correct<0)return;
  out.push({id:'slice:'+paper.id+':'+q.n,category:g.category,title:g.category==='cloze'?'只练一个空':g.category==='match'?'两段定位小练':q.stem,prompt:g.category==='cloze'?'先判断词性，再选最适合空格的一词。':q.stem,context,full,options:microShuffle(labels,paper.id+':options:'+q.n),correct,why:q.why,evidence:q.evidence,tip:g.tip,words:g.words||[],paper:paper.title,source:'原题切片 · 缩减上下文或词库，不计模拟成绩',minutes:2,bank:g.category==='cloze'?paper.bank:null,...extra});
 };
 for(const paper of [first,...importedPapers]){
  for(const g of paper.groups)if(g.nums.length)for(const n of g.nums){const q=paper.questions.find(x=>x.n===n);if(!q)continue;
   const options=g.category==='cloze'?paper.bank:g.category==='match'?(paper.paragraphs||[]):q.options||[];
   const bodyIndex=paper.id===first.id?({'passage-1':6,'passage-2':7,'passage-3':8}[g.id]):null;
   addObjective(paper,g,q,paper.texts[g.text]||q.evidence||'',options,{audio:g.audio||(bodyIndex?'https://justlisten.cn/audio/cet4_2026_06_1/'+bodyIndex+'.mp3':null)});
  }
  const original=paper.writing?.prompt;if(original)microWritingParts.forEach((part,i)=>out.push({id:'essay:'+paper.id+':'+i,category:'writing',title:part.name+' · 原作文拆练',prompt:part.prompt,context:original.split(/You should write|You are required|at least 120/i)[0].trim()||original,full:original,source:'原作文题拆成句子训练 · 不要求写完整作文',paper:paper.title,part:i,tip:part.hint,pattern:part.pattern,words:paper.groups.find(g=>g.category==='writing')?.words||[],minutes:2,model:paper.writing.reference||null}));
  const originalTranslation=paper.translation?.prompt||'';const clauses=(originalTranslation.match(/[^。！？]+[。！？]?/g)||[]).filter(s=>(s.match(/[\u4e00-\u9fff]/g)||[]).length>=5);
  clauses.slice(0,5).forEach((clause,i)=>out.push({id:'translate:'+paper.id+':'+i,category:'translation',title:'原题译一句',prompt:'先保留主干和关键信息，只翻译这一句。',context:clause.trim(),full:originalTranslation,paper:paper.title,source:'原翻译题拆句 · 不要求翻译整段',tip:'先找主语和动词；专有名词可以暂作标记，最后检查时态、数和主要信息。',words:paper.groups.find(g=>g.category==='translation')?.words||[],minutes:2,model:paper.translation.reference||null}));
 }
 for(const [kind,data] of [['news',news2026],['conversation',dialogue2026]])data.groups.forEach((g,i)=>g.nums.forEach(n=>{const q=data.questions.find(x=>x.n===n);if(q)addObjective(first,{...g,category:kind},q,g.excerpt,q.options,{audio:'https://justlisten.cn/audio/cet4_2026_06_1/'+(kind==='news'?i+1:i<2?4:5)+'.mp3'});}));
 microThemes.forEach((theme,t)=>{const words=theme[7].split(';').map(s=>s.split(':'));for(let part=0;part<3;part++){
  out.push({id:'created:write:'+t+':'+part,category:'writing',title:theme[0]+' · '+microWritingParts[part].name,prompt:'围绕“'+theme[0]+'”，'+microWritingParts[part].prompt,context:theme[1+part],source:'AI编写方法小题 · 非真题',paper:'原创方法练习',part,tip:microWritingParts[part].hint,pattern:microWritingParts[part].pattern,model:theme[4+part],words,minutes:2});
  out.push({id:'created:translate:'+t+':'+part,category:'translation',title:theme[0]+' · 译一句',prompt:'把这一句译成英语，先写主干，再检查搭配。',context:theme[1+part],source:'AI编写方法小题 · 非真题',paper:'原创方法练习',tip:'参考表达不唯一，比较主干、信息是否完整，留意动词和搭配。',model:theme[4+part],words,minutes:2});
 }});
 return microCache=out;
}
function microToday(){
 const r=microRecord(),date=microDate();if(r.daily[date])return r.daily[date];
 const categories=['cloze',['news','reading','conversation','match','passage','reading'][(sprintDay(date)-1)%6],'writing','translation'];
 const chosen=[],papers=new Set();for(const category of categories){let pool=microBuildPool().filter(t=>t.category===category&&!r.results[t.id]);if(!pool.length)pool=microBuildPool().filter(t=>t.category===category);const other=pool.filter(t=>!papers.has(t.paper));if(other.length)pool=other;const task=microShuffle(pool,date+r.salt+category)[0];if(task){chosen.push(task.id);papers.add(task.paper);}}
 const words=[];for(const id of chosen){for(const pair of microBuildPool().find(t=>t.id===id).words||[])if(!words.some(w=>w[0]===pair[0]))words.push(pair);}
 r.daily[date]={ids:chosen,words:words.slice(0,3),createdAt:new Date().toISOString()};save();return r.daily[date];
}
function microTodayCard(){const today=microToday(),r=microRecord(),tasks=today.ids.map(id=>microBuildPool().find(t=>t.id===id)).filter(Boolean),done=tasks.filter(t=>r.results[t.id]?.reflected).length,next=tasks.find(t=>!r.results[t.id]?.reflected);return `<section class="panel home-next"><span class="eyebrow">12天冲刺 · 第 ${sprintDay()} 天 · ${microDate()}</span><h2>${sprintFocus[sprintDay()-1]}</h2><p class="small muted">每天 4 小题，每题约 1～2 分钟；加一组词汇回顾，约 8～10 分钟。可拆开完成，不倒计时催促。</p><p><strong>${done+(today.vocabReviewed?1:0)} / ${tasks.length+1} 已完成</strong></p><button class="primary" data-micro-open="${next?.id||tasks[0]?.id}">${next?'开始今天一小题':'今日任务已完成 · 回看'}</button><div class="micro-today-list">${tasks.map(t=>`<button class="toggle" data-micro-open="${t.id}">${r.results[t.id]?.reflected?'✓ ':''}${set2026Categories.find(c=>c[0]===t.category)?.[1]} · ${t.minutes}分钟</button>`).join('')}</div><button class="secondary" data-daily-words>${today.vocabReviewed?'✓ ':''}今日3词 · 约1～2分钟</button><button class="toggle" data-vocab>有生词？查一下</button><button class="toggle" data-sprint-plan>看12天安排</button><button class="toggle" id="sound">${state.sound?'♫ 方便听声音':'Aa 文字优先'}</button></section>`;}
function microScore(task,text,checks=[]){
 const words=text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)||[];
 const length=words.length>=5&&words.length<=45,mechanics=/^[A-Z]/.test(text.trim())&&/[.!?]["']?$/.test(text.trim()),english=words.length>=5&&!/[\u4e00-\u9fff]/.test(text);
 let goal=english;if(task.category==='writing'&&task.part===1)goal=/\b(because|since|as|reason|due to|helps?|allows?|enables?)\b/i.test(text);if(task.category==='writing'&&task.part===2)goal=/\b(for example|for instance|such as|including)\b/i.test(text);
 const dimensions=[['篇幅适合句子训练',length,20,'建议约5～45词；原题完整作文仍要求120～180词。'],['首字母与句末标点',mechanics,20,'检查句首大写和句末标点；这项不代表语法正确。'],[task.category==='writing'?'目标表达线索':'英文主干尝试',goal,20,'只检测结构信号，不能自动理解观点、翻译准确性或判定语法。'],['内容贴合题目（你的自查）',!!checks[0],20,'由你对照题目确认，不由程序判定。'],['主干和关键信息（你的自查）',!!checks[1],20,'由你对照参考或原题核查；没有唯一表达。']];
 return {score:dimensions.reduce((n,d)=>n+(d[1]?d[2]:0),0),dimensions,words:words.length};
}
function openMicro(id){const task=microBuildPool().find(t=>t.id===id);if(!task)return;stop2026Views();bankStop();microCurrent=id;const r=microRecord(),result=r.results[id],draft=r.drafts[id]||'',selected=r.choices[id];
 const type=set2026Categories.find(c=>c[0]===task.category)?.[1]||'小题';
 $('#main').classList.remove('is-home');$('#main').innerHTML=`<div class="topline"><button class="back" data-micro-home>← 回小窝</button><span class="pill">${type} · 约 ${task.minutes} 分钟</span></div><h1>${escapeHTML(task.title)}</h1><p class="small muted">${escapeHTML(task.paper)} · ${escapeHTML(task.source)}</p><div class="micro-workspace"><section class="panel"><h2>这一题就够了</h2><p>${escapeHTML(task.prompt)}</p>${task.audio?`<details><summary>听原题这一段（需联网，可暂停分次听）</summary><audio controls preload="none" src="${task.audio}"></audio><p class="small muted">下面是文字片段。想练真实听辨时先听，文字练习不计听力模拟成绩。</p></details>`:''}<div class="reading micro-context">${escapeHTML(task.context)}</div>${task.full&&task.full!==task.context?`<details><summary>${task.category==='writing'?'原作文题要求':'需要更多上下文？展开原材料'}</summary><div class="reading">${escapeHTML(task.full)}</div></details>`:''}${task.bank?`<details><summary>原题15词词库（本题默认只练4选1）</summary><p>${task.bank.map(escapeHTML).join(' · ')}</p></details>`:''}<button class="secondary" data-vocab>有生词？查一下</button></section><section class="panel"><h2>${task.options?'选一个，再看依据':'先写一句自己的版本'}</h2>${task.options?`<div class="options">${task.options.map(o=>`<button class="option ${selected===o.index?'selected':''}" data-micro-choice="${o.index}" aria-pressed="${selected===o.index}" ${result?'disabled':''}>${escapeHTML(o.text)}</button>`).join('')}</div>`:`<textarea id="micro-draft" aria-label="这一句英文" placeholder="写1～2句话即可，自动保存。">${escapeHTML(draft)}</textarea><p class="small muted" id="micro-count">${microScore(task,draft).words} 词 · 只练这一句，不要求整篇</p><label><input type="checkbox" id="micro-check-0"> 我核对了观点或译文是否贴合题目</label><label><input type="checkbox" id="micro-check-1"> 我核对了主语、动词和关键信息</label>`}<button class="primary" id="micro-submit">${result?'再看反馈':task.options?'确认，看看依据':'看看训练反馈与参考'}</button><div id="micro-feedback">${result?microFeedback(task,result):''}</div></section></div>`;
 document.querySelectorAll('[data-micro-choice]').forEach(b=>b.onclick=()=>{r.choices[id]=Number(b.dataset.microChoice);save();document.querySelectorAll('[data-micro-choice]').forEach(el=>{const on=Number(el.dataset.microChoice)===r.choices[id];el.classList.toggle('selected',on);el.setAttribute('aria-pressed',on);});});
 const area=$('#micro-draft');if(area)area.oninput=()=>{r.drafts[id]=area.value;save();$('#micro-count').textContent=microScore(task,area.value).words+' 词 · 草稿已保存';};
 $('#micro-submit').onclick=()=>{
  if(task.options&&r.choices[id]===undefined){toast('先选一个答案。');return;}if(!task.options&&!r.drafts[id]?.trim()){toast('先写一点自己的英文，再看参考。');return;}
  const old=r.results[id],checks=[0,1].map(i=>!!$('#micro-check-'+i)?.checked);
  const outcome=task.options?{correct:r.choices[id]===task.correct,choice:r.choices[id]}:microScore(task,r.drafts[id],checks);
  r.results[id]={...outcome,reflected:!!old?.reflected,time:new Date().toISOString()};save();$('#micro-feedback').innerHTML=microFeedback(task,r.results[id]);bindMicroFeedback(task);
  if(!old)toast('先看依据，再确认复盘；完成后记录成长。');
 };
 bindMicro();bindVocab();if(result)bindMicroFeedback(task);window.scrollTo(0,0);
}
function microFeedback(task,result){return `<section class="feedback"><h3>${task.options?(result.correct?'这次选对了':'看看依据，再认识一次'):'结构训练分 '+result.score+' / 100'}</h3>${task.options?`<p>参考：${escapeHTML(task.options.find(o=>o.index===task.correct)?.text||'')}</p><blockquote>${escapeHTML(task.evidence||'')}</blockquote><p>${escapeHTML(task.why||'')}</p>`:`<p class="small muted">规则训练反馈，不是AI评分或四级预测分。60分来自形式与结构信号，40分来自你的内容自查；不自动判断语义、语法和翻译准确性。</p><details><summary>分项依据</summary>${result.dimensions.map(d=>`<p>${d[1]?'✓':'○'} ${escapeHTML(d[0])}：${d[1]?d[2]:0}/${d[2]}<br><small>${escapeHTML(d[3])}</small></p>`).join('')}</details>${task.model?`<details><summary>写过之后，再比较参考表达</summary><p class="reading">${escapeHTML(task.model)}</p><p class="small muted">不是唯一正确表达；原作文参考可能是全文，只需比较本次句子的写法。</p></details>`:''}`}<p><strong>这题带走的方法：</strong>${escapeHTML(task.tip||'先找依据，再比较选项。')}</p><div class="micro-words">${task.words.slice(0,3).map(([w,m])=>`<button class="secondary" data-word-add="${escapeHTML(w)}" data-word-meaning="${escapeHTML(m)}">＋ ${escapeHTML(w)} · ${escapeHTML(m)}</button>`).join('')}</div><p class="small muted">点一个不熟的词，放进生词积累。</p><label><input id="micro-reflected" type="checkbox" ${result.reflected?'checked':''}> 我已看过依据或参考，能说出一点收获</label><div class="actions"><button class="primary" id="micro-finish">${result.reflected?'收好，回今日任务':'完成这题复盘 · +5 XP'}</button><button class="secondary" data-micro-random="${task.category}">随机换一题</button></div></section>`;}
function bindMicroFeedback(task){bindVocab();bindMicro();$('#micro-finish').onclick=()=>{if(!$('#micro-reflected').checked){toast('先回看依据或参考，再确认复盘。');return;}const result=microRecord().results[task.id];if(!result.reflected){result.reflected=true;state.xp=(state.xp||0)+5;state.energy=(state.energy||0)+.5;save();}page='home';render();};}
function sprintPlanPage(){return `<button class="back" data-micro-home>← 回小窝</button><h1>12天，一点点推进</h1><p>11月30日～12月11日，面向12月12日考试。每天4个短题＋一组词汇回顾，可拆开做。时间是建议，超时不会扣分；忙时先完成一题也可以。</p><div class="sprint-grid">${sprintFocus.map((focus,i)=>`<article class="panel"><span class="pill">第 ${i+1} 天</span><h2>${focus}</h2><p>单空选词 · 阅读/听力轮换 · 作文一句 · 翻译一句</p><p class="small muted">最后一天以回顾已有方法与词汇为主，不追赶积压任务。</p></article>`).join('')}</div>`;}
function bindMicro(){
 const sound=document.querySelector('#sound');if(sound)sound.onclick=()=>{state.sound=!state.sound;save();render();};
 document.querySelectorAll('[data-micro-open]').forEach(b=>b.onclick=()=>openMicro(b.dataset.microOpen));
 document.querySelectorAll('[data-micro-home]').forEach(b=>b.onclick=()=>{page='home';render();});
 document.querySelectorAll('[data-daily-words]').forEach(b=>b.onclick=()=>openDailyWords());
 document.querySelectorAll('[data-sprint-plan]').forEach(b=>b.onclick=()=>{page='sprint';render();});
 document.querySelectorAll('[data-micro-random]').forEach(b=>b.onclick=()=>{let pool=microBuildPool().filter(t=>t.category===b.dataset.microRandom&&t.id!==microCurrent&&!microRecord().results[t.id]?.reflected);if(!pool.length)pool=microBuildPool().filter(t=>t.category===b.dataset.microRandom&&t.id!==microCurrent);const t=pool[Math.floor(Math.random()*pool.length)];if(t)openMicro(t.id);});
}

function openDailyWords(){
 const daily=microToday(),words=daily.words||microThemes[sprintDay()-1][7].split(';').slice(0,3).map(s=>s.split(':'));
 $('#main').classList.remove('is-home');$('#main').innerHTML=`<button class="back" data-micro-home>← 回今日任务</button><h1>今天认识这三个词</h1><p>先试着说出意思，再点开。没记住的词可以收藏，之后会安排回顾。</p>${words.map(([w,m])=>`<details class="panel"><summary><strong>${escapeHTML(w)}</strong></summary><p>${escapeHTML(m)}</p><button class="secondary" data-word-add="${escapeHTML(w)}" data-word-meaning="${escapeHTML(m)}">加入生词积累</button><button class="toggle" data-vocab-word="${escapeHTML(w)}">查词 / 发音</button></details>`).join('')}<label><input type="checkbox" id="daily-vocab-check"> 我已经尝试回想并核对这三个词</label><button class="primary" id="daily-vocab-finish">${daily.vocabReviewed?'收好，回小窝':'完成今日词汇回顾 · +5 XP'}</button>`;
 $('#daily-vocab-finish').onclick=()=>{if(!$('#daily-vocab-check').checked){toast('先尝试回想，再核对词义。');return;}if(!daily.vocabReviewed){daily.vocabReviewed=true;state.xp=(state.xp||0)+5;state.energy=(state.energy||0)+.5;save();}page='home';render();};bindMicro();bindVocab();window.scrollTo(0,0);
}
