function listeningExerciseReady(a){return listeningReady(a)||listeningReady(document.querySelector('[data-public-player]'));}
function audioDatabase(){return new Promise((resolve,reject)=>{
 const request=indexedDB.open('guai-listening',1);request.onupgradeneeded=()=>request.result.createObjectStore('recordings');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});}
async function audioStored(action,value){
 const db=await audioDatabase();return new Promise((resolve,reject)=>{
  const tx=db.transaction('recordings',action==='get'?'readonly':'readwrite'),store=tx.objectStore('recordings');
  const request=action==='get'?store.get('cet4-2026-06-1'):action==='delete'?store.delete('cet4-2026-06-1'):store.put(value,'cet4-2026-06-1');let result;
  request.onsuccess=()=>{result=request.result;};tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error);};
 });
}
function mountAudioLibrary(a,input,status,unit){
 const panel=document.createElement('div');panel.className='audio-library';
 panel.innerHTML='<button class="secondary" data-audio-store>记住这份本机录音</button> <button class="toggle" data-audio-forget>移除设备录音副本</button><p class="small muted">仅存到当前浏览器，不上传。下次可自动载入；清理网站数据会删除副本，存档文件不含录音。</p><p class="small" data-audio-store-status role="status"></p>';
 status.after(panel);const message=panel.querySelector('[data-audio-store-status]');
 panel.querySelector('[data-audio-store]').onclick=async()=>{
  try{if(!listeningSession.url)throw Error('请先选择一份本机录音。');
   const response=await fetch(listeningSession.url);if(!response.ok)throw Error();const blob=await response.blob();
   if(blob.size>80*1024*1024)throw Error('录音超过80 MB，仍可本次播放，暂不保存在浏览器。');
   await audioStored('put',{blob,name:listeningSession.name,fileKey:listeningSession.fileKey,verified:listeningSession.verified,lastModified:input.files[0]?.lastModified||Date.now()});message.textContent='已保存在此设备，下次打开自动载入。';
  }catch(error){message.textContent=error.message?.includes('录音')?error.message:'设备存储不可用或空间不足；本次仍可播放，学习进度不受影响。';}
 };
 panel.querySelector('[data-audio-forget]').onclick=async()=>{try{await audioStored('delete');message.textContent='已移除设备副本，当前播放和学习进度保留。';}catch{message.textContent='暂时无法移除，请稍后重试。';}};
 if(!listeningSession.url)audioStored('get').then(saved=>{
  if(!saved?.blob||!a.isConnected||listeningSession.url)return;
  const file=new File([saved.blob],saved.name||'配套录音.mp3',{type:saved.blob.type||'audio/mpeg',lastModified:saved.lastModified||Date.now()});
  // Reuse the normal validation and mounting path, including hash verification.
  const transfer=new DataTransfer();transfer.items.add(file);input.files=transfer.files;input.dispatchEvent(new Event('change'));
  message.textContent='已从此设备恢复录音，正在载入。';
 }).catch(()=>{message.textContent='当前浏览器暂不支持记住录音，可按本次文件播放。';});
 // Public clips are separate from the user's full recording and use their own timeline.
 if(unit){const body={ 'news-0':1,'news-1':2,'news-2':3,'dialogue-0':4,'dialogue-1':4,'dialogue-2':5,'dialogue-3':5,'passage-1':6,'passage-2':7,'passage-3':8 }[unit];
  if(body){const online=document.createElement('details');online.innerHTML=`<summary>没有本机录音？按需听公开分段</summary><p class="small muted">正文和提问已在先前配套核对中匹配。需联网；无法加载时可用本机录音，或改做文字理解。</p><button class="secondary" data-public-body>听本段正文</button>${(listeningVerified2026.unitQuestions[unit]||[]).map(n=>`<button class="secondary" data-public-question="${n}">第 ${n} 题提问</button>`).join('')}<audio controls preload="none" data-public-player></audio><p class="small" data-public-status role="status"></p>`;
   panel.append(online);const player=online.querySelector('audio'),hint=online.querySelector('[data-public-status]');
   const play=url=>{a.pause();document.querySelectorAll('audio').forEach(other=>{if(other!==player)other.pause();});player.src=url;player.load();player.play().catch(()=>{hint.textContent='请点击播放器播放；若加载失败，请换用本机录音。';});hint.textContent='正在加载公开录音，播放前请核对内容。';};
   online.querySelector('[data-public-body]').onclick=()=>play('https://justlisten.cn/audio/cet4_2026_06_1/'+body+'.mp3');
   online.querySelectorAll('[data-public-question]').forEach(b=>b.onclick=()=>play('https://justlisten.cn/audio/cet4_2026_06_1/questions/'+b.dataset.publicQuestion+'.mp3'));
   player.oncanplay=()=>{hint.textContent='录音可播放。此播放器不使用本机整段的定位时间。';};player.onerror=()=>{hint.textContent='公开录音加载失败，请使用本机录音或切换文字精练。';};
  }
 }
}
