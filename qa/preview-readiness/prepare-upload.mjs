import {readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files=[];
async function walk(path){for(const entry of await readdir(path,{withFileTypes:true})){const p=path+'/'+entry.name;if(entry.isDirectory())await walk(p);else if(!entry.name.startsWith('.'))files.push(p)}}
await walk('src');await walk('public');
files.push('package.json','package-lock.json','astro.config.mjs','tsconfig.json','.nvmrc','vercel.json');
const result=[];for(const file of files){const bytes=await readFile(file);result.push({file,size:bytes.length,sha:createHash('sha1').update(bytes).digest('hex'),data:bytes.toString('base64')})}
process.stdout.write(JSON.stringify(result));
