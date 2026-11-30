// Birth traits are saved once. Only form changes at the adult milestone.
function syncCompanion(){
 const xp=state.xp||0;
 if(!state.companion&&xp>=30){
  const pick=n=>Math.floor(Math.random()*n),palette=pick(14);
  const irisOptions=[[0,5,4],[4,0,3],[3,1,0],[0,5,1],[0,2,3],[0,1,5],[1,0,2],[5,0,1],[2,0,3],[4,3,0],[4,0,5],[2,1,0],[0,5,2],[3,2,0]];
  state.companion={version:1,bornAt:new Date().toISOString(),bornXp:xp,adultAt:xp+60,look:{creature:pick(5),form:2,eyes:pick(12),mouth:pick(12),mark:pick(8),cheek:pick(6),palette,iris:irisOptions[palette][pick(3)]}};
 }
 const pet=state.companion;
 if(pet&&(!Number.isInteger(pet.personality)||!petPersonalities[pet.personality]))pet.personality=Math.floor(Math.random()*petPersonalities.length);
 if(pet&&pet.look.form===2&&xp>=pet.adultAt){pet.look.form=Math.random()<.5?0:1;pet.grownAt=new Date().toISOString();}
}
function companionArt(){return fixedFox(state.companion.look);}
function companionCollection(){
 const pet=state.companion;
 return `<h1>一起长大的伙伴</h1><p class="muted">出生时决定种族与外貌，成年时随机走向软萌或神话分支。五官与配色会一直保留。</p><article class="specimen">${pet?companionArt():art('egg')}<h2>${pet?fixedChoices.creature[pet.look.creature]:'未知的蛋'}</h2><p>${pet?fixedChoices.form[pet.look.form]+' · '+petPersonalities[pet.personality].name:'累计30 XP后孵化'}</p><p class="muted">${pet?'出生外貌已固定，刷新不会重新抽取。':'学习一点点，认识第一位伙伴。'}</p></article><p class="small muted">目前孵化池包含已完成的五个种族，其余种族完成后逐步加入。</p>${archivePanel()}`;
}
