const deerStages={
  0:{asset:'soft',w:1353,h:1162,eye:[543.5,561.5],mouth:[529,640],nose:[538,616],mark:[592,390],cheek:[338,600,714,690],scale:1.04,angle:15},
  1:{asset:'mythic',w:1312,h:1199,eye:[504,529],mouth:[488,584],nose:[493,567],mark:[532,394],cheek:[339,553,630,637],scale:.82,angle:14.3},
  2:{asset:'baby',w:1353,h:1162,eye:[595.5,598],mouth:[582,663],nose:[590,637],mark:[626,425],cheek:[391,630,750,730],scale:.95,angle:15.5}
};
function deerCreature(l,palette){
 const g=deerStages[l.form],base=fixedFox({...l,creature:0,form:0});
 const defs=base.slice(base.indexOf('<defs>')+6,base.indexOf('</defs>'));
 const mark=base.slice(base.indexOf('<g data-decoration="mark"'),base.indexOf('<g data-decoration="cheek"'));
 const [ex,ey]=g.eye,[mx,my]=g.mouth;
 const img=(blank,extra='')=>`<image href="assets/species/deer-${g.asset}-${blank?'face':'original'}-hd-v1.webp" width="${g.w}" height="${g.h}" style="filter:${palette}" ${extra}/>`;
 const mask=(id,cx,cy,rw,rh)=>`<mask id="deer-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${g.w}" height="${g.h}"><g fill="white" filter="url(#deer-feather)" transform="rotate(${g.angle} ${cx} ${cy})"><rect x="${cx-rw/2}" y="${cy-rh/2}" width="${rw}" height="${rh}" rx="${rh*.18}"/></g></mask>`;
 const transform=(cx,cy,ox,oy)=>`translate(${cx} ${cy}) rotate(${g.angle}) scale(${g.scale}) translate(${-ox} ${-oy})`;
 const eyes=l.eyes||l.iris||l.palette||l.mark,cheeks=l.cheek||l.palette;
 const eyeArt=eyes?(l.eyes===0?'<g fill="#FFF4DE"><ellipse cx="418" cy="354" rx="25" ry="13"/><ellipse cx="672" cy="354" rx="25" ry="13"/></g>':'')+tintFoxEyes(refinedFoxEyes(l.eyes),l.iris):'';
 const masks=mask('original-mouth',mx,my,90*g.scale,48*g.scale)+mask('eyes',ex,ey-45*g.scale,580*g.scale,370*g.scale)+mask('mouth',mx,my+5*g.scale,150*g.scale,68*g.scale)+mask('mark',...g.mark,240*g.scale,205*g.scale)+[0,1].map(i=>mask('cheek-'+i,g.cheek[i*2],g.cheek[i*2+1],140*g.scale,100*g.scale)).join('');
 return `<svg viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="芽角鹿灵${fixedChoices.form[l.form]}，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}<filter id="deer-feather"><feGaussianBlur stdDeviation="${1.5*g.scale}"/></filter>${masks}</defs>${img(false)}${eyes?img(true,'mask="url(#deer-eyes)"'):''}${l.mouth?img(true,'mask="url(#deer-mouth)"'):''}${l.mark?img(true,'mask="url(#deer-mark)"'):''}${cheeks?[0,1].map(i=>img(true,`mask="url(#deer-cheek-${i})"`)).join(''):''}${!l.mouth?img(false,'mask="url(#deer-original-mouth)"'):''}<g transform="${transform(ex,ey,545,492)}">${eyeArt}</g>${l.mouth?alignedCatMouth(l.mouth,g):''}<g transform="${transform(...g.mark,545,319)}">${mark}</g>${cheeks?[0,1].map(side=>{const cx=g.cheek[side*2],cy=g.cheek[side*2+1],sourceX=side?783:305;return `<g transform="${transform(cx,cy,sourceX,578)}"><defs><clipPath id="deer-cheek-only-${side}"><rect x="${sourceX-65}" y="525" width="130" height="110"/></clipPath></defs><g clip-path="url(#deer-cheek-only-${side})"><ellipse cx="${sourceX}" cy="578" rx="39" ry="24" fill="#ECA99A"/>${refinedFoxCheeks(l.cheek)}</g></g>`;}).join(''):''}</svg>`;
}
