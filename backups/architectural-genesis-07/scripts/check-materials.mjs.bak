import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {TextureLoader,Texture,Mesh,MeshPhysicalMaterial} from 'three';
import {createResidenceObject,disposeResidence} from '../src/lib/three/residence-geometry.ts';
assert.equal(await readFile('src/lib/three/residence-architecture.ts','utf8'),await readFile('qa/materials/approved-architecture.ts.txt','utf8'),'Approved dimensions and parts must remain identical');
const original=TextureLoader.prototype.load, textures=[];
TextureLoader.prototype.load=function(url){const texture=new Texture();texture.name=url;textures.push(texture);return texture;};
let root;
try { root=createResidenceObject(()=>{}); } finally {TextureLoader.prototype.load=original;}
const materials=new Set();let triangles=0;
root.traverse(object=>{if(object instanceof Mesh){materials.add(object.material);triangles+=(object.geometry.index?.count||object.geometry.attributes.position.count)/3*(object.count||1);}});
assert.equal(triangles,4928);assert.equal(textures.length,6);assert.equal(materials.size,8);
assert.ok([...materials].some(m=>m instanceof MeshPhysicalMaterial&&m.transmission>.9&&m.metalness===0));
const disposals=new Map();for(const resource of [...textures,...materials])resource.addEventListener('dispose',()=>disposals.set(resource,(disposals.get(resource)||0)+1));
disposeResidence(root);assert.equal(disposals.size,14);assert.ok([...disposals.values()].every(n=>n===1));
const manifest=JSON.parse(await readFile('public/textures/residence/manifest.json','utf8'));
const report={geometryUnchanged:true,triangles,sharedMaterials:materials.size,textures:textures.length,textureBytes:manifest.textures.reduce((sum,t)=>sum+t.bytes,0),estimatedTextureVRAMMiB:32,disposedTexturesAndMaterials:disposals.size};
await writeFile('qa/materials/material-check.json',JSON.stringify(report,null,2));console.log(report);
