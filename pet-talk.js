function choosePetLine(topic){
 const p=state.companion,person=petPersonalities[p.personality],lines=person[topic];
 p.talkRecent??={};const recent=p.talkRecent[topic]||[];
 const pool=lines.map((_,i)=>i).filter(i=>!recent.includes(i));
 const index=pool[Math.floor(Math.random()*pool.length)];
 p.talkRecent[topic]=[...recent,index].slice(-5);save();return lines[index];
}
function openPetTalk(origin){
 if(!state.companion)return;
 document.querySelector('#pet-talk')?.remove();
 const dialog=document.createElement('dialog');dialog.id='pet-talk';dialog.className='pet-talk';
 const personality=petPersonalities[state.companion.personality];
 dialog.innerHTML=`<div class="talk-top"><div><small>${fixedChoices.creature[state.companion.look.creature]} · ${personality.name}</small><h2>聊一小会儿</h2></div><button class="secondary" data-talk-close aria-label="关闭对话">×</button></div><p class="talk-line" aria-live="polite"></p><div class="talk-options"><button class="secondary" data-talk="daily">聊聊今天</button><button class="secondary" data-talk="self">说说你自己</button><button class="secondary" data-talk="study">陪我学习</button></div><button class="toggle" data-pet-story>听它讲一件事</button>`;
 document.body.append(dialog);
 const speak=topic=>{
  dialog.querySelector('.story-choices')?.remove();dialog.querySelector('.talk-top h2').textContent='聊一小会儿';const line=choosePetLine(topic);dialog.querySelector('.talk-line').textContent=line;

 };
 dialog.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>speak(b.dataset.talk));
 dialog.querySelector('[data-talk-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove();if(origin?.isConnected)origin.focus();},{once:true});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.querySelector('[data-pet-story]').onclick=()=>showPetStory(dialog);showPetStory(dialog);dialog.showModal();
}

let petConversationTimer=null,petLastInvitation=0;
function startPetConversation(origin){
 clearTimeout(petConversationTimer);
 const invite=()=>{
  if(!origin.isConnected)return;
  if(document.hidden||document.querySelector('dialog[open]')){petConversationTimer=setTimeout(invite,15000);return;}
  const bubble=document.querySelector('.pet-speech');if(!bubble)return;
  const story=petStories[state.companion.personality];
  const button=document.createElement('button');button.className='pet-invitation';button.textContent=story.bubble+' ↗';
  button.onclick=()=>openPetTalk(origin);bubble.replaceChildren(button);
  bubble.setAttribute('aria-live','polite');petLastInvitation=Date.now();
 };
 petConversationTimer=setTimeout(invite,Math.max(8000,60000-(Date.now()-petLastInvitation)));
}
function showPetStory(dialog){
 const story=petStories[state.companion.personality];
 dialog.querySelector('.talk-top h2').textContent=story.title;
 dialog.querySelector('.talk-line').textContent=story.text;
 dialog.querySelector('.story-choices')?.remove();
 const choices=document.createElement('div');choices.className='story-choices';
 for(const [label,reply] of story.choices){
  const button=document.createElement('button');button.className='secondary';button.textContent=label;
  button.onclick=()=>{
   dialog.querySelector('.talk-line').textContent=story.text+'\n\n你：'+label+'\n\n它：'+reply;
   choices.replaceChildren();const end=document.createElement('button');end.className='secondary';end.textContent='好，过会儿再聊';end.onclick=()=>dialog.close();choices.append(end);
  };choices.append(button);
 }
 dialog.querySelector('.talk-line').after(choices);
}
