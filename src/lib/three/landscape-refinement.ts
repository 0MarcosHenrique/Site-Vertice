import {
  BufferGeometry, Color, DataTexture, Euler, Float32BufferAttribute, InstancedMesh,
  DoubleSide, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial,
  Quaternion, RepeatWrapping, Vector3, type Group,
} from 'three';

function randomSequence(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Each instance is a small fan. Inner blades stand upright while older blades
// describe a longer arc which turns down beyond its highest point.
function grassFan(fine: boolean) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const random = randomSequence(fine ? 816 : 317);
  const blades = fine ? 3 : 2;
  const steps = 5;
  for (let blade = 0; blade < blades; blade++) {
    const angle = random() * 1.65 - .825;
    const height = .65 + random() * .45, reach = .32 + random() * .52;
    const width = fine ? .012 : .017;
    const offset = positions.length / 3;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const y = height * (1.8*t - (blade % 2 ? 1.35 : .88)*t*t);
      const forward = reach * t*t;
      const twist = angle + .55*t;
      const w = width * (.45 + .55*Math.sin(Math.PI*Math.min(1,t*2+.05))) * (1-t*t) + .0004;
      for (const side of [-1,0,1]) {
        const fold = side===0 ? w*.40 : 0;
        positions.push(Math.sin(angle)*forward + side*w*Math.cos(twist) + Math.sin(4*t+blade)*.033*t,
          y + fold, Math.cos(angle)*forward - side*w*Math.sin(twist) + fold);
        const value = (.32 + .68*Math.sqrt(t))*(side===0 ? 1.04 : .93);
        colors.push(value*(.81+.16*t),value,value*(.77-.08*t));
      }
      if(j<steps) for(let k=0;k<2;k++){
        const a=offset+j*3+k;
        indices.push(a,a+3,a+1,a+1,a+3,a+4);
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

// Weathered blocks built from unequal horizontal sections with a displaced
// crown, eroded corners and a tilted bedding plane. The base lies below soil.
function basalt(seed: number) {
  const ring=24, positions:number[]=[], colors:number[]=[], indices:number[]=[];
  const slab=seed%3===0;
  const sections=[[-.38,.57],[-.24,.90],[.08,1],[.34,slab?.99:.93],[.56,slab?.92:.81],[.68,slab?.81:.61],[.74,slab?.52:.25]];
  const random=randomSequence(seed);
  const phase=random()*6.28;
  for(const [j,[y,radius]] of sections.entries()){
    for(let i=0;i<ring;i++){
      const a=2*Math.PI*i/ring, cos=Math.cos(a), sin=Math.sin(a);
      const ridge=.94+.07*Math.cos(3*a+phase)+.06*Math.sin(5*a-phase);
      const x=Math.sign(cos)*Math.pow(Math.abs(cos),.78)*radius*ridge;
      const z=Math.sign(sin)*Math.pow(Math.abs(sin),.72)*radius*ridge;
      const seam=.075*Math.max(0,Math.cos(2*a+phase))*(j===4?1:0);
      positions.push(x*(1-seam)+(slab?-.32:.26)*y,(slab?.75:1)*y+.105*x-.07*z+.045*Math.sin(3*a+.6*j)*radius,z+.12*y);
      const v=.77+random()*.16;
      colors.push(v,v*.97,v*.93);
      if(j<sections.length-1){
        const k=j*ring+i,l=j*ring+(i+1)%ring;
        indices.push(k,k+ring,l,l,k+ring,l+ring);
      }
    }
  }
  const start=(sections.length-1)*ring;
  for(let i=1;i<ring-1;i++)indices.push(start,start+i+1,start+i);
  const geometry=new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

// Packed linear mineral grain and organic particles, generated once. Mipmaps
// prevent near-field speckle from shimmering across a distant planting bed.
function grainTexture() {
  const size=256, bytes=new Uint8Array(size*size*4), random=randomSequence(711);
  for(let i=0;i<bytes.length;i+=4){
    const grain=random(), fleck=random();
    bytes[i]=Math.round(255*grain);
    bytes[i+1]=Math.round(255*(fleck>.91?1:fleck*.35));
    bytes[i+2]=Math.round(255*random()); bytes[i+3]=255;
  }
  const map=new DataTexture(bytes,size,size);
  map.wrapS=map.wrapT=RepeatWrapping;map.magFilter=LinearFilter;
  map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}

export function refinePlanting(root: Group){
  const fine=grassFan(true), ribbon=grassFan(false), stones=[basalt(611),basalt(914)];
  const eroded=basalt(903);
  for(const stone of stones){
    stone.morphAttributes.position=[eroded.attributes.position.clone()];
    stone.morphAttributes.normal=[eroded.attributes.normal.clone()];
  }
  eroded.dispose();
  const grain=grainTexture(), cleanup:(()=>void)[]=[];
  // Local occlusion under the approach beds. Red is for rocks and green for
  // crowns so each shadow can follow its own construction front.
  const width=128,height=160,contactBytes=new Uint8Array(width*height*4);
  const contact=new DataTexture(contactBytes,width,height);
  contact.minFilter=contact.magFilter=LinearFilter;
  function footprint(x:number,z:number,rx:number,rz:number,channel:number){
    const cx=(x+2)*width/10,cy=(z-4)*height/11,sx=rx*width/10,sy=rz*height/11;
    for(let j=Math.max(0,Math.floor(cy-2*sy));j<Math.min(height,cy+2*sy);j++){
      for(let i=Math.max(0,Math.floor(cx-2*sx));i<Math.min(width,cx+2*sx);i++){
        const k=(j*width+i)*4+channel,d=((i+.5-cx)/sx)**2+((j+.5-cy)/sy)**2;
        contactBytes[k]=Math.max(contactBytes[k],Math.round(255*Math.exp(-1.35*d)));
      }
    }
  }
  function surface(mat:MeshStandardMaterial,soil:boolean){
    const previous=mat.onBeforeCompile, key=mat.customProgramCacheKey;
    mat.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      shader.uniforms.bedGrain={value:grain};
      shader.fragmentShader='uniform sampler2D bedGrain;\n'+shader.fragmentShader;
      if(soil){
        shader.uniforms.bedContact={value:contact};
        shader.fragmentShader='uniform sampler2D bedContact;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('groundColor*=baseShadow*pathShadow;',`
          vec2 earth=texture2D(bedGrain,p*1.3).rg;
          float margin=abs(p.x - (p.x<2.6 ? -.22 : 5.65) - sin(p.y*.65)*.22);
          float bed=(1.-smoothstep(.36,.93,margin+.19*(broad-.5)))*smoothstep(4.5,5.5,p.y)*(1.-smoothstep(13.,14.,p.y));
          vec3 humus=vec3(.031,.020,.012)*(.40+.65*earth.r+1.2*earth.g+.6*artNoise(p*6.));
          groundColor=mix(groundColor,humus,bed*artPhase*.69);
          vec2 occlusion=texture2D(bedContact,(p-vec2(-2.,4.))/vec2(10.,11.)).rg;
          float dist=length(vec2(p.x*.7,max(0.,p.y-3.)));
          vec2 fronts=24.1*clamp((environmentTime-vec2(8.,9.4))/vec2(3.,2.6),0.,1.)-.1;
          occlusion*=smoothstep(vec2(dist),vec2(dist+.38),fronts);
          groundColor*=1.-max(.72*occlusion.r,.5*occlusion.g);
          groundColor*=baseShadow*pathShadow;`);
      }else{
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 coord=vEnvironmentPosition;
          vec3 axis=abs(cross(dFdx(coord),dFdy(coord)));
          axis/=max(dot(axis,vec3(1.)),1e-10);
          vec2 uv=coord.xz+coord.y*vec2(.43,.76);
          vec2 mineral=texture2D(bedGrain,coord.xy*1.1).rg*axis.z+
            texture2D(bedGrain,coord.yz*1.1).rg*axis.x+texture2D(bedGrain,coord.xz*1.1).rg*axis.y;
          float mottling=texture2D(bedGrain,uv*.034).b;
          float seam=abs(sin(20.*(uv.x*.35+uv.y)+3.*mottling));
          diffuseColor.rgb*=.71+.32*mineral.r+.46*mottling;
          diffuseColor.rgb+=vec3(.013,.012,.011)*mineral.g;
          diffuseColor.rgb*=.86+.14*smoothstep(.02,.13,seam);
          diffuseColor.rgb*=mix(.54,1.,smoothstep(-.015,.095,vEnvironmentPosition.y));`);
      }
    };
    mat.customProgramCacheKey=()=>key.call(mat)+'-planting-'+(soil?'soil':'basalt');
    mat.needsUpdate=true;
    cleanup.push(()=>{mat.onBeforeCompile=previous;mat.customProgramCacheKey=key;mat.needsUpdate=true});
  }
  const terrain=root.getObjectByName('environment-terrain') as Mesh<BufferGeometry,MeshStandardMaterial>;
  surface(terrain.material,true);
  const matrix=new Matrix4(),p=new Vector3(),s=new Vector3(),q=new Quaternion(),rot=new Euler(),tint=new Color();
  const mineralMaterial=new MeshStandardMaterial({color:'#938f84',roughness:.96,vertexColors:true});
  const plants=new MeshStandardMaterial({color:'#abae84',roughness:.90,vertexColors:true,side:DoubleSide});
  const random=randomSequence(6391);
  const initialized=new Set<MeshStandardMaterial>();
  type Footprint = [x: number, z: number, rx: number, rz: number, channel: number];
  const beds: { mesh: InstancedMesh; marks: Footprint[]; visibleCount: number }[] = [];
  for(const mesh of root.children){
    if(!(mesh instanceof InstancedMesh))continue;
    const isRock=mesh.name.includes('minerals'), isShrub=mesh.name.includes('shrubs');
    if(!isRock&&!isShrub&&!mesh.name.includes('ornamental'))continue;
    const tier=Number(mesh.name.slice(-1));
    const oldMaterial=mesh.material as MeshStandardMaterial,oldGeometry=mesh.geometry;
    const originalMatrices = mesh.instanceMatrix.array.slice();
    const originalColors = mesh.instanceColor?.array.slice();
    const originalMorph = mesh.morphTexture;
    const marks: Footprint[] = [];
    beds.push({mesh, marks, visibleCount: -1});
    const material=isRock?mineralMaterial:plants;
    if(!initialized.has(material)){
      material.onBeforeCompile=oldMaterial.onBeforeCompile;
      material.customProgramCacheKey=oldMaterial.customProgramCacheKey;
      if(isRock)surface(material,false);
      initialized.add(material);
    }
    mesh.geometry=isRock?stones[tier%2]:isShrub||tier===0?fine:ribbon;
    mesh.material=material;
    const morphSource=isRock?new Mesh(mesh.geometry,material):undefined;
    for(let i=0;i<mesh.instanceMatrix.count;i++){
      mesh.getMatrixAt(i,matrix);matrix.decompose(p,q,s);
      if(isRock){
        if(morphSource?.morphTargetInfluences){
          morphSource.morphTargetInfluences[0]=random();
          mesh.setMorphAt(i,morphSource);
        }
        p.y=-.045;
        s.y*=.94+random()*.50;s.x*=.78+random()*.52;
        p.z+=(random()-.5)*.43;p.x+=(p.x<2?-1:1)*random()*.25;
        rot.setFromQuaternion(q,'YXZ');rot.x=random()*.36-.18;rot.z=random()*.48-.24;q.setFromEuler(rot);
        tint.setHSL(.085+random()*.035,.065+random()*.08,.13+random()*.15);
        marks.push([p.x,p.z,s.x*1.16,s.z*1.16,0]);
      }else{
        // Offset individual crowns together, then splay the outer foliage.
        const zRegion=Math.round(p.z/.56);
        p.x+=.12*Math.sin(3.1*zRegion+p.x*.3)+(random()-.5)*.09;
        p.z+=.095*Math.cos(zRegion*2.7);p.y=-.028;
        const azimuth=isShrub?random()*Math.PI*2:Math.atan2(matrix.elements[8],matrix.elements[10])+random()*.42;
        rot.set(.12+random()*.4,azimuth,random()*.35-.175,'YXZ');
        if(isShrub)s.set(.62,.18+random()*.17,.22+random()*.16);
        q.setFromEuler(rot);
        tint.setHSL(.19+random()*.035,.18+random()*.13,.20+random()*.17);
        marks.push([p.x,p.z,.22,.23,1]);
      }
      mesh.setColorAt(i,tint);mesh.setMatrixAt(i,matrix.compose(p,q,s));
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true;
    if(mesh.morphTexture)mesh.morphTexture.needsUpdate=true;
    mesh.computeBoundingSphere();mesh.computeBoundingBox();
    cleanup.push(()=>{
      mesh.geometry=oldGeometry;
      mesh.material=oldMaterial;
      mesh.instanceMatrix.array.set(originalMatrices);
      mesh.instanceMatrix.needsUpdate=true;
      if(originalColors && mesh.instanceColor){
        mesh.instanceColor.array.set(originalColors);
        mesh.instanceColor.needsUpdate=true;
      }
      if(mesh.morphTexture!==originalMorph) mesh.morphTexture?.dispose();
      mesh.morphTexture=originalMorph;
      mesh.computeBoundingSphere();
      mesh.computeBoundingBox();
    });
  }
  const previousRender = terrain.onBeforeRender;
  terrain.onBeforeRender = function (...args) {
    previousRender.apply(this,args);
    if (beds.every(bed => bed.visibleCount === (bed.mesh.visible ? bed.mesh.count : 0))) return;
    contactBytes.fill(0);
    for (const bed of beds) {
      bed.visibleCount = bed.mesh.visible ? bed.mesh.count : 0;
      for (let i=0; i<bed.visibleCount; i++) footprint(...bed.marks[i]);
    }
    contact.needsUpdate=true;
  };
  cleanup.push(()=>{terrain.onBeforeRender=previousRender});
  return ()=>{cleanup.reverse().forEach(fn=>fn());[fine,ribbon,...stones,grain,contact,plants,mineralMaterial].forEach(r=>r.dispose())};
}
