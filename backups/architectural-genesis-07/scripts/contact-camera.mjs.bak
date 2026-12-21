import sharp from 'sharp';
const root='qa/camera-choreography';
async function sheet(name,items,columns=3,width=480,height=276){
 const layers=[];
 for(let i=0;i<items.length;i++){
  const [label,file]=items[i],left=i%columns*width,top=Math.floor(i/columns)*height;
  layers.push({input:await sharp(`${root}/${file}.png`).resize(width,height-30,{fit:'contain',background:'#171916'}).png().toBuffer(),left,top:top+30});
  layers.push({input:Buffer.from(`<svg width="${width}" height="30"><rect width="100%" height="100%" fill="#171916"/><text x="12" y="21" font-family="Arial" font-size="15" fill="#eee9dc">${label}</text></svg>`),left,top});
 }
 await sharp({create:{width:columns*width,height:Math.ceil(items.length/columns)*height,channels:3,background:'#171916'}}).composite(layers).png().toFile(`${root}/${name}.png`);
}
for(const preset of ['monumental','orbit','reveal'])await sheet(`contact-${preset}`,['right','left'].flatMap(side=>[0,10,25,50,75,90,100].map(n=>[`${preset} / ${side} / ${n}%`,`${preset}-${side}-${n}`])),7,350,210);
await sheet('contact-finals',['right','left'].flatMap(side=>['monumental','orbit','reveal'].map(p=>[`${p} / ${side}`,`${p}-${side}-fullscreen`])),3,600,380);
await sheet('contact-comparison',[['04B / camera anterior','04b-before'],['05 / Monumental esquerda','monumental-left-100'],['04B / camera tecnica direita','04b-technical-right'],['05 / Monumental direita','monumental-right-100']],2);
await sheet('contact-lighting',['daylight','golden','dusk'].map(p=>[p,`lighting-${p}`]));
await sheet('contact-landscape',[...['minimal','architectural','cinematic'].map(p=>[p,`landscape-${p}`]),['Cinematic / sem arvores','without-trees']]);
await sheet('contact-responsive',[...['360','390','768','1024','1440','1920','2560'].map(p=>[`${p} px`,`responsive-${p}`]),['Retrato / tela cheia','portrait-fullscreen']],4,360,420);
await sheet('contact-mobile',['right','left'].flatMap(side=>['monumental','orbit','reveal'].map(p=>[`${p} / ${side}`,`mobile-${p}-${side}`])),3,360,420);
