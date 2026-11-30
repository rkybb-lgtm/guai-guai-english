const jellyStages={
0:{asset:'soft',w:1491,h:1055,eye:[747,526],mouth:[747,574],nose:[747,555],mark:[748,274],cheek:[590,590,899,590],scale:.79,angle:0},
1:{asset:'mythic',w:1312,h:1199,eye:[655,558],mouth:[661,608],nose:[661,590],mark:[654,330],cheek:[494,628,811,626],scale:.84,angle:0},
2:{asset:'baby',w:1312,h:1199,eye:[671,577.5],mouth:[690,646],nose:[691,623],mark:[650,335],cheek:[512,695,852,640],scale:.925,angle:-11}
};
function jellyCreature(l,palette){
 const g=jellyStages[l.form],base=fixedFox({...l,creature:0,form:0});
 const defs=base.slice(base.indexOf('<defs>')+6,base.indexOf('</defs>'));
 const mark=base.slice(base.indexOf('<g data-decoration="mark"'),base.indexOf('<g data-decoration="cheek"'));
 const [ex,ey]=g.eye,[mx,my]=g.mouth;
 const img=(blank,extra='')=>`<image href="assets/species/jelly-${g.asset}-${blank?'face':'original'}-hd-v${l.form===2?1:3}.webp" width="${g.w}" height="${g.h}" style="filter:${palette}" ${extra}/>`;
 const mask=(id,cx,cy,rw,rh)=>`<mask id="jelly-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${g.w}" height="${g.h}"><g fill="white" filter="url(#jelly-feather)" transform="rotate(${g.angle} ${cx} ${cy})"><rect x="${cx-rw/2}" y="${cy-rh/2}" width="${rw}" height="${rh}" rx="${rh*.18}"/></g></mask>`;
 const transform=(cx,cy,ox,oy)=>`translate(${cx} ${cy}) rotate(${g.angle}) scale(${g.scale}) translate(${-ox} ${-oy})`;
 const eyes=l.eyes||l.iris||l.palette||l.mark,cheeks=l.cheek||l.palette||eyes;
 const eyeArt=eyes?(l.eyes===0?'<g fill="#FFF4DE"><ellipse cx="418" cy="354" rx="25" ry="13"/><ellipse cx="672" cy="354" rx="25" ry="13"/></g>':'')+tintFoxEyes(refinedFoxEyes(l.eyes),l.iris):'';
 const masks=mask('original-mouth',mx,my,90*g.scale,48*g.scale)+mask('eyes',ex,ey-45*g.scale,580*g.scale,370*g.scale)+mask('mouth',mx,my+5*g.scale,150*g.scale,68*g.scale)+mask('mark',...g.mark,240*g.scale,205*g.scale)+[0,1].map(i=>mask('cheek-'+i,g.cheek[i*2],g.cheek[i*2+1],140*g.scale,100*g.scale)).join('');
 return `<svg viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="水母灵${fixedChoices.form[l.form]}，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}<filter id="jelly-feather"><feGaussianBlur stdDeviation="${1.5*g.scale}"/></filter>${masks}</defs>${img(false)}${eyes?img(true,'mask="url(#jelly-eyes)"'):''}${l.mouth?img(true,'mask="url(#jelly-mouth)"'):''}${l.mark?img(true,'mask="url(#jelly-mark)"'):''}${cheeks?[0,1].map(i=>img(true,`mask="url(#jelly-cheek-${i})"`)).join(''):''}${!l.mouth?img(false,'mask="url(#jelly-original-mouth)"'):''}<g transform="${transform(ex,ey,545,492)}">${eyeArt}</g>${l.mouth?alignedCatMouth(l.mouth,g):''}<g transform="${transform(...g.mark,545,319)}">${mark}</g>${cheeks?[0,1].map(side=>{const cx=g.cheek[side*2],cy=g.cheek[side*2+1],sourceX=side?783:305;return `<g transform="${transform(cx,cy,sourceX,578)}"><defs><clipPath id="jelly-cheek-only-${side}"><rect x="${sourceX-65}" y="525" width="130" height="110"/></clipPath></defs><g clip-path="url(#jelly-cheek-only-${side})"><ellipse cx="${sourceX}" cy="578" rx="39" ry="24" fill="#ECA99A"/>${refinedFoxCheeks(l.cheek)}</g></g>`;}).join(''):''}</svg>`;
}
