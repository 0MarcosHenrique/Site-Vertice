import {Color,ShaderChunk,type Material} from 'three';
export const materializationDuration=13;
export interface MaterializationOptions {experimental:boolean;boundary:number;softness:number;mask:boolean;construction:boolean;materials:boolean;cinematic?:boolean;}
export const defaultMaterializationOptions:MaterializationOptions={experimental:true,boundary:1,softness:.07,mask:false,construction:true,materials:true};
export const materializationStart=(constructionStart:number)=>Math.max(5.6,constructionStart+1);
export const materializationProgress=(start:number,time:number)=>Math.max(0,Math.min(1,(time-materializationStart(start))/2.4));
export function createMaterializationUniforms(){return {matterTime:{value:0},matterExperimental:{value:1},matterBoundary:{value:1},matterSoftness:{value:.07},matterDebug:{value:0},matterEnabled:{value:1},matterNeutral:{value:new Color('#b6b2a5')}};}
export function patchMaterialization(shader:Parameters<Material['onBeforeCompile']>[0],uniforms:ReturnType<typeof createMaterializationUniforms>,name:string){
 Object.assign(shader.uniforms,uniforms);
 shader.vertexShader='varying vec3 vMatterPosition;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','vMatterPosition=formationPosition;\n#include <project_vertex>');
 shader.fragmentShader=`uniform float matterTime, matterExperimental, matterBoundary, matterSoftness, matterDebug, matterEnabled; uniform vec3 matterNeutral; varying vec3 vMatterPosition;\n`+shader.fragmentShader;
 const mask=`
 float matterP=clamp((matterTime-max(5.6,vFormationParams.x+1.0))/2.4,0.0,1.0);
 float matterCoord=clamp((vFormationCoordinate-vFormationParams.z)/max(0.0001,vFormationParams.w-vFormationParams.z),0.0,1.0);
 float matterWidth=matterBoundary<0.5?0.002:max(0.003,matterSoftness);
 float matterVariation=matterBoundary>1.5?0.012*sin(dot(vMatterPosition,vec3(19.1,27.3,11.7))):0.0;
 float matterMask=matterP<=0.0?0.0:(matterP>=1.0?1.0:1.0-smoothstep(matterP-matterWidth,matterP+matterWidth,matterCoord+matterVariation));
 matterMask*=matterEnabled;
 `;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n${mask}
 vec3 matterFinalColor=diffuseColor.rgb;
 ${name.includes('wood')?`float grainVariation=0.97+0.03*sin(vMatterPosition.x*37.0+vMatterPosition.z*19.0);matterFinalColor=mix(matterFinalColor,mix(vec3(dot(matterFinalColor,vec3(.2126,.7152,.0722))),matterFinalColor,.92)*grainVariation,matterExperimental);`:name.includes('concrete')?`matterFinalColor*=1.0+matterExperimental*.018*sin(dot(vMatterPosition,vec3(17.0,21.0,13.0)));`:''}
 diffuseColor.rgb=mix(matterNeutral,matterFinalColor,matterMask);`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(.82,${name.includes('concrete')?'mix(roughnessFactor,max(roughnessFactor,.72),matterExperimental)':name.includes('wood')?'mix(roughnessFactor,max(roughnessFactor,.52),matterExperimental)':'roughnessFactor'},matterMask);`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=matterMask;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','vec3 matterBaseNormal=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(matterBaseNormal,normal,matterMask));');
 shader.fragmentShader=shader.fragmentShader.replace('#include <transmission_fragment>',ShaderChunk.transmission_fragment.replace('material.transmission = transmission;','material.transmission = transmission * matterMask;'));
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','if(matterDebug>0.5) outgoingLight=vec3(matterMask);\n#include <opaque_fragment>');
}
