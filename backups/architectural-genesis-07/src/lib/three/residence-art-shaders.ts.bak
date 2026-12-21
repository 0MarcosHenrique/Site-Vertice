import type {Material} from 'three';
import type {artUniforms} from './residence-art.ts';

type Uniforms=ReturnType<typeof artUniforms>;

// Linear light shared by the backdrop and the far edge of the shadow receiver.
export const atmosphere = `
uniform vec3 artSky, artHorizon, artFloor;
uniform float artPhase, artNoir, artStudio;
varying vec4 artClip;
float artHash(vec2 p){
  vec3 n=fract(vec3(p.xyx)*.1031);
  n+=dot(n,n.yzx+33.33);
  return fract((n.x+n.y)*n.z);
}
float artNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(artHash(i),artHash(i+vec2(1,0)),f.x),
             mix(artHash(i+vec2(0,1)),artHash(i+1.),f.x),f.y);
}
vec3 backdrop(){
  vec2 uv=artClip.xy/artClip.w;
  float glow=exp(-1.55*dot(uv-vec2(.24,-.16),uv-vec2(.24,-.16)));
  float haze=artNoise(uv*vec2(3.,7.))*.065+artNoise(uv*vec2(12.,30.))*.015;
  float sky=1.-smoothstep(-.26,1.6,uv.y);
  float weight=mix(sky*(.68+.28*glow),glow*.86,artNoir+artStudio);
  vec3 color=mix(artSky,artHorizon,weight*(.945+haze));
  return mix(vec3(.003,.0034,.0038),color,artPhase);
}
`;
export function styleTerrain(material:Material, uniforms:Uniforms){
  const previous=material.onBeforeCompile;
  material.customProgramCacheKey=()=> 'art-terrain-06';
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec4 artClip;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nartClip=gl_Position;');
    shader.fragmentShader=atmosphere+shader.fragmentShader
      .replace('#include <fog_fragment>','')
      .replace('#include <opaque_fragment>',`
        
        float pool=exp(-.011*dot(p-vec2(1.,4.),p-vec2(1.,4.)));
        float contact=length(max(abs(p-vec2(0.,.15))-vec2(8.25,3.85),0.));
        float baseShadow=1.-.87*exp(-contact*2.4);
        float pathShadow=1.-.68*exp(-max(0.,abs(p.x-2.68)-1.87)*4.)*smoothstep(3.8,4.3,p.y)*(1.-smoothstep(12.8,13.5,p.y));
        float textureNoise=artNoise(p*42.)-.5;
        vec3 stoneFloor=artFloor*(.42+.65*pool)*(.91+.19*broad+.1*textureNoise);
        vec3 groundColor=mix(outgoingLight*vec3(.57,.46,.29),stoneFloor*(.24+dot(outgoingLight,vec3(2.2))),artStudio+artNoir);
        groundColor*=baseShadow*pathShadow;
        groundColor+=vec3(.11,.047,.014)*exp(-length(p-vec2(2.7,4.2))*.58)*artNoir;
        // Keep the foreground and planting bed grounded, even at grazing angles.
        float fade=smoothstep(10.,23.,length(vec2(.71*p.x,min(0.,p.y))));
        fade=max(fade,smoothstep(17.,52.,length(p)));
        float turf=mix(.79,1.14,artNoise(p*vec2(11.,24.)))*(.72+.52*artNoise(p*2.3));
        groundColor*=mix(turf,1.,artNoir+artStudio);
        groundColor*=1.-.5*smoothstep(7.,16.,p.y)*artNoir;
        groundColor+=artNoir*vec3(.037,.016,.007)*exp(-abs(p.y-4.2)*1.4)*exp(-abs(p.x+3.35)*.4);
        outgoingLight=mix(mix(vec3(.009),groundColor,artPhase),backdrop(),fade);
        #include <opaque_fragment>`);
  };
}

const common=`
varying vec3 artPoint;
varying float artPiece;
uniform float artMineral,artWood,artLight,artRefine,artNoir,artStudio;
float mottling(vec2 p){
  vec2 ip=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 h=fract(sin(dot(ip,vec2(41.,289.))+vec4(0.,41.,289.,330.))*4375.55);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
}
`;

