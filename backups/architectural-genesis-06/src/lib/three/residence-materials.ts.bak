import { MeshStandardMaterial, MeshPhysicalMaterial, TextureLoader, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import type { Assembly } from './residence-architecture';

export const materialTextureRoot = '/textures/residence/';
/** Shared materials per mounted residence. World-space UVs keep texel density on scaled instances. */
export function createResidenceMaterials(invalidate?: () => void) {
  const textures: Texture[] = [];
  let disposed = false;
  const loader = new TextureLoader();
  function texture(name: string, color = false) {
    if (!invalidate) return null; // CPU geometry verification does not create browser resources.
    const map = loader.load(`${materialTextureRoot}${name}.webp`, loaded => {
      if (disposed) loaded.dispose(); else invalidate?.();
    }, undefined, () => { if (!disposed) invalidate?.(); });
    map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 4;
    if (color) map.colorSpace = SRGBColorSpace;
    textures.push(map); return map;
  }
  function finish(kind: string, roughness: number, bumpScale: number, scale: number) {
    const surface = texture(`${kind}-surface`);
    const material = new MeshStandardMaterial({ map: texture(`${kind}-color`,true), roughnessMap:surface, bumpMap:surface, roughness, bumpScale, metalness:0, envMapIntensity:.65 });
    material.name = `vertice-${kind}`;
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vec4 finishPosition = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          finishPosition = instanceMatrix * finishPosition;
        #endif
        finishPosition = modelMatrix * finishPosition;
        vec3 finishNormal = abs(mat3(modelMatrix) * normal);
        vec2 finishUv = finishNormal.y > 0.5 ? finishPosition.xz : (finishNormal.x > 0.5 ? finishPosition.zy : finishPosition.xy);
        finishUv *= ${scale.toFixed(4)};
        #ifdef USE_MAP
          vMapUv = finishUv;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = finishUv;
        #endif
        #ifdef USE_BUMPMAP
          vBumpMapUv = finishUv;
        #endif
      `);
    };
    material.customProgramCacheKey = () => `vertice-world-uv-${scale}`;
    return material;
  }
  const concrete=finish('concrete',1,.008,.5);
  const wood=finish('wood',.85,.003,.4);
  const horizontalWood=wood.clone(); horizontalWood.name='vertice-wood-horizontal';
  horizontalWood.onBeforeCompile=(shader,renderer)=>{
    wood.onBeforeCompile(shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('finishPosition.zy : finishPosition.xy','finishPosition.yz : finishPosition.xy');
  };
  horizontalWood.customProgramCacheKey=()=> 'vertice-world-uv-wood-horizontal';
  const stone=finish('stone',.9,.002,.32);
  const metal=new MeshStandardMaterial({color:'#303332',roughness:.48,metalness:.72,envMapIntensity:.7}); metal.name='vertice-graphite-aluminium';
  const glass=new MeshPhysicalMaterial({color:'#f3f5ef',metalness:0,roughness:.075,transmission:.94,ior:1.5,thickness:.025,attenuationColor:'#d4dfd3',attenuationDistance:3,envMapIntensity:.85}); glass.name='vertice-architectural-glass';
  const charcoal=concrete.clone(); charcoal.name='vertice-charcoal-concrete'; charcoal.color.set('#65645f'); charcoal.onBeforeCompile=concrete.onBeforeCompile; charcoal.customProgramCacheKey=concrete.customProgramCacheKey;
  const interior=new MeshStandardMaterial({color:'#59534c',roughness:.95}); interior.name='vertice-interior-plaster';
  const palette = [concrete,wood,horizontalWood,stone,metal,glass,charcoal,interior];
  return {
    forAssembly(assembly: Assembly) {
      if (assembly.glass) return glass;
      if (assembly.id==='rear-closures') return interior;
      if (assembly.id==='front-portal') return charcoal;
      if (assembly.id==='roof-soffit-battens' || assembly.id==='garden-path') return horizontalWood;
      if (assembly.category==='glazing' && !assembly.id.endsWith('-reveal')) return metal;
      if (assembly.color==='#93552f' || assembly.id==='garden-path') return wood;
      if (assembly.id==='stone-spine' || assembly.id==='stair-treads') return stone;
      return concrete;
    },
    disposeTextures() { disposed=true; textures.forEach(t=>t.dispose()); },
    palette,
  };
}
