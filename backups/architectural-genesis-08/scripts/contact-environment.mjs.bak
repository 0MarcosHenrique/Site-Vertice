import sharp from 'sharp';
const root='qa/architectural-environment';
async function sheet(name,items,columns=3){
 const width=450,height=236,layers=[];
 for(let i=0;i<items.length;i++){
  const [label,path]=items[i],left=(i%columns)*width,top=Math.floor(i/columns)*height;
  layers.push({input:await sharp(path).resize(width,206,{fit:'contain',background:'#171916'}).png().toBuffer(),left,top:top+30});
  layers.push({input:Buffer.from(`<svg width="450" height="30"><rect width="450" height="30" fill="#171916"/><text x="12" y="21" font-family="Arial" font-size="15" fill="#eee9dc">${label}</text></svg>`),left,top});
 }
 await sharp({create:{width:columns*width,height:Math.ceil(items.length/columns)*height,channels:3,background:'#171916'}}).composite(layers).png().toFile(`${root}/${name}.png`);
}
await sheet('contact-compositions',['minimal','architectural','cinematic'].flatMap(p=>['front','right','left'].map(v=>[`${p} / ${v}`,`${root}/${p}-${v}.png`])));
await sheet('contact-timeline',[0,10,25,40,50,60,75,90,100].map(n=>[`${n}%`,`${root}/progress-${n}.png`]));
await sheet('contact-details',['path','grass','vegetation','minerals','contact','shadows'].map(n=>[n,`${root}/detail-${n}.png`]));
await sheet('contact-comparison',[
 ['04A / apoio experimental',`${root}/04a-before.png`],['04B / ambiente completo',`${root}/progress-100.png`],
 ['04A / vista direita','qa/cinematic-rendering/golden-right.png'],['04B / vista direita',`${root}/architectural-right.png`],
 ['Cinematic / árvores opcionais',`${root}/cinematic-front.png`],['Cinematic / sem árvores',`${root}/cinematic-without-trees.png`],
],2);
await sheet('contact-lighting',['daylight','golden','dusk'].map(n=>[n,`${root}/lighting-${n}.png`]));
