// Each age uses an independent high-resolution original and aligned face layer.
const catStages={
  0:{asset:'soft',box:[0,0,1086,1448],eye:[476.5,488.5],mouth:[460,566],nose:[465,537],mark:[540,307],cheek:[280,555,625,642],scale:1.123,angle:13.6},
  1:{asset:'mythic',box:[0,0,1536,1024],eye:[559,594],mouth:[548,643],nose:[548,626],mark:[598,506],cheek:[438,610,641,682],scale:.66,angle:19.5},
  2:{asset:'baby',box:[0,0,1254,1254],eye:[591.5,479],mouth:[568,553],nose:[575,526],mark:[625,300],cheek:[386,540,727,630],scale:1.135,angle:17}
};
function alignedCatMouth(index,g){
 // Align the top of each mouth below the nose; taller mouths grow downwards.
 const top=[0,-6.3,-1.9,-4.8,.1,-2.3,-5.8,-1.8,-7.8,-3.8,-1.9,-1.9][index];
 return `<g data-cat-mouth transform="translate(${g.nose.join(' ')}) rotate(${g.angle}) scale(${g.scale})"><g transform="translate(0 10) scale(.72) translate(-544 ${-554-top*6.04})">${refinedFoxMouth(index)}</g></g>`;
}
function catCreature(l,palette){
 const g=catStages[l.form],base=fixedFox({...l,creature:0,form:0});
 const defs=base.slice(base.indexOf('<defs>')+6,base.indexOf('</defs>'));
 const mark=base.slice(base.indexOf('<g data-decoration="mark"'),base.indexOf('<g data-decoration="cheek"'));
 const [x,y,w,h]=g.box,[ex,ey]=g.eye,[mx,my]=g.mouth;
 const img=(blank,extra='',filter=palette)=>`<image href="assets/species/cat-${g.asset}-${blank?'face':'original'}-hd-v1.webp" width="${w}" height="${h}" style="filter:${g.asset==='mythic'?'url(#cat-cutout)':''} ${filter==='none'?'':filter}" ${extra}/>`;
 const mask=(id,cx,cy,rw,rh)=>`<mask id="cat-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><g fill="white" filter="url(#cat-feather)" transform="rotate(${g.angle} ${cx} ${cy})"><rect x="${cx-rw/2}" y="${cy-rh/2}" width="${rw}" height="${rh}" rx="${rh*.18}"/></g></mask>`;
 const transform=(cx,cy,ox,oy)=>`translate(${cx} ${cy}) rotate(${g.angle}) scale(${g.scale}) translate(${-ox} ${-oy})`;
 const eyes=l.eyes||l.iris||l.palette;
 // The approved cat art already includes whiskers and blush strokes.
 const cheekArt=[3,5].includes(l.cheek)?'':refinedFoxCheeks(l.cheek);
 const eyeArt=eyes?(l.eyes===0?'<g fill="#FFF4DE" stroke="#CB9D74" stroke-width="2"><ellipse cx="418" cy="354" rx="25" ry="13"/><ellipse cx="672" cy="354" rx="25" ry="13"/></g>':'')+tintFoxEyes(refinedFoxEyes(l.eyes),l.iris):'';
 const masks=mask('original-mouth',mx,my,90*g.scale,48*g.scale)+mask('eyes',ex,ey-45*g.scale,580*g.scale,370*g.scale)+mask('mouth',mx,my+5*g.scale,150*g.scale,68*g.scale)+mask('mark',...g.mark,95*g.scale,110*g.scale);
 return `<svg viewBox="${g.box.join(' ')}" role="img" aria-label="猫灵${fixedChoices.form[l.form]}，${fixedChoices.eyes[l.eyes]}，${fixedChoices.mouth[l.mouth]}，${fixedChoices.palette[l.palette]}，${fixedChoices.iris[l.iris]}"><defs>${defs}<filter id="cat-cutout" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1"/></feComponentTransfer></filter><filter id="cat-feather"><feGaussianBlur stdDeviation="${1.5*g.scale}"/></filter>${masks}<clipPath id="cat-stage"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#cat-stage)">${img(false)}${eyes?img(true,'mask="url(#cat-eyes)"'):''}${l.mouth?img(true,'mask="url(#cat-mouth)"'):''}${l.form===1?img(true,'mask="url(#cat-mark)"'):''}${!l.mouth?img(false,'mask="url(#cat-original-mouth)"'):''}<g transform="${transform(ex,ey,545,492)}">${eyeArt}</g>${l.mouth?alignedCatMouth(l.mouth,g):''}<g transform="${transform(...g.mark,545,319)}">${mark}</g>${[0,1].map(side=>{const cx=g.cheek[side*2],cy=g.cheek[side*2+1],sourceX=side?783:305;return `<g transform="${transform(cx,cy,sourceX,578)}"><defs><clipPath id="cat-cheek-${side}"><rect x="${sourceX-65}" y="525" width="130" height="110"/></clipPath></defs><g clip-path="url(#cat-cheek-${side})">${cheekArt}</g></g>`;}).join('')}</g></svg>`;
}
