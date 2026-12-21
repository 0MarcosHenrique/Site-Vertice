import sharp from 'sharp';
const directory='qa/cinematic-rendering';
async function sheet(name,items,columns=3){
 const width=450,height=236,tiles=[];
 for(let index=0;index<items.length;index++){
  const [label,path]=items[index],left=index%columns*width,top=Math.floor(index/columns)*height;
  tiles.push({input:await sharp(path).resize(width,206,{fit:'contain',background:'#171916'}).png().toBuffer(),left,top:top+30});
  tiles.push({input:Buffer.from(`<svg width="450" height="30"><rect width="450" height="30" fill="#171916"/><text x="12" y="21" font-family="Arial" font-size="15" fill="#eee9dc">${label}</text></svg>`),left,top});
 }
 await sharp({create:{width:columns*width,height:Math.ceil(items.length/columns)*height,channels:3,background:'#171916'}}).composite(tiles).png().toFile(`${directory}/${name}.png`);
}
await sheet('contact-presets',['daylight','golden','dusk'].flatMap(p=>['front','right','left'].map(v=>[`${p} / ${v}`,`${directory}/${p}-${v}.png`])));
await sheet('contact-timeline',[0,10,25,40,50,60,75,90,100].map(p=>[`${p}%`,`${directory}/progress-${p}.png`]));
await sheet('contact-details',['daylight','golden','dusk'].flatMap(p=>['concrete','wood','glass','interior','shadows'].map(v=>[`${p} / ${v}`,`${directory}/${p}-${v}.png`])),5);
await sheet('contact-comparison',[
 ['03 / materiais e ambiente anteriores','qa/materialization/presentation-100.png'],
 ['04A / Golden Hour + HDRI',`${directory}/progress-100.png`],
 ['04A / materiais originais no HDRI',`${directory}/materials-original.png`],
 ['04A / materiais refinados no HDRI',`${directory}/materials-refined.png`],
 ['AO experimental / descartado',`${directory}/ao-on.png`],
 ['Sem AO / selecionado',`${directory}/ao-off.png`],
],2);
