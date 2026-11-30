const foxCoatColors=['#F3A474','#DCA0A7','#B7A1CE','#A6B68A','#9DBED0','#C69E7E','#9EC9B4','#E6C382','#9FAFCA','#BD8DAB','#D9B1B0','#91BCBA','#CEBBA0','#B8AFCB'];
function foxCoatFilter(index){
 const rgb=foxCoatColors[index||0].match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16)/255);
 const mix=(a,b,t)=>a*(1-t)+b*t;
 const ink=[.39,.23,.15],cream=[1,.967,.914];
 const channel=(c)=>[ink[c]*.42,ink[c]*.65,ink[c],mix(ink[c],rgb[c],.25),mix(ink[c],rgb[c],.65),rgb[c]*.92,rgb[c],mix(rgb[c],cream[c],.35),mix(rgb[c],cream[c],.8),cream[c],1].join(' ');
 return `<filter id="coat-palette" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"/><feComponentTransfer>${['R','G','B'].map((c,i)=>`<feFunc${c} type="table" tableValues="${channel(i)}"/>`).join('')}</feComponentTransfer></filter>`;
}
function tintFoxEyes(svg,index){
 if(!index)return svg;
 const tones=[null,['#344A39','#6D9274','#BDD1A2'],['#304454','#729BAC','#C2DEE2'],['#493A58','#9580B2','#D9C7E9'],['#593B47','#B47E91','#F0C5CE'],['#4D422C','#9E9058','#E1D49A']][index];
 const originals=['#70401F','#B57532','#F5CC76','#57301D','#754223','#AD763D','#C58A46','#653218','#75411E','#FFDD8C','#FFE1A6'];
 const replacements=[tones[0],tones[1],tones[2],tones[0],tones[0],tones[1],tones[1],tones[0],tones[0],tones[2],tones[2]];
 originals.forEach((c,i)=>svg=svg.replaceAll(c,replacements[i]));return svg.replaceAll('#8F4D56',tones[0]).replaceAll('#D99597',tones[1]);
}
function rabbitFox(l,palette){
 if(l.form===2)return rabbitBaby(l,palette);
 if(l.form===1)return rabbitMythic(l,palette);
 const soft=fixedFox({...l,form:0,creature:0});
 const defs=soft.slice(soft.indexOf('<defs>')+6,soft.indexOf('</defs>'));
 const mark=soft.slice(soft.indexOf('<g data-decoration="mark"'),soft.indexOf('<g data-decoration="cheek"'));
 return `<svg viewBox="0 0 1312 1199" role="img" aria-label="兔灵软萌成年，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}</defs><image data-fixed-body href="assets/species/rabbit-soft-base-v1.webp" width="1312" height="1199" style="filter:${palette}"/><g fill="#FFF5E8"><ellipse cx="551" cy="535" rx="21" ry="15"/><ellipse cx="709" cy="535" rx="21" ry="15"/></g><g fill="#ECA99A"><ellipse cx="446" cy="667" rx="41" ry="28"/><ellipse cx="822" cy="667" rx="41" ry="28"/></g><g transform="translate(161.3 145.5) scale(.86 .94)">${tintFoxEyes(refinedFoxEyes(l.eyes),l.iris)}</g><g transform="translate(162.2 147.2) scale(.86 .94)">${refinedFoxMouth(l.mouth||10)}</g><g transform="translate(161.3 185.7) scale(.86 .86)">${mark}</g><g transform="translate(206 89) scale(.7866 1)">${refinedFoxCheeks(l.cheek)}</g></svg>`;
}
function rabbitBaby(l,palette){
 const soft=fixedFox({...l,form:0,creature:0});
 const defs=soft.slice(soft.indexOf('<defs>')+6,soft.indexOf('</defs>'));
 const mark=soft.slice(soft.indexOf('<g data-decoration="mark"'),soft.indexOf('<g data-decoration="cheek"'));
 return `<svg viewBox="0 0 1312 1199" role="img" aria-label="兔灵幼年毛团，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}</defs><image data-fixed-body href="assets/species/rabbit-baby-base-v1.webp" width="1312" height="1199" style="filter:${palette}"/><g fill="#FFF5E8"><ellipse cx="570" cy="548" rx="22" ry="15"/><ellipse cx="730" cy="548" rx="22" ry="15"/></g><g fill="#ECA99A"><ellipse cx="403" cy="695" rx="45" ry="30"/><ellipse cx="888" cy="695" rx="45" ry="30"/></g><g transform="translate(94.1 137.84) scale(1.02 .98)">${tintFoxEyes(refinedFoxEyes(l.eyes),l.iris)}</g><g transform="translate(95.12 153.08) scale(1.02 .98)">${refinedFoxMouth(l.mouth||10)}</g><g transform="translate(186.75 188.85) scale(.85)">${mark}</g><g transform="translate(93.5 117) scale(1.015 1)">${refinedFoxCheeks(l.cheek)}</g></svg>`;
}
function rabbitMythic(l,palette){
 const soft=fixedFox({...l,form:0,creature:0});
 const defs=soft.slice(soft.indexOf('<defs>')+6,soft.indexOf('</defs>'));
 const mark=soft.slice(soft.indexOf('<g data-decoration="mark"'),soft.indexOf('<g data-decoration="cheek"'));
 // Remove low-opacity export haze at render time while preserving the opaque character.
 const clean='<filter id="rabbit-cutout" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1"/></feComponentTransfer></filter>';
 return `<svg viewBox="0 0 1536 1024" role="img" aria-label="兔灵神话成年，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}${clean}</defs><image data-fixed-body href="assets/species/rabbit-mythic-base-v1.webp" width="1536" height="1024" style="filter:url(#rabbit-cutout) ${palette}"/><g fill="#FFF5E8"><ellipse cx="375" cy="461" rx="14" ry="10"/><ellipse cx="479" cy="461" rx="14" ry="10"/></g><g fill="#ECA99A"><ellipse cx="300" cy="559" rx="33" ry="22"/><ellipse cx="541" cy="559" rx="33" ry="22"/></g><g transform="translate(83.65 201.04) scale(.63)">${tintFoxEyes(refinedFoxEyes(l.eyes),l.iris)}</g><g transform="translate(84.28 216.98) scale(.63)">${refinedFoxMouth(l.mouth||10)}</g><g transform="translate(83.65 175.03) scale(.63)">${mark}</g><g transform="translate(146.3 194.86) scale(.504 .63)">${refinedFoxCheeks(l.cheek)}</g></svg>`;
}
function babyFox(l,palette){
 const soft=fixedFox({...l,form:0});
 const defs=soft.slice(soft.indexOf('<defs>')+6,soft.indexOf('</defs>'));
 const mark=soft.slice(soft.indexOf('<g data-decoration="mark"'),soft.indexOf('<g data-decoration="cheek"'));
 const mask=(id,rects)=>`<mask id="baby-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1312" height="1199"><g fill="white" filter="url(#patch-soften)">${rects}</g></mask>`;
 const patch=(id)=>`<image href="assets/fox-baby-face-base-v1.webp" width="1312" height="1199" style="filter:${palette}" mask="url(#baby-${id})"/>`;
 const eyes=l.eyes||l.iris||l.palette;
 return `<svg viewBox="0 0 1312 1199" role="img" aria-label="${fixedChoices.palette[l.palette]}配色的幼年毛团灯尾狐，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.mark[l.mark]}，${fixedChoices.cheek[l.cheek]}"><defs>${defs}${mask('eyes','<rect x="330" y="448" width="200" height="190" rx="25"/><rect x="666" y="448" width="200" height="190" rx="25"/>')}${mask('mouth','<rect x="533" y="594" width="145" height="66" rx="18"/>')}</defs><image data-fixed-body href="assets/fox-baby-v1.webp" width="1312" height="1199" style="filter:${palette}"/>${eyes?patch('eyes'):''}${l.mouth?patch('mouth'):''}${l.palette?'<g fill="#ECA99A"><ellipse cx="342" cy="645" rx="55" ry="37"/><ellipse cx="850" cy="645" rx="55" ry="37"/></g>':''}${eyes?`<g transform="translate(-7 54) scale(1.1 1)">${tintFoxEyes(refinedFoxEyes(l.eyes),l.iris)}</g>`:''}${l.mouth?`<g transform="translate(61 62) scale(1 1)">${refinedFoxMouth(l.mouth)}</g>`:''}<g transform="translate(48 12) scale(1 .95)">${mark}</g><g transform="translate(18 67) scale(1.063 1)">${refinedFoxCheeks(l.cheek)}</g></svg>`;
}
function mythicFox(l,palette){
 const soft=fixedFox({...l,form:0});
 const defs=soft.slice(soft.indexOf('<defs>')+6,soft.indexOf('</defs>'));
 const mark=soft.slice(soft.indexOf('<g data-decoration="mark"'),soft.indexOf('<g data-decoration="cheek"'));
 const patch=(id)=>`<image href="assets/fox-mythic-face-base-v1.webp" width="1312" height="1199" style="filter:${palette}" mask="url(#mythic-${id})"/>`;
 const mask=(id,rects)=>`<mask id="mythic-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1312" height="1199"><g fill="white" filter="url(#patch-soften)">${rects}</g></mask>`;
 return `<svg viewBox="0 0 1312 1199" role="img" aria-label="${fixedChoices.palette[l.palette]}配色的神话成年灯尾狐，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.mark[l.mark]}，${fixedChoices.cheek[l.cheek]}"><defs>${defs}${mask('eyes','<rect x="169" y="318" width="137" height="122" rx="15"/><rect x="357" y="327" width="148" height="120" rx="15"/>')}${mask('mouth','<rect x="285" y="409" width="100" height="65" rx="15"/>')}${mask('mark','<rect x="301" y="215" width="88" height="96" rx="16"/>')}</defs><image data-fixed-body href="assets/fox-mythic-adult-v1.webp" width="1312" height="1199" style="filter:${palette}"/>${l.eyes||l.iris||l.palette?patch('eyes'):''}${l.mouth?patch('mouth'):''}${l.palette?'<g fill="#ECA99A"><ellipse cx="188" cy="441" rx="31" ry="21"/><ellipse cx="472" cy="453" rx="32" ry="22"/></g>':' '}${patch('mark')}${l.eyes||l.iris||l.palette?`<g transform="translate(3.5 19) scale(.6 .75)">${tintFoxEyes(refinedFoxEyes(l.eyes),l.iris)}</g>`:''}${l.mouth?`<g transform="translate(3.6 13.5) scale(.6 .75)">${refinedFoxMouth(l.mouth)}</g>`:''}<g transform="translate(11 22.75) scale(.6 .75)">${mark}</g><g transform="translate(7.8 15.5) scale(.594 .75)">${refinedFoxCheeks(l.cheek)}</g></svg>`;
}
function refinedFoxCheeks(index){
 return [305,783].map((x,side)=>{
  const shapes={
   1:`<g fill="#975C40"><circle cx="${x-21}" cy="568" r="8"/><circle cx="${x+14}" cy="573" r="7"/><circle cx="${x-4}" cy="594" r="7.5"/></g>`,
   2:`<path d="M${x} 595C${x-46} 570 ${x-26} 542 ${x} 563C${x+26} 542 ${x+46} 570 ${x} 595Z" fill="#CE736D" stroke="#AC6255" stroke-width="2.8"/><path d="M${x-16} 561q-6 0-6 6" fill="none" stroke="#FFD5BE" stroke-width="3.5" stroke-linecap="round"/>`,
   3:`<g stroke="#BD6E59" stroke-width="8" stroke-linecap="round">${[-23,0,23].map(dx=>`<path d="M${x+dx+5} 562l-12 27"/>`).join('')}</g>`,
   4:`<path d="M${x} 546Q${x+4} 570 ${x+29} 577Q${x+5} 582 ${x} 607Q${x-5} 583 ${x-29} 577Q${x-5} 571 ${x} 546Z" fill="#FFE2A0" stroke="#B68948" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${x+(side? -37:37)}" cy="554" r="4.5" fill="#C29451"/>`,
   5:`<path d="M${x} 566l${side?43:-43}-10M${x} 588l${side?43:-43} 7" fill="none" stroke="#885C43" stroke-width="7" stroke-linecap="round"/>`
  };
  return shapes[index]||'';
 }).join('');
}
function refinedFoxMouth(index){
 const cavity='#925A51',tongue='#EDAD9B';
 const open=(outline,tonguePath,tooth='')=>`<path d="${outline}" fill="${cavity}"/><path d="${tonguePath}" fill="${tongue}" stroke="none"/>${tooth}<path d="${outline}" fill="none"/>`;
 const parts={
  1:open('M-3.6-5C-8-4-8 6-3 8C3 11 7 6 6 0C6-5 1-7-3.6-5Z','M-5 4Q0 1 5 4Q4 9 0 9Q-4 8-5 4Z'),
  2:'<path d="M-6.8-1C-5.6 2.2-2.6 4 0 4S5.6 2.2 6.8-1" stroke-width="1.65"/>',
  3:open('M-10-4Q0 0 10-4C9 4 5 10 0 10S-9 4-10-4Z','M-6 6Q0 2 6 6Q3 10 0 10Q-3 10-6 6Z'),
  4:'<path d="M-3.5 1Q0 1.5 3.5 1" stroke-width="1.6"/>',
  5:'<path d="M-5.5 1.2Q.5 5.5 6.5-1.5" stroke-width="1.65"/>',
  6:open('M-11-5Q0-1 11-5C10 5 5 13 0 13S-10 5-11-5Z','M-7 8Q0 3 7 8Q3 13 0 13Q-3 13-7 8Z'),
  7:'<path d="M-3.8-1Q1.5-1.8 3.4 1Q1.5 3.8-3.8 3" stroke-width="1.65"/>',
  8:open('M0-7C-8-7-8 10 0 11C8 10 8-7 0-7Z','M-4 7Q0 4 4 7Q3 11 0 11Q-3 11-4 7Z'),
  9:open('M-10-3Q0 3 10-3C8 4 4 8 0 8Q-6 7-10-3Z','M-4 6Q0 3 5 5Q3 8 0 8Z','<path d="M3.5-.5Q6 0 8.5-1.7L6.6 3.6Q6 4.5 5.4 3.5Z" fill="#FFF7E9" stroke-width=".9"/>'),
  10:'<path d="M-7-1C-7 4-1.5 5 0 0C1.5 5 7 4 7-1" stroke-width="1.65"/>',
  11:'<path d="M-6-1Q-5 4 0 1Q5 4 6-1M6-1Q4.8 2 7.8 3.5" stroke-width="1.65"/>'
 };
 return `<g transform="translate(544 554) scale(6.04)" fill="none" stroke="#70432B" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${parts[index]||''}</g>`;
}
function refinedFoxEyes(index){
 const line='#663C26',cream='#FFF7E9';
 const stroke=`fill="none" stroke="${line}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"`;
 if(index===2||index===3||index===9){const d=index===3?'M-30-3Q-21 6-12-3M12-3Q21 6 30-3':index===9?'M-30 0Q-21-9-12 0M12 0Q21-9 30 0':'M-30 1Q-21-12-12 1M12 1Q21-12 30 1';return `<g transform="translate(545 492) scale(6.04)"><path d="${d}" ${stroke}/><path d="${d}" transform="translate(0 1.3)" fill="none" stroke="#C58D6A" stroke-width=".65" opacity=".32"/></g>`;}
 const eye=(x,side)=>{
  const wink=index===8&&side===1;
  if(wink)return `<path d="M${x-9} 1Q${x}-11 ${x+9} 1" ${stroke}/>`;
  let shape=index===11?`M${x-10} 0Q${x}-12 ${x+10} 0Q${x} 10 ${x-10} 0Z`:index===10?`M${x} 10C${x-18}-1 ${x-10}-16 ${x}-7C${x+10}-16 ${x+18}-1 ${x} 10Z`:`M${x-7} 0C${x-7}-15 ${x+7}-15 ${x+7} 0C${x+7} 15 ${x-7} 15 ${x-7} 0Z`;
  const id='refined-eye-'+side;
  let inside=index===1||index===8?`<path d="${shape}" fill="url(#eye-cocoa)"/><ellipse cx="${x}" cy="6.5" rx="4.8" ry="3" fill="#C58A46" opacity=".65"/>`:`<path d="${shape}" fill="${index===11?cream:'#75411E'}"/><ellipse cx="${x}" cy="1" rx="6.3" ry="10" fill="url(#eye-amber)"/><ellipse cx="${x}" cy="-2.5" rx="3.5" ry="5.8" fill="#653218"/><path d="M${x-4} 6Q${x} 10 ${x+4} 6" fill="none" stroke="#FFDD8C" stroke-width="1" opacity=".85"/>`;
  if(index===6)inside+=`<path d="M${x}-6l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5Z" fill="#FFE7A9"/>`;
  if(index===10)inside=`<path d="${shape}" fill="url(#eye-rose)"/><path d="M${x-5}-4q1-3 3-2" stroke="#FFDED7" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const highlights=index===10?'':`<ellipse cx="${x-2.3}" cy="-5" rx="1.8" ry="2.4" fill="${cream}"/><circle cx="${x+2.8}" cy="5" r=".8" fill="#FFE1A6" opacity=".95"/>`;
  // Trace the same upper contour as the eye so the lash cannot float above it.
  const upper=index===11?`M${x-10} 0Q${x}-12 ${x+10} 0`:`M${x-7} 0C${x-7}-15 ${x+7}-15 ${x+7} 0`;
  const lashX=x+(side===0?-4.8125:4.8125);
  let top=index===1||index===8||index===10?'':`<path d="${upper}" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
  if([5,6,7].includes(index))top+=`<path d="M${lashX} -8.4375q${side===0?-1.2:1.2} -.2 ${side===0?-2.3:2.3} -1.8" fill="none" stroke="${line}" stroke-width="1.5" stroke-linecap="round"/>`;
  if(index===4)top=`<path d="M${x-7.8}-5H${x+7.8}" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>`;
  if(index===7)top+=`<ellipse cx="${x}" cy="-16" rx="3.1" ry="1.9" transform="rotate(${side===0?18:-18} ${x} -16)" fill="#87583B"/>`;
  if(index===5)top+=`<ellipse cx="${x}" cy="-18" rx="3.3" ry="2.1" transform="rotate(${side===0?-12:12} ${x} -18)" fill="#87583B"/>`;
  const clip=index===4?`<clipPath id="${id}-lid"><rect x="${x-12}" y="-5" width="24" height="20"/></clipPath>`:'';
  return `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath>${clip}</defs><g ${index===4?`clip-path="url(#${id}-lid)"`:''}><g clip-path="url(#${id})">${inside}${highlights}</g><path d="${shape}" fill="none" stroke="${line}" stroke-width="1.1"/></g>${top}`;
 };
 return `<g transform="translate(545 492) scale(6.04)">${[-21,21].map((x,side)=>`<g transform="translate(${x} 0) scale(${index===11?1:1.12} ${index===10||index===11?1:.94}) translate(${-x} 0)">${eye(x,side)}</g>`).join('')}</g>`;
}
