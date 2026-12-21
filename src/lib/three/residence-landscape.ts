import { Group, Mesh, InstancedMesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Euler, Vector3, Color, DoubleSide, DataTexture, RGBAFormat, RepeatWrapping, SRGBColorSpace } from 'three';

/** Seeded landscape. Independent of approved architectural dimensions and meshes. */
export function createResidenceLandscape() {
  let seed=1739;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const root=new Group();root.name='residence-landscape';
  const soil=new MeshStandardMaterial({color:'#514a36',roughness:1});
  const paving=new MeshStandardMaterial({color:'#9b9586',roughness:.92});
  const bark=new MeshStandardMaterial({color:'#615344',roughness:1});
  const leafMaterial=new MeshStandardMaterial({color:'#6a7850',roughness:.85,side:DoubleSide});
  const grassMaterial=new MeshStandardMaterial({color:'#76835a',roughness:.95,side:DoubleSide});
  const pixels=new Uint8Array(256*256*4);
  for(let i=0;i<pixels.length;i+=4){const n=random()*22;pixels[i]=80+n;pixels[i+1]=92+n;pixels[i+2]=53+n*.6;pixels[i+3]=255;}
  const lawnMap=new DataTexture(pixels,256,256,RGBAFormat);lawnMap.colorSpace=SRGBColorSpace;lawnMap.wrapS=lawnMap.wrapT=RepeatWrapping;lawnMap.repeat.set(35,35);lawnMap.needsUpdate=true;
  const lawn=new MeshStandardMaterial({map:lawnMap,roughness:1});
  function box(name:string,p:number[],s:number[],material:MeshStandardMaterial){const mesh=new Mesh(new BoxGeometry(...s as [number,number,number]),material);mesh.name=name;mesh.position.set(...p as [number,number,number]);mesh.receiveShadow=true;root.add(mesh);return mesh;}
  box('lawn',[0,-.12,2],[180,.14,180],lawn);
  box('front-sidewalk',[0,-.025,13.7],[26,.12,1.8],paving);
  box('west-paving',[-8.9,-.02,.1],[1.2,.13,8.1],paving);
  box('east-paving',[8.9,-.02,.1],[1.2,.13,8.1],paving);
  // Planting strips frame the existing path; the full stair width stays clear.
  box('path-west-bed',[.14,-.018,8.9],[1.2,.07,7.7],soil);
  box('path-east-bed',[5.55,-.018,8.9],[1,.07,7.7],soil);
  const blade=new BufferGeometry();
  // Curved, tapered leaf; four segments, eight triangles.
  const positions:number[]=[], indices:number[]=[];
  for(let i=0;i<=4;i++){const t=i/4,w=.11*(1-t)+.002;positions.push(-w,t, t*t*.48,w,t,t*t*.48);if(i<4){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
  blade.setAttribute('position',new Float32BufferAttribute(positions,3));blade.setIndex(indices);blade.computeVertexNormals();
  type Instance={p:Vector3;s:Vector3;r:Euler;color:Color};
  const grasses:Instance[]=[],leaves:Instance[]=[],branches:Instance[]=[];
  function tuft(x:number,z:number,height:number){for(let j=0;j<15;j++)grasses.push({p:new Vector3(x+(random()-.5)*.23,.04,z+(random()-.5)*.23),s:new Vector3(.65+random()*.65,height*(.65+random()*.6),.7+random()*.6),r:new Euler((random()-.5)*.6,random()*Math.PI*2,0),color:new Color().setHSL(.19+random()*.035,.22+random()*.15,.3+random()*.13)});}
  for(let i=0;i<22;i++){tuft(.05+(random()-.5)*.55,5.4+i*.33,.35+random()*.3);tuft(5.55+(random()-.5)*.35,5.4+i*.33,.35+random()*.3);}
  for(let i=0;i<30;i++){const side=i%2?1:-1;tuft(side*(10+random()*3),-3+random()*13,.45+random()*.4);}
  const cylinder=new CylinderGeometry(.035,.065,1,7,1);
  function branch(a:Vector3,b:Vector3,width:number){const direction=b.clone().sub(a);const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction.clone().normalize());branches.push({p:a.clone().add(b).multiplyScalar(.5),s:new Vector3(width,direction.length(),width),r:new Euler().setFromQuaternion(q),color:new Color('#7a6a53')});}
  function shrub(x:number,z:number,radius:number,height:number){for(let i=0;i<95;i++){const angle=random()*Math.PI*2,r=Math.sqrt(random())*radius;leaves.push({p:new Vector3(x+Math.cos(angle)*r,.08+height*Math.sqrt(1-r*r/(radius*radius))*random(),z+Math.sin(angle)*r),s:new Vector3(.6,.28+random()*.22,.5),r:new Euler(random()*2,angle,random()*2),color:new Color().setHSL(.2+random()*.055,.25+random()*.15,.2+random()*.17)});}}
  for(const [x,z] of [[-9.9,4.1],[-10.4,1.2],[9.9,3.4],[10.1,-1.1],[-.1,6],[5.6,5.5],[.1,10.7],[5.8,10.8]])shrub(x,z,.6,.75);
  function tree(x:number,z:number,height:number){
    const base=new Vector3(x,0,z),fork=new Vector3(x+.12,height*.55,z);branch(base,fork,4.2);
    for(let j=0;j<9;j++){const angle=j/9*Math.PI*2,tip=new Vector3(x+Math.cos(angle)*(1.3+random()),height*(.65+random()*.3),z+Math.sin(angle)*1.8);branch(fork,tip,1.4);
      for(let k=0;k<130;k++){const a=random()*Math.PI*2,rr=Math.sqrt(random())*1.3;leaves.push({p:tip.clone().add(new Vector3(Math.cos(a)*rr,(random()-.5)*1.5,Math.sin(a)*rr)),s:new Vector3(1,.35+random()*.3,1),r:new Euler(random()*Math.PI,random()*Math.PI*2,random()*Math.PI),color:new Color().setHSL(.19+random()*.055,.3,.23+random()*.18)});}
    }
  }
  tree(-11.5,1,7.6);tree(11.7,-1.5,6.4);
  function batch(name:string,geometry:BufferGeometry,material:MeshStandardMaterial,items:Instance[],shadow:boolean){const mesh=new InstancedMesh(geometry,material,items.length);mesh.name=name;const matrix=new Matrix4();items.forEach((item,i)=>{matrix.compose(item.p,new Quaternion().setFromEuler(item.r),item.s);mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,item.color);});mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);}
  batch('ornamental-grasses',blade,grassMaterial,grasses,false);
  batch('tree-and-shrub-leaves',blade,leafMaterial,leaves,true);
  batch('tree-trunks-and-branches',cylinder,bark,branches,true);
  const terrain=new Group();terrain.name='01-terrain';const planting=new Group();planting.name='14-landscape';
  for(const child of [...root.children]){
    (child.name==='lawn'||child.name.includes('paving')||child.name.includes('sidewalk')||child.name.includes('bed')?terrain:planting).add(child);
  }
  root.add(terrain,planting);
  root.userData.texture=lawnMap;
  root.userData.counts={grassBlades:grasses.length,leaves:leaves.length,branches:branches.length};
  return root;
}
export function disposeLandscape(root:Group){const geometries=new Set<BufferGeometry>(),materials=new Set<MeshStandardMaterial>();root.traverse(o=>{if(o instanceof Mesh){geometries.add(o.geometry);materials.add(o.material as MeshStandardMaterial);if(o instanceof InstancedMesh)o.dispose();}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());root.userData.texture.dispose();root.clear();}
