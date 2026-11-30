let vocabularyCache=null,vocabularyRequest=0;
function vocabularyIndex(){
 if(vocabularyCache)return vocabularyCache;
 const words=new Map();const add=(word,meaning,source)=>{const key=word.toLowerCase().trim();if(key&&!words.has(key))words.set(key,{word,meaning,source});};
 for(const e of studyEntries())for(const [word,meaning] of e.words)add(word,meaning,e.title);
 for(const t of microThemes)for(const pair of t[7].split(';')){const [word,meaning]=pair.split(':');add(word,meaning,'原创句子训练');}
 for(const t of tasks)if(t.word)add(t.word[0],t.word[1],'方法入门');
 return vocabularyCache=words;
}
function vocabularyFind(query){
 const word=query.toLowerCase().trim(),irregular={went:'go',gone:'go',bought:'buy',brought:'bring',children:'child',people:'people',better:'good',worse:'bad',made:'make',took:'take',taken:'take',written:'write',wrote:'write'};
 const candidates=[word,irregular[word],word.replace(/ies$/,'y'),word.replace(/s$/,''),word.replace(/ed$/,''),word.replace(/d$/,''),word.replace(/ing$/,''),word.replace(/ing$/,'e')].filter(Boolean);
 for(const candidate of candidates){const found=state.vocabulary?.[candidate]||vocabularyIndex().get(candidate);if(found)return {...found,matched:candidate};}return null;
}
function vocabularyAdd(word,meaning,source='手动积累'){
 const key=word.toLowerCase().trim();if(!/^[a-z][a-z '\-]{0,59}$/.test(key)||!meaning.trim())return false;
 state.vocabulary??={};state.vocabulary[key]={word:key,meaning:meaning.trim(),source,addedAt:state.vocabulary[key]?.addedAt||new Date().toISOString()};save();return true;
}
function vocabularyPage(){
 const entries=Object.values(state.vocabulary||{}).sort((a,b)=>b.addedAt.localeCompare(a.addedAt));
 return `<button class="back" data-micro-home>← 回小窝</button><h1>生词积累</h1><p class="muted">不熟就收下，先回想，再揭晓。不会把“收藏”算成“掌握”。</p><button class="primary" data-vocab>查一个生词</button><button class="secondary" data-vocab-review>去复习这些词</button><p>${entries.length} 个已积累词条</p><div class="vocabulary-list">${entries.length?entries.map(e=>`<details class="panel"><summary><strong>${escapeHTML(e.word)}</strong></summary><p>${escapeHTML(e.meaning)}</p><p class="small muted">${escapeHTML(e.source)}</p><button class="secondary" data-vocab-word="${escapeHTML(e.word)}">查词与发音</button></details>`).join(''):'<section class="panel">练题时点“＋生词”，或者在这里查询并收藏。</section>'}</div>`;
}
function openVocab(initial=''){
 document.querySelector('#vocabulary-dialog')?.remove();const dialog=document.createElement('dialog');dialog.id='vocabulary-dialog';dialog.className='pet-talk';
 dialog.innerHTML=`<div class="talk-top"><h2>查生词</h2><button class="secondary" data-vocab-close aria-label="关闭查词">×</button></div><form id="vocabulary-form"><label for="vocabulary-query">输入英文单词或短语</label><input id="vocabulary-query" type="search" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false" value="${escapeHTML(initial)}"><button class="primary" type="submit">查询</button></form><div id="vocabulary-result" role="status"></div><p class="small muted">先查本地词库；词库没有时可联网查英文释义。联网查询只发送查询词，不发送作文或存档。</p>`;
 document.body.append(dialog);dialog.querySelector('[data-vocab-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{vocabularyRequest++;dialog.remove();},{once:true});
 const form=dialog.querySelector('form'),input=dialog.querySelector('input'),box=dialog.querySelector('#vocabulary-result');
 const show=(word,entry)=>{
  box.innerHTML=`<h3>${escapeHTML(word)}</h3><p class="reading">${escapeHTML(entry.meaning||'')}</p>${entry.example?`<p>${escapeHTML(entry.example)}</p>`:''}<p class="small muted">${escapeHTML(entry.source||'')}</p><label>中文笔记或自己的释义<input id="vocabulary-meaning" value="${escapeHTML(entry.meaning||'')}" maxlength="600"></label><button class="primary" id="vocabulary-collect">加入生词积累</button><button class="secondary" id="vocabulary-say">听发音</button><p id="vocabulary-collected" role="status"></p>`;
  box.querySelector('#vocabulary-collect').onclick=()=>{const success=vocabularyAdd(word,box.querySelector('#vocabulary-meaning').value,entry.source||'查词积累');box.querySelector('#vocabulary-collected').textContent=success?'已保存，词条会进入到期复习。':'请填写有效英文词条和释义。';};
  box.querySelector('#vocabulary-say').onclick=()=>{if(!('speechSynthesis'in window)){box.querySelector('#vocabulary-collected').textContent='此浏览器不支持发音，仍可查看词义。';return;}speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(word);utterance.lang='en-US';utterance.rate=.85;speechSynthesis.speak(utterance);};
 };
 form.onsubmit=async e=>{
  e.preventDefault();const word=input.value.toLowerCase().trim();if(!/^[a-z][a-z '\-]{0,59}$/.test(word)){box.textContent='输入一个英文单词或短语即可。';return;}
  const request=++vocabularyRequest,found=vocabularyFind(word);if(found){show(found.matched||word,found);return;}
  box.innerHTML='<p>本地词库暂无这个词。</p><button class="secondary" id="vocabulary-online">联网查英文释义</button><button class="toggle" id="vocabulary-manual">自己补一条释义</button>';
  box.querySelector('#vocabulary-manual').onclick=()=>show(word,{meaning:'',source:'手动积累'});
  box.querySelector('#vocabulary-online').onclick=async()=>{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);box.textContent='正在查询英文释义…';
   try{const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:controller.signal});if(!response.ok)throw Error('not found');const data=await response.json();if(!dialog.isConnected||request!==vocabularyRequest)return;
    const definitions=(data[0]?.meanings||[]).flatMap(m=>(m.definitions||[]).slice(0,1).map(d=>({meaning:m.partOfSpeech+': '+d.definition,example:d.example}))).slice(0,3);if(!definitions.length)throw Error('not found');show(word,{meaning:definitions.map(d=>d.meaning).join('\n'),example:definitions[0].example,source:'Free Dictionary API · 英文释义'});
   }catch{if(dialog.isConnected&&request===vocabularyRequest){show(word,{meaning:'',source:'词典暂未查到或网络不可用，请手动补充释义'});}}
   finally{clearTimeout(timeout);}
  };
 };
 dialog.showModal();input.focus();if(initial)form.requestSubmit();
}
function bindVocab(){
 document.querySelectorAll('[data-vocab]').forEach(b=>b.onclick=()=>openVocab());
 document.querySelectorAll('[data-vocab-word]').forEach(b=>b.onclick=()=>openVocab(b.dataset.vocabWord));
 document.querySelectorAll('[data-vocab-review]').forEach(b=>b.onclick=()=>{page='review';render();});
 document.querySelectorAll('[data-vocabulary-page]').forEach(b=>b.onclick=()=>{page='vocabulary';render();});
 document.querySelectorAll('[data-word-add]').forEach(b=>b.onclick=()=>{if(vocabularyAdd(b.dataset.wordAdd,b.dataset.wordMeaning,microCurrent?'短题收获':'练习收获')){b.textContent='✓ 已加入 '+b.dataset.wordAdd;b.disabled=true;}});
}
