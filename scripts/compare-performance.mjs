import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const tag=process.argv[2]||'optimized';
const root='qa/performance-engineering/';
const rows=[];
for(const art of tag==='optimized'?['noir','realism','studio']:['noir']){
 for(const t of [0,10,25,50,75,90,100]){
  const file=art+'-ultra-'+t+'.png';
  const [a,b]=await Promise.all(['before',tag].map(async folder=>{
   const {data,info}=await sharp(root+folder+'/'+file).removeAlpha().raw().toBuffer({resolveWithObject:true});
   // Playwright rounds the canvas rectangle outwards. Drop only CSS border rows (#777).
   const stride=info.width*3;
   const border=i=>data[i]===119&&data[i+1]===119&&data[i+2]===119;
   return data.subarray(border(0)?stride:0,data.length-(border(data.length-stride)?stride:0));
  }));
  if(a.length!==b.length)throw Error('Dimensions '+file);
  let diff=0,maximum=0,pixels=0;
  for(let i=0;i<a.length;i+=3){
   let changed=false;
   for(let j=0;j<3;j++){
    const value=Math.abs(a[i+j]-b[i+j]);
    maximum=Math.max(value,maximum);diff+=value;if(value)changed=true;
   }
   if(changed)pixels++;
  }
  rows.push({file,changed:pixels,total:a.length/3,maximum,mae:diff/a.length});
 }
}
console.table(rows);
await writeFile(root+tag+'/pixels.json',JSON.stringify(rows,null,2));
if(tag==='optimized'){
 const composite=[];
 for(const [i,q] of ['ultra','high','balanced','lite'].entries()){
  const x=(i%2)*700,y=Math.floor(i/2)*312;
  composite.push({input:Buffer.from('<svg width="700" height="35"><text x="15" y="24" font-size="18" fill="#e5decf">'+q.toUpperCase()+'</text></svg>'),left:x,top:y});
  composite.push({input:await sharp(root+(i?'profiles':'optimized')+'/noir-'+q+'-100.png').resize(700).png().toBuffer(),left:x,top:y+35});
 }
 await sharp({create:{width:1400,height:624,channels:3,background:'#161715'}}).composite(composite).png().toFile(root+'profiles.png');
}
