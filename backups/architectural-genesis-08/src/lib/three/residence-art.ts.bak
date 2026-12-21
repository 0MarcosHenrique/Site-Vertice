import {
  BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh, LineSegments,
  Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry,
  ShaderMaterial, type Scene,
} from 'three';
import {directions,type Direction} from './residence-art-presets.ts';
import {atmosphere,styleSurface,styleTerrain} from './residence-art-shaders.ts';
import type {CinematicOptions} from './residence-cinematic.ts';

export function artUniforms(){
  return {
    artSky:{value:new Color()},artHorizon:{value:new Color()},artFloor:{value:new Color()},
    artPhase:{value:0},artNoir:{value:0},artStudio:{value:0},artMineral:{value:1},
    artWood:{value:1},artLight:{value:0},artRefine:{value:1},
  };
}
function rise(start:number,end:number,time:number){
  const p=Math.min(1,Math.max(0,(time-start)/(end-start)));
  return p*p*(3-2*p);
}

// Only the temporary study materials are touched. The three owning branches remount together.
export function createArtDirection(scene:Scene){
  const u=artUniforms();
  const house=scene.getObjectByName('residence')!;
  const rig=scene.getObjectByName('cinematic-study')!;
  const ground=scene.getObjectByName('environment-terrain') as Mesh;
  const sun=rig.children.find(o=>o instanceof DirectionalLight) as DirectionalLight;
  const fill=rig.children.find(o=>o instanceof HemisphereLight) as HemisphereLight;
  const glass:MeshPhysicalMaterial[]=[];
  const root=new Group();
  root.name='visual-study';
  scene.add(root);
  const sky=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:'varying vec4 artClip; void main(){gl_Position=vec4(position.xy,1.,1.);artClip=gl_Position;}',
    fragmentShader:atmosphere+`
      void main(){
        gl_FragColor=vec4(backdrop(),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  root.add(sky);
  if(!(ground.material instanceof MeshStandardMaterial))throw Error('Terreno incompatível');
  styleTerrain(ground.material,u);
  const foliage=(scene.getObjectByName('environment-ornamental-0') as Mesh)?.material;
  const rocks=ground.parent!.children.find(o=>o.name.startsWith('environment-minerals-')) as Mesh;
  if(rocks.material instanceof MeshStandardMaterial)rocks.material.color.set('#786859');
  if(foliage instanceof MeshStandardMaterial)foliage.color.set('#82765a');
  house.traverse(o=>{
    if(o instanceof LineSegments){
      o.material.toneMapped=false;
      const color=o.geometry.getAttribute('color');
      for(let i=0;i<color.count;i++){
        const gain=color.getX(i)>.35?1.6:3.6;
        color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain*.97,color.getZ(i)*gain*.91);
      }
      color.needsUpdate=true;
    }
    if(!(o instanceof Mesh))return;
    const assembly=o instanceof InstancedMesh?o.parent!:o.parent!.parent!;
    styleSurface(o.material,assembly.name,u);
    if(o.material instanceof MeshPhysicalMaterial)glass.push(o.material);
  });
  // Replace the two recessed profiles of 04A with one batch directly below the battens.
  rig.traverse(o=>{if(o instanceof Mesh && o.material.emissiveIntensity && o.material.emissive.getHex())o.visible=false;});
  const strips=[
    [.84,7.124,3.24,10.22,.026,.03],[5.95,7.124,1.17,.03,.026,4.17],
    [-3.54,.64,2.80,4.54,.019,.03],[-4.4,3.154,3.77,6.65,.018,.02],
    [2.68,6.59,2.38,2.39,.022,.025],[5.3,5.02,-.28,2.21,.022,.025],
  ];
  for(let i=0;i<4;i++)strips.push([2.65,.552-i*.15,4.364+i*.4,3.52,.009,.012]);
  const lamps=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),strips.length);
  const matrix=new Matrix4();
  strips.forEach(([x,y,z,w,h,d],i)=>lamps.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z)));
  root.add(lamps);
  // Recessed interior light wells. One shared shader gives each bay a ceiling wash and shadow return.
  const recess=new ShaderMaterial({
    uniforms:u,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      uniform float artLight;
      void main(){
        float x=local.x,y=local.y;
        float slats=.68+.32*smoothstep(.07,.11,fract(x*24.));
        float side=smoothstep(.14,.145,x)*(1.-smoothstep(.76,.77,x));
        float wall=mix(slats*.16,.29+.32*x,side);
        float head=exp(-6.*abs(.89-y));
        float cove=1.-smoothstep(.006,.012,abs(y-.895));
        float pendant=(1.-smoothstep(.012,.019,abs(x-.6)))*smoothstep(.5,.52,y)*(1.-smoothstep(.69,.7,y));
        float cable=(1.-smoothstep(.001,.003,abs(x-.6)))*step(.69,y);
        vec3 value=vec3(.012,.009,.008)+vec3(1.,.46,.18)*artLight*
          (wall*(.09+.85*head+.42*exp(-8.*abs(x-.6)))+cove*1.65+pendant*2.5);
        gl_FragColor=vec4(value*(1.-.85*cable),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const rooms=[[2.68,1.88,.84,2.52,2.48],[2.68,5.1,.84,2.52,3.08],
    [5.3,1.84,-1.13,2.29,2.31],[5.3,4.3,-1.13,2.29,1.6],[-3.8,5.79,-1.64,4.57,2.26]];
  const linens=new PlaneGeometry();
  const wells=new InstancedMesh(linens,recess,rooms.length);
  rooms.forEach(([x,y,z,w,h],i)=>wells.setMatrixAt(i,matrix.makeScale(w,h,1).setPosition(x,y,z)));
  root.add(wells);
  // Narrow pleated sheers recessed from the actual glass. No additional room shell.
  const fabric=new MeshStandardMaterial({color:'#dbc5a8',roughness:1,emissive:'#ffbb76'});
  fabric.onBeforeCompile=shader=>{
    shader.vertexShader='varying float foldX;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfoldX=uv.x;');
    shader.fragmentShader='varying float foldX;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float folds=foldX*39.+.55*sin(foldX*16.);
      outgoingLight*=.6+.27*sin(folds)+.12*sin(folds*2.);
      #include <opaque_fragment>`);
  };
  const panels=[[1.77,1.88,2.25,.69,2.4],[3.65,1.88,2.25,.58,2.4],[1.78,5.1,2.22,.72,3.03],
    [3.61,5.1,2.22,.64,3.03],[6.06,1.83,-.45,.72,2.24],[4.49,4.3,-.45,.61,1.5],[-2.02,5.79,-.56,.86,2.2]];
  const curtains=new InstancedMesh(linens,fabric,panels.length);
  panels.forEach(([x,y,z,w,h],i)=>curtains.setMatrixAt(i,matrix.makeScale(w,h,1).setPosition(x,y,z)));
  root.add(curtains);
  let disposed=false;
  return {
    root,uniforms:u,
    update(t:number,direction:Direction,light:CinematicOptions){
      const p=directions[direction],phase=rise(3.7,11.6,t);
      const warm=light.interior?rise(8.65,11.9,t)*p.accent:0;
      u.artPhase.value=phase;u.artLight.value=warm;u.artRefine.value=+light.refined;
      u.artStudio.value=+(direction==='studio');u.artNoir.value=+(direction==='noir');
      u.artSky.value.set(p.sky);u.artFloor.value.set(p.floor);u.artHorizon.value.set(p.horizon);
      u.artMineral.value=p.mineral;u.artWood.value=p.wood;
      sun.position.fromArray(p.key);sun.color.set(p.tint);
      fill.intensity=p.shade;
      sun.shadow.radius=4;
      for(const pane of glass){
        pane.roughness=light.refined?.028:.055;
        pane.envMapIntensity=light.refined?1.65:1.35;
        pane.transmission=light.refined?.89:.94;
        pane.thickness=light.refined?.035:.025;
      }
      lamps.visible=warm>0;
      lamps.material.color.setRGB(4.2*warm,1.46*warm,.28*warm);
      curtains.visible=light.interior&&t>7.5;
      wells.visible=curtains.visible;
      fabric.emissiveIntensity=warm*.19;
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      root.removeFromParent();
      wells.dispose();recess.dispose();
      for(const item of [sky,lamps,curtains]){
        item.geometry.dispose();item.material.dispose();
        if(item instanceof InstancedMesh)item.dispose();
      }
      root.clear();
    }
  };
}
