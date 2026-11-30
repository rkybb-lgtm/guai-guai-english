function studyFinishQuestions(entry){
 let record,question;
 if(entry.kind==='news'){record=newsRecord();question=newsQuestion;}
 else if(entry.kind==='dialogue'){record=dialogueRecord();question=dialogueQuestion;}
 else if(entry.kind==='bank'){record=bankRecord(entry.paperId);question=n=>bankQuestion(bankPaper(entry.paperId),n);}
 else{record=batchRecord();question=batchQuestion;}
 return entry.nums.map(n=>({q:question(n),answer:record.answers[n]})).filter(x=>x.q);
}
function finishStudy(unitKey,fresh){
 const entry=studyEntries().find(e=>e.key===unitKey);if(!entry)return;
 stop2026Views();bankStop();
 const questions=studyFinishQuestions(entry),wrong=questions.filter(({q,answer})=>q.key!==answer);
 const evidence=wrong.length?wrong:questions.slice(0,1),next=studyNext();
 $('#main').innerHTML=`<span class="eyebrow">这一小关的收获</span><h1>学完了，收好一点。</h1><p class="muted">${escapeHTML(entry.title)}</p><section class="panel"><div class="topline"><strong>${escapeHTML(entry.result?.summary||'本关已复盘')}</strong><span class="pill">${fresh?'+10 XP':'复习已保存'}</span></div><p class="small muted">${wrong.length?`${wrong.length} 道错题已保留在复习记录中。`:'答案与复盘记录已保存。'}做对或看过，不等于已经记住。</p>${evidence.length?`<details><summary>${wrong.length?'再看错题依据':'回想：答案依据在哪里？'}</summary>${evidence.map(({q,answer})=>`<div class="finish-evidence"><strong>第 ${q.n} 题 · 你的答案 ${escapeHTML(answer||'未答')} / 参考 ${escapeHTML(q.key)}</strong><blockquote>${escapeHTML(q.evidence||'')}</blockquote><p>${escapeHTML(q.why||'')}</p></div>`).join('')}</details>`:''}</section><section class="panel"><h2>先回想，再揭晓</h2><p class="small muted">这些是本关接触过的词。试着说出意思，想不起来再点开。</p><div class="study-words">${entry.words.map(([word,meaning])=>`<details><summary>${escapeHTML(word)}</summary><p>${escapeHTML(meaning)}</p></details>`).join('')}</div></section><section class="panel"><h2>带走一个方法</h2><p>${escapeHTML(entry.tip)}</p>${entry.note.trim()?`<details><summary>我留下的笔记</summary><p>${escapeHTML(entry.note)}</p></details>`:''}</section><section class="panel"><h2>今天到这里也很好</h2><p class="small muted">下次从小窝继续，不必一次把题做完。</p><div class="actions"><button class="primary" id="finish-home">收好，回小窝</button><button class="secondary" data-study-open="${next.key}">${next.started?'继续未完成的小关':'还有时间，再学一关'}</button><button class="secondary" data-study-history>看学习记录</button></div></section>`;
 $('#finish-home').onclick=()=>{page='home';render();};bindStudy();window.scrollTo(0,0);
}
