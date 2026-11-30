function sharedFace(l,ink,accent,cream){
 const p=(d,c='none',extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
 const e=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="none"/>`;
 const eye=(i)=>{
  if([3,4,7,11].includes(i)){const curves={3:'M-35 0Q-24-16-13 0M13 0Q24-16 35 0',4:'M-35-3Q-24 9-13-3M13-3Q24 9 35-3',7:'M-33 0Q-24-9-15 0M15 0Q24-9 33 0',11:'M-36 2Q-24-23-12 2M12 2Q24-23 36 2'};return p(curves[i],'none','stroke-width="3"');}
  return [-24,24].map(x=>{let eyeY=i===10?3:0,rx=i===1?5:i===2?6:9,ry=i===1?6:i===2?11:i===5?11:12;
   let a=e(x,eyeY,rx,ry,ink);
   if(i!==1)a+=e(x,eyeY+4,rx-1,ry*.40,'#c99055');
   a+=e(x-2,eyeY-4,i===1?1.5:2.6,i===1?1.5:3.3,'#fffdf6');
   if(i===6)a+=p(`M${x-10}-8L${x+10}-7`,'none','stroke-width="4"');
   if(i===10)a+=p(`M${x-8}-15Q${x}-11 ${x+8}-15`,'none','stroke-width="2.5"');
   if([0,8,9].includes(i))a+=p(`M${x-9}-7Q${x}-16 ${x+9}-7`,'none','stroke-width="2.5"');
   if(i===8)a+=p(`M${x-8}-20Q${x}-25 ${x+8}-20`,'none','stroke-width="2"');
   if(i===9)a+=p(`M${x}-7L${x+2}-2L${x+7}0L${x+2}2L${x}7L${x-2}2L${x-7}0L${x-2}-2Z`,cream,'stroke="none"');return a;}).join('');
 };
 const mouths=[p('M-8 25Q0 35 8 25'),p('M-9 26Q-4 34 0 26Q4 34 9 26'),e(0,29,4,6,'#e8a18b'),p('M-10 24Q0 45 10 24Z','#ad6d65')+p('M-6 31Q0 28 6 31Q0 38-6 31Z','#efb2a0','stroke="none"'),p('M-7 29H7'),p('M-5 31Q4 32 9 24'),p('M-11 23Q0 48 11 23Z','#d89687'),p('M-7 32Q0 22 7 32'),e(0,30,6,7,'#d89687'),p('M-9 26Q0 34 9 26')+p('M5 29L8 35L10 27Z',cream),p('M-10 27Q-4 35 0 28Q4 35 10 27'),p('M-8 27Q-5 35 0 28Q4 35 8 28M8 27L11 33')];
 let blush='';if(l.blush===1)blush=e(-39,16,9,4,'#eaa694')+e(39,16,9,4,'#eaa694');
 if(l.blush===2)blush=[-1,1].map(s=>[-4,1,6].map(dx=>p(`M${s*38+dx} 13l-3 5`,'none','stroke="#d59081" stroke-width="2"')).join('')).join('');
 if(l.blush===3)blush=[-1,1].map(s=>p(`M${s*38} 20c-13-8-9-15-3-10c6-6 12 2 3 10Z`,'#e8a19a','stroke="none"')).join('');
 const marks=[p('M-40 17h.1M-34 20h.1M34 20h.1M40 17h.1','none',`stroke="${accent}" stroke-width="3"`),p('M0-37L3-30L10-29L5-24L6-17L0-20L-6-17L-5-24L-10-29L-3-30Z',accent,'stroke="none"'),p('M3-39C-10-39-11-22 1-21C7-20 11-25 11-29C2-22-4-30 3-39Z',accent,'stroke="none"'),'',p('M0-19Q-17-28-9-37Q3-35 0-19M0-19Q17-28 9-37Q-3-35 0-19',accent,'stroke="none"')];
 return `<g class="shared-face" data-eyes="${l.eyes}" data-mouth="${l.mouth}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${blush}${marks[l.mark]||''}<g class="face-eyes">${eye(l.eyes)}</g><g class="face-mouth">${mouths[l.mouth]}</g></g>`;
}
