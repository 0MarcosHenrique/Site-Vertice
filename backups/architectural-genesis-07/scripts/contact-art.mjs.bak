import sharp from 'sharp';
const root='qa/final-art-direction';
async function sheet(name,items,columns=3,width=480,height=276){
 const layers=[];
 for(let i=0;i<items.length;i++){
  const [label,file]=items[i],left=i%columns*width,top=Math.floor(i/columns)*height;
  layers.push({input:await sharp(`${root}/${file}.png`).resize(width,height-30,{fit:'contain',background:'#171916'}).png().toBuffer(),left,top:top+30});
  layers.push({input:Buffer.from(`<svg width="${width}" height="30"><rect width="100%" height="100%" fill="#171916"/><text x="12" y="21" font-family="Arial" font-size="15" fill="#eee9dc">${label}</text></svg>`),left,top});
 }
 await sharp({create:{width:columns*width,height:Math.ceil(items.length/columns)*height,channels:3,background:'#171916'}}).composite(layers).png().toFile(`${root}/${name}.png`);
}

const looks=['realism','studio','noir'];
const labels=['A   Architectural Realism','B   Monumental Studio','C   Cinematic Noir'];
const grid=(variants)=>looks.flatMap((id,i)=>variants.map(([v,label])=>[labels[i]+'   /   '+label,id+'-'+v]));
await sheet('contact-finals',looks.map((id,i)=>[labels[i],id+'-right']),1,1120,548);
await sheet('contact-views',grid([['right','Direita'],['front','Frontal'],['left','Esquerda']]),3,530,276);
await sheet('contact-gardens',grid([['garden-full','Completa'],['garden-treeless','Sem árvores'],['garden-low','Baixa'],['garden-bare','Minimalista']]),4,465,245);
await sheet('contact-mobile',grid([['mobile-360','360 px'],['mobile-390','390 px'],['mobile-768','768 px']]),3,375,411);
await sheet('contact-timeline',looks.flatMap((id,i)=>[0,10,25,50,75,90,100].map(v=>[labels[i]+'   /   '+v+'%',id+'-'+v])),7,325,180);
await sheet('contact-cycles',looks.flatMap((id,i)=>[['01','v1-'],['02','v2-'],['Final','']].map(([n,prefix])=>[labels[i]+'   /   '+n,prefix+id+'-right'])),3,530,276);
await sheet('contact-materials',grid([['previous','Materiais 05'],['right','Materiais 06']]),2,690,350);
await sheet('contact-before-after',[['05   /   10%','05-lines'],['06   /   10%','noir-10'],['05   /   Golden Hour','05-before'],['06   /   Cinematic Noir','noir-right']],2,710,361);
for(const id of looks){
 for(const [detail,left,top] of [['concreto',786,107],['ripado',362,298],['vidro',655,173],['acesso',492,449]]){
  await sharp(root+'/'+id+'-right.png').extract({left,top,width:355,height:195}).png().toFile(root+'/'+id+'-detail-'+detail+'.png');
 }
}
await sheet('contact-details',grid(['concreto','ripado','vidro','acesso'].map(d=>['detail-'+d,d])),4,355,225);
