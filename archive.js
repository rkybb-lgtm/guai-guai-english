function archivePanel(){return `<section class="panel"><h2>我的存档</h2><p>学习进度会自动保存在当前浏览器。也可以下载存档文件，换设备时再导入。</p><div class="actions"><button class="primary" id="archive-export">导出存档</button><button class="secondary" id="archive-import">导入存档</button><button class="secondary" id="archive-restore">恢复上次备份</button><button class="toggle" id="archive-reset">从零开始</button></div><input id="archive-file" type="file" accept=".json,application/json" hidden><p id="archive-status" role="status"></p><div id="archive-preview"></div><p class="small muted">文件包含学习答案、草稿和宠物成长记录，请自行妥善保管。导入前会自动保留一份当前进度备份。</p></section>`;}
function validateArchive(data){
 if(!data||data.app!=='guai-cet4'||data.version!==1)throw Error('这不是支持的怪怪孵化所存档。');
 const s=data.state;
 if(!s||!Array.isArray(s.done)||!Array.isArray(s.review)||!s.done.every(x=>typeof x==='string')||!s.review.every(x=>typeof x==='string')||!Number.isFinite(s.xp)||s.xp<0||!Number.isFinite(s.energy)||s.energy<0||typeof s.sound!=='boolean'||!s.drafts||typeof s.drafts!=='object'||Array.isArray(s.drafts))throw Error('存档内容不完整，未改动当前进度。');
 if(s.companion){const p=s.companion,l=p.look;if(p.personality!==undefined&&(!Number.isInteger(p.personality)||!petPersonalities[p.personality]))throw Error('性格记录不正确。');if(p.version!==1||!Number.isFinite(p.bornXp)||!Number.isFinite(p.adultAt)||p.bornXp<0||p.adultAt!==p.bornXp+60||!l||!Object.keys(fixedChoices).every(k=>Number.isInteger(l[k])&&l[k]>=0&&l[k]<fixedChoices[k].length))throw Error('宠物记录有误，未改动当前进度。');}
 // Reject prototype-related keys at every level before applying a local file.
 function safe(v,depth=0){if(depth>35)throw Error('存档层级异常。');if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('存档包含不支持的字段。');safe(v[k],depth+1);}}safe(s);
 for(const name of ['micro','vocabulary','studyTouches','learningReview','importedPapers','news2026','dialogue2026','batch2026'])if(s[name]!==undefined&&(!s[name]||typeof s[name]!=='object'||Array.isArray(s[name])))throw Error('学习记录格式不正确。');
 if(s.learningReview)for(const r of Object.values(s.learningReview))if(!r||!Number.isFinite(r.due)||!Number.isInteger(r.level)||r.level<0||r.level>4||!['again','hard','good'].includes(r.rating))throw Error('复习安排格式不正确。');
 const records=[s.news2026,s.dialogue2026,s.batch2026,...Object.values(s.importedPapers||{})].filter(Boolean);
 for(const r of records){for(const field of ['answers','results','notes','drafts','modes','mode','selfChecks'])if(r[field]!==undefined&&(!r[field]||typeof r[field]!=='object'||Array.isArray(r[field])))throw Error('题目记录格式不正确。');for(const field of ['review','rewarded'])if(r[field]!==undefined&&!Array.isArray(r[field]))throw Error('题目记录格式不正确。');}
 if(s.micro){
  for(const field of ['daily','results','drafts','choices'])if(!s.micro[field]||typeof s.micro[field]!=='object'||Array.isArray(s.micro[field]))throw Error('碎片任务记录格式不正确。');
  for(const day of Object.values(s.micro.daily))if(!day||!Array.isArray(day.ids)||day.ids.length>24||!day.ids.every(id=>typeof id==='string'&&/^[a-zA-Z0-9:._-]+$/.test(id))||day.words!==undefined&&(!Array.isArray(day.words)||!day.words.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(x=>typeof x==='string'))))throw Error('每日任务记录格式不正确。');
  for(const result of Object.values(s.micro.results))if(!result||typeof result!=='object'||result.score!==undefined&&(!Number.isFinite(result.score)||result.score<0||result.score>100)||result.dimensions!==undefined&&(!Array.isArray(result.dimensions)||!result.dimensions.every(d=>Array.isArray(d)&&typeof d[0]==='string'&&typeof d[1]==='boolean'&&Number.isFinite(d[2])&&typeof d[3]==='string')))throw Error('短题反馈记录格式不正确。');
 }

 if(s.vocabulary)for(const v of Object.values(s.vocabulary))if(!v||typeof v.word!=='string'||typeof v.meaning!=='string'||typeof v.addedAt!=='string')throw Error('生词记录格式不正确。');
 if(s.town){
  const t=s.town;if(t.version!==1||typeof t.seed!=='string'||!Number.isInteger(t.active)||t.active<0||t.active>11||!Array.isArray(t.chapters)||t.chapters.length>12||!Array.isArray(t.partners)||t.partners.length>5||!Array.isArray(t.journal)||t.journal.length>12||!t.interactions||typeof t.interactions!=='object')throw Error('小镇记录格式不正确。');
  for(let i=0;i<t.chapters.length;i++){const c=t.chapters[i];if(c.number!==i||!Array.isArray(c.ids)||c.ids.length!==24||new Set(c.ids).size!==24||!c.ids.every(id=>typeof id==='string'&&/^[a-zA-Z0-9:._-]+$/.test(id))||typeof c.started!=='string'||typeof c.claimed!=='boolean'||c.claimed&&typeof c.claimedDate!=='string')throw Error('主线任务记录格式不正确。');}
  for(const p of t.partners)if(!p||![p.id,p.name,p.personality,p.baby,p.habit,p.adult,p.detail].every(v=>typeof v==='string')||!/^resident-[0-4]$/.test(p.id))throw Error('小镇伙伴记录格式不正确。');
  if(new Set(t.partners.map(p=>p.id)).size!==t.partners.length)throw Error('伙伴记录重复。');
  for(const j of t.journal)if(!Number.isInteger(j.chapter)||j.chapter<0||j.chapter>11||typeof j.date!=='string'||typeof j.title!=='string')throw Error('主线手札格式不正确。');
 }
 if(s.aiCache){if(typeof s.aiCache!=='object'||Array.isArray(s.aiCache)||Object.keys(s.aiCache).length>80)throw Error('AI记录格式不正确。');for(const e of Object.values(s.aiCache))if(!e||!['grade','translate','story'].includes(e.kind)||typeof e.signature!=='string'||e.signature.length>20000||typeof e.time!=='string'||!e.result||typeof e.result!=='object'||JSON.stringify(e.result).length>50000)throw Error('AI记录不完整。');}
 if(s.aiBudget&&(!Number.isFinite(s.aiBudget.accountedCny)||s.aiBudget.accountedCny<0||s.aiBudget.accountedCny>1||typeof s.aiBudget.date!=='string'||s.aiBudget.limitCny!==1))throw Error('AI预算记录格式不正确。');
 validateAdventure(s.adventure,s.companion);
 return s;
}
function bindArchive(){
 const file=document.querySelector('#archive-file'),status=document.querySelector('#archive-status'),preview=document.querySelector('#archive-preview');
 document.querySelector('#archive-export').onclick=()=>{
  const data={app:'guai-cet4',version:1,exportedAt:new Date().toISOString(),state};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='怪怪孵化所存档-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);status.textContent='已发起存档下载，请确认文件已保存到设备。';
 };
 document.querySelector('#archive-import').onclick=()=>file.click();
 document.querySelector('#archive-reset').onclick=()=>{
  preview.replaceChildren();status.textContent='重新开始会重置学习、宠物和剧情记录。当前进度先保存在备份中，本机录音和已下载的存档文件保留。';
  const confirm=document.createElement('button');confirm.className='primary';confirm.id='archive-reset-confirm';confirm.textContent='确认从零开始';
  confirm.onclick=()=>applyArchiveCandidate({xp:0,energy:0,done:[],review:[],sound:state.sound,drafts:{}},status);
  const cancel=document.createElement('button');cancel.className='secondary';cancel.textContent='取消';cancel.onclick=()=>{preview.replaceChildren();status.textContent='已取消，当前进度没有变化。';};preview.append(confirm,cancel);
 };

 document.querySelector('#archive-restore').onclick=()=>{
  try{const raw=localStorage.getItem(key+'-before-import');if(!raw){status.textContent='还没有导入前备份。';return;}const candidate=validateArchive({app:'guai-cet4',version:1,state:JSON.parse(raw)});
   preview.replaceChildren();status.textContent='找到导入前备份：'+candidate.xp+' XP。确认后恢复，当前进度也会交换保留。';
   const button=document.createElement('button');button.className='primary';button.textContent='确认恢复备份';button.onclick=()=>applyArchiveCandidate(candidate,status);preview.append(button);
  }catch{status.textContent='备份无法读取，当前进度没有变化。';}
 };
 file.onchange=async()=>{
  preview.replaceChildren();const selected=file.files[0];file.value='';if(!selected)return;
  try{
   if(selected.size>10*1024*1024)throw Error('文件过大，请选择本站导出的存档。');
   const candidate=validateArchive(JSON.parse(await selected.text()));
   status.textContent=`已读取：${candidate.xp} XP，${candidate.done.length} 个示例任务，${candidate.companion?fixedChoices.creature[candidate.companion.look.creature]+' · '+fixedChoices.form[candidate.companion.look.form]:'尚未孵化'}。导入将覆盖当前学习进度。`;
   const confirm=document.createElement('button');confirm.className='primary';confirm.textContent='确认覆盖并导入';
   const cancel=document.createElement('button');cancel.className='secondary';cancel.textContent='取消';
   cancel.onclick=()=>{preview.replaceChildren();status.textContent='已取消，当前进度没有变化。';};
   confirm.onclick=()=>applyArchiveCandidate(candidate,status);
   preview.append(confirm,cancel);
  }catch(error){status.textContent=error instanceof SyntaxError?'文件不是有效的 JSON 存档，当前进度没有变化。':error.message;}
 };
}

function applyArchiveCandidate(candidate,status){
 const previous=state;
 try{
  state=candidate;syncCompanion();
  localStorage.setItem(key+'-before-import',JSON.stringify(previous));
  localStorage.setItem(key,JSON.stringify(state));
 }catch{state=previous;status.textContent='设备存储不可用，未覆盖当前进度。';return;}
 render();toast('存档已恢复，上一份进度保留在备份中。');
}