const mineral=`
  float mineralNoise=.42*(mottling(q*1.6)-.5)+.34*(mottling(q*7.2)-.5)+.23*(mottling(q*61.)-.5);
  float pore=smoothstep(.83,.97,mottling(q*95.));
  diffuseColor.rgb*=mix(1.,artMineral*(1.+mineralNoise-.35*pore),finishAmount);
  roughnessFactor=mix(roughnessFactor,.77+.22*mineralNoise,finishAmount);
`;
const grain=`
  float fibre=q.x+.011*mottling(q*vec2(7.,1.5));
  float rings=mottling(vec2(fibre*85.,q.y*1.8))-.5;
  float variation=.72+.55*artPiece+.44*rings;
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.36,.91,.62)*variation*artWood,finishAmount);
  roughnessFactor=mix(roughnessFactor,.49+.1*rings,finishAmount);
`;
const glass=`
  vec3 viewRay=normalize(cameraPosition-artPoint);
  float angle=abs(viewRay.z);
  float skyLine=smoothstep(-.08,.14,-viewRay.y+.012*sin(viewRay.x*43.));
  vec3 reflected=mix(vec3(.015,.019,.022),vec3(.34,.45,.57),skyLine)*mix(1.,.3,artNoir);
  float edge=pow(max(0.,1.-angle),3.);
  #ifdef USE_ENVMAP
    vec3 reflection=getIBLRadiance(normalize(vViewPosition),normal,.018);
    reflected+=min(reflection,vec3(1.8))*.42;
    #ifdef ENVMAP_TYPE_PMREM
      // Parallax-correct the courtyard reflection against a finite probe outside the facade.
      vec3 reflectedRay=reflect(-viewRay,transformNormalByInverseViewMatrix(normal,viewMatrix));
      vec3 hit=artPoint+reflectedRay*(10.-artPoint.z)/max(.2,reflectedRay.z);
      vec3 localRay=normalize(hit-vec3(0.,2.35,4.4));
      vec3 courtyard=textureLod(envMap,envMapRotation*localRay,0.).rgb;
      reflected+=min(courtyard,vec3(2.))*envMapIntensity*.9;
    #endif
  #endif
  float inside=exp(-.58*abs(ap.y-2.86))+.87*exp(-.64*abs(ap.y-6.32));
  vec3 bounce=vec3(.08,.028,.009)*inside*artLight*(.58+.42*sin(ap.x*3.1));
  outgoingLight+=bounce*finishAmount;
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(.72,.69,.65)+reflected*(.29+.6*edge),finishAmount);
`;
const stone=`
  float vein=abs(mottling(q*vec2(3.,2.4)+mottling(q*4.)*.61+mottling(q*22.)*.23)-.5);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.47,.51)+vec3(.62,.49,.36)*(1.-smoothstep(.0,.045,vein)),finishAmount);
`;

// Chain after the transient Formation material so the original mask and depth pass still match.
export function styleSurface(material:Material, assembly:string, uniforms:Uniforms){
  const previous=material.onBeforeCompile, key=material.customProgramCacheKey();
  const wood=material.name.includes('wood'), pane=material.name.includes('glass');
  const concrete=material.name.includes('concrete');
  const horizontal=assembly==='garden-path';
  const backing=assembly.includes('backing')||assembly==='ground-left-wall';
  const soffit=assembly==='roof-soffit-battens'||assembly==='upper-cantilever';
  const kind=horizontal?grain+'diffuseColor.rgb*=mix(vec3(1.),vec3(.25,.29,.31)*(1.-artNoir*.46),finishAmount);':wood?grain:concrete?mineral:material.name.includes('stone')?stone:'';
  material.customProgramCacheKey=()=>`art-06-${key}-${material.name}-${backing}-${soffit}-${horizontal}`;
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 artPoint; varying float artPiece;\n'+shader.vertexShader
      .replace('#include <project_vertex>',`
        artPoint=(modelMatrix*vec4(formationPosition,1.)).xyz;
        artPiece=.5;
        #ifdef USE_INSTANCING
          artPiece=fract(sin(float(gl_InstanceID+1)*39.24)*1932.8);
        #endif
        #include <project_vertex>`);
    if(horizontal)shader.vertexShader=shader.vertexShader.replace('finishUv *=','finishUv=finishPosition.zx; finishUv *=');
    shader.fragmentShader=common+shader.fragmentShader
      .replace('#include <lights_physical_fragment>',`
        float finishAmount=matterMask*artRefine;
        vec3 ap=artPoint;
        vec2 q=vec2(ap.x+ap.z,ap.y);
        if(abs(transformNormalByInverseViewMatrix(normal,viewMatrix).y)>.88)q=ap.xz;
        ${horizontal?'q=ap.zx;':soffit&&wood?'q=ap.xz;':''}
        ${kind}
        ${backing?'diffuseColor.rgb*=mix(1.,.27,finishAmount);':''}
        #include <lights_physical_fragment>`)
      .replace('#include <opaque_fragment>',`
        ${concrete?`
           float soffitLift=exp(-abs(ap.y-3.2)*3.)*exp(-abs(ap.z-3.85)*2.);
           outgoingLight+=finishAmount*artLight*vec3(.11,.042,.013)*soffitLift;
           outgoingLight+=finishAmount*artNoir*vec3(.009,.012,.016)*smoothstep(2.,8.,ap.y);
        `:''}
        ${pane?glass:''}
        float shelter=exp(-abs(ap.y-3.15)*3.)+.8*exp(-abs(ap.y-7.12)*2.3);
        float footing=exp(-abs(ap.y-.6)*6.);
        outgoingLight*=1.-finishAmount*min(.71,.39*shelter+.31*footing);
        ${wood&&!horizontal&&!backing&&!soffit?`
          float wash=exp(-abs(ap.y-.65)*2.9)+.52*exp(-abs(ap.y-7.05)*2.);
          outgoingLight+=vec3(1.,.35,.075)*artLight*wash*(.17+artPiece*.18)*finishAmount;
        `:''}
        ${soffit?`
          float profile=min(length(vec2(ap.z-3.24,max(0.,abs(ap.x-.84)-5.11))),length(vec2(ap.x-5.95,max(0.,abs(ap.z-1.17)-2.07))));
          profile+=max(0.,ap.y-7.19)*8.;
          outgoingLight+=vec3(1.,.4,.11)*artLight*.29*exp(-profile*5.)*finishAmount;
        `:''}
        #include <opaque_fragment>`);
  };
}
