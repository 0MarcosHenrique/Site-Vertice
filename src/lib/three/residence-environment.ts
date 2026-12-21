import {
  BufferGeometry, Color, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute,
  Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshDepthMaterial,
  MeshStandardMaterial, PlaneGeometry, Quaternion, RGBADepthPacking, Vector3,
  type Material,
} from 'three';

export const environmentPresets = {
  minimal: { label: 'Minimal', level: 0 },
  architectural: { label: 'Architectural Landscape', level: 1 },
  cinematic: { label: 'Cinematic Landscape', level: 2 },
} as const;
export interface EnvironmentOptions {
  preset: keyof typeof environmentPresets;
  terrain: boolean; lawn: boolean; ornamental: boolean; trees: boolean; minerals: boolean;
  density: number;
}
export const defaultEnvironmentOptions: EnvironmentOptions = {
  preset: 'architectural', terrain: true, lawn: true, ornamental: true,
  trees: true, minerals: true, density: .8,
};
type Category = 'lawn' | 'ornamental' | 'shrubs' | 'minerals' | 'trees' | 'branches';
type Point = [number, number, number];
export interface EnvironmentInstance {
  id: string; category: Category; tier: number; position: Point; scale: Point; rotation: Point; color: string;
}
const smooth = (a: number, b: number, t: number) => {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a))); return p * p * (3 - 2 * p);
};
export function environmentState(time: number) {
  return { base: smooth(2, 5, time), ground: smooth(5, 8, time), planting: smooth(9.4, 12, time) };
}
function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
/** Same curved beds are used by the material and deterministic planting catalog. */
export const bedCenter = (side: number, z: number) => (side < 0 ? -.22 : 5.65) + Math.sin(z * .65) * .22;
export function createEnvironmentCatalog(): EnvironmentInstance[] {
  const random = seeded(4041739), items: EnvironmentInstance[] = [];
  const color = (h: number, l: number) => new Color().setHSL(h + random() * .025, .22 + random() * .12, l + random() * .1).getStyle();
  function add(category: Category, tier: number, position: Point, scale: Point, rotation: Point, tint: string) {
    items.push({ id: `${category}-${items.length.toString().padStart(5, '0')}`, category, tier, position, scale, rotation, color: tint });
  }
  function tuft(x: number, z: number, h: number, tier: number) {
    for (let j = 0; j < 22; j++) {
      const a = j * 2.39996 + random() * .4;
      add('ornamental', tier, [x + Math.sin(a) * .055, -.006, z + Math.cos(a) * .055],
        [.55 + random() * .8, h * (.65 + random() * .6), h * (.65 + random() * .4)],
        [(random() - .5) * .16, a, (random() - .5) * .2], color(.19, .22));
    }
  }
  function shrub(x: number, z: number, radius: number, tier: number) {
    for (let j = 0; j < 95; j++) {
      const a = random() * Math.PI * 2, r = Math.sqrt(random()) * radius;
      add('shrubs', tier, [x + Math.cos(a) * r, .08 + .55 * Math.sqrt(1 - r * r / (radius * radius)) * random(), z + Math.sin(a) * r],
        [.12 + random() * .12, .18 + random() * .15, .18], [random() * 2, a, random() * 2], color(.22, .16));
    }
  }
  // Low planting flanks the access; no plants inside the facade or the stair footprint.
  for (const side of [-1, 1]) for (let i = 0; i < 14; i++) {
    const z = 5.5 + i * .56, x = bedCenter(side, z) + (random() - .5) * .32;
    const tier = i % 3 === 0 ? 0 : 1;
    tuft(x, z, .36 + random() * .26, tier);
    if (i % 4 === 0) shrub(x + side * .35, z + .25, .38, 1);
    if (i % 3 === 1) add('minerals', 1, [x + side * .35, -.04, z - .26], [.24 + random() * .2, .21 + random() * .16, .28 + random() * .18], [0, random() * 6.28, 0], color(.1, .25));
  }
  for (const side of [-1, 1]) for (let i = 0; i < 14; i++) {
    const x = side * (9.3 + random() * 1.9), z = -5.4 + i * .85;
    tuft(x, z, .45 + random() * .36, i % 2 ? 2 : 1);
    if (i % 3 === 0) shrub(x + side * .4, z, .6, 2);
    if (i % 4 === 0) add('minerals', 2, [x, -.06, z + .45], [.5, .38, .36 + random() * .3], [0, random() * 6.28, 0], color(.08, .22));
  }
  // Sparse short blades only in visible lawns, not under circulation or the house.
  for (let i = 0; i < 1800; i++) {
    const x = -13 + random() * 26, z = 4.8 + random() * 11;
    if (x > -.95 && x < 6.5 && z < 14) continue;
    add('lawn', i % 4 === 0 ? 0 : 1, [x, -.008, z], [.15, .04 + random() * .065, .12], [0, random() * 6.28, 0], color(.2, .2));
  }
  // Optional trees are peripheral, behind the house, never in the entrance corridor.
  for (const [x, z, height] of [[-13.5, -6.5, 6.4], [13.6, -8, 5.8]]) {
    const fork = new Vector3(x + .22, height * .48, z - .13);
    function branch(a: Vector3, b: Vector3, width: number) {
      const direction = b.clone().sub(a), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize());
      const r = new Euler().setFromQuaternion(q);
      add('branches', 2, a.clone().add(b).multiplyScalar(.5).toArray(), [width, direction.length(), width], [r.x, r.y, r.z], '#655c48');
    }
    const bend = new Vector3(x - .1, height * .23, z + .12);
    branch(new Vector3(x, -.02, z), bend, .18);
    branch(bend, fork, .135);
    for (let j = 0; j < 7; j++) {
      const angle = j * 2.39996, tip = new Vector3(x + Math.sin(angle) * 1.15, height * (.7 + random() * .27), z + Math.cos(angle) * 1.1);
      const middle = fork.clone().lerp(tip,.6).add(new Vector3(.1,.15,-.1));
      branch(fork, middle, .055); branch(middle, tip, .028);
      for (let k = 0; k < 145; k++) {
        const az = random() * 6.28, rr = Math.sqrt(random()) * 1.12;
        add('trees', 2, [tip.x + Math.sin(az) * rr, tip.y + (random() - .5) * 1.2, tip.z + Math.cos(az) * rr], [.12 + random() * .09, .16 + random() * .15, .15], [random() * 3, random() * 6, random() * 3], color(.22, .14));
      }
    }
  }
  return items;
}

function leafGeometry(segments: number, width: number, bend: number) {
  const geometry = new BufferGeometry(), p: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, w = width * Math.sin(Math.PI * (.06 + t * .94));
    p.push(-w, t, t * t * bend, 0, t, t * t * bend - w * .3, w, t, t * t * bend);
    if (i < segments) for (let s = 0; s < 2; s++) { const a = i * 3 + s; indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  geometry.setAttribute('position', new Float32BufferAttribute(p, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

/** Isolated environment: no writes to the approved residence graph or its materials. */
export function createArchitecturalEnvironment() {
  const root = new Group(); root.name = 'architectural-environment';
  const catalog = createEnvironmentCatalog(), time = { value: 0 }, lawnEnabled = { value: 1 };
  const materials = new Set<Material>(), geometries = new Set<BufferGeometry>();
  const batches: { mesh: InstancedMesh; category: Category; tier: number; capacity: number }[] = [];
  const blade = leafGeometry(5, .025, .65), leaf = leafGeometry(4, .32, .12);
  const rock = new IcosahedronGeometry(1, 1), bark = new CylinderGeometry(.6, 1, 1, 7, 1);
  const pos = rock.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), noise = 1 + .16 * Math.sin(x * 7.3 + z * 5.7 + y * 3.1);
    pos.setXYZ(i, x * noise, (y * noise + 1) * .6, z * noise);
  }
  rock.computeVertexNormals();
  [blade, leaf, rock, bark].forEach(g => geometries.add(g));
  const reveal = (material: Material, start: number, duration: number, terrain = false) => {
    materials.add(material);
    material.onBeforeCompile = shader => {
      shader.uniforms.environmentTime = time; shader.uniforms.environmentLawn = lawnEnabled;
      shader.vertexShader = 'varying vec3 vEnvironmentPosition;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
        vec4 ep=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
        ep=instanceMatrix*ep;
        #endif
        vEnvironmentPosition=(modelMatrix*ep).xyz;
        #include <project_vertex>`);
      shader.fragmentShader = 'uniform float environmentTime,environmentLawn; varying vec3 vEnvironmentPosition;\n' + shader.fragmentShader;
      if (terrain) shader.fragmentShader = `
        float landscapeHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float landscapeNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(landscapeHash(i),landscapeHash(i+vec2(1,0)),f.x),mix(landscapeHash(i+vec2(0,1)),landscapeHash(i+vec2(1,1)),f.x),f.y);}
      ` + shader.fragmentShader;
      // A front travelling out from the architecture, shared by visible and depth passes.
      shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float er=clamp((environmentTime-${start.toFixed(2)})/${duration.toFixed(2)},0.0,1.0);
        float distanceFromHouse=length(vec2(vEnvironmentPosition.x*.7,max(0.0,vEnvironmentPosition.z-3.0)));
        float boundary=mix(-.1,${terrain ? '250.0' : '24.0'},${terrain ? 'er*er*er' : 'er'});
        if(er<=0.0 || (er<1.0 && distanceFromHouse+vEnvironmentPosition.y*.35>boundary)) discard;`);
      if (terrain) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p=vEnvironmentPosition.xz;
        float grain=fract(sin(dot(floor(p*85.0),vec2(127.1,311.7)))*43758.5453);
        grain=mix(.5,grain,1.0-smoothstep(.015,.09,length(fwidth(p))));
        float broad=landscapeNoise(p*.28);
        float lawnArea=1.0-smoothstep(.80,1.12,length(vec2(p.x/19.0,(p.y-1.0)/22.0))+.035*sin(p.y));
        float bedA=1.0-smoothstep(.46,.70,abs(p.x-(-.22+sin(p.y*.65)*.22)));
        float bedB=1.0-smoothstep(.46,.70,abs(p.x-(5.65+sin(p.y*.65)*.22)));
        float strip=max(bedA,bedB)*smoothstep(4.5,5.1,p.y)*(1.0-smoothstep(13.2,14.0,p.y));
        float access=smoothstep(.35,.6,p.x)*(1.0-smoothstep(5.02,5.2,p.x))*smoothstep(4.0,5.0,p.y)*(1.0-smoothstep(12.9,13.3,p.y));
        float sides=smoothstep(8.2,8.8,abs(p.x))*(1.0-smoothstep(11.8,12.5,abs(p.x)))*(1.0-smoothstep(5.0,6.0,p.y))*smoothstep(-7.5,-6.5,p.y);
        float garden=smoothstep(5.0,8.0,environmentTime);
        vec3 soil=vec3(.042,.033,.022)*(.9+grain*.2);
        vec3 grass=mix(vec3(.030,.050,.010),vec3(.065,.085,.023),broad)*(.92+grain*.16);
        grass=mix(soil,grass,environmentLawn);
        vec3 mineral=vec3(.09,.080,.065)*(.85+grain*.3);
        vec3 natural=mix(grass,soil,max(strip,sides));natural=mix(natural,mineral,access);
        diffuseColor.rgb=mix(vec3(.035,.034,.029),mix(soil,natural,garden),lawnArea);
      `);
    };
    material.customProgramCacheKey = () => `environment-v1-${start}-${duration}-${terrain}`;
    return material;
  };
  const terrainMaterial = reveal(new MeshStandardMaterial({ roughness: 1 }), 2, 3, true);
  const terrainGeometry = new PlaneGeometry(400, 400); terrainGeometry.rotateX(-Math.PI / 2); geometries.add(terrainGeometry);
  const terrain = new Mesh(terrainGeometry, terrainMaterial); terrain.name = 'environment-terrain'; terrain.position.y = -.012; terrain.receiveShadow = true; root.add(terrain);
  const foliageMaterial = reveal(new MeshStandardMaterial({ color: '#a5af8c', roughness: .94, side: DoubleSide }), 9.4, 2.6);
  const stoneMaterial = reveal(new MeshStandardMaterial({ color: '#bab5a5', roughness: 1 }), 8, 3);
  const branchMaterial = reveal(new MeshStandardMaterial({ color: '#a7987d', roughness: 1 }), 9.4, 2.6);
  const depthPlants = reveal(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), 9.4, 2.6);
  const depthStone = reveal(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), 8, 3);
  for (const category of ['lawn', 'ornamental', 'shrubs', 'minerals', 'trees', 'branches'] as Category[]) for (const tier of [0, 1, 2]) {
    const items = catalog.filter(i => i.category === category && i.tier === tier); if (!items.length) continue;
    // Prefix density keeps all beds populated instead of dropping one side of the garden.
    const random = seeded(733 + tier + [...category].reduce((sum, letter) => sum + letter.charCodeAt(0), 0));
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    const geometry = category === 'minerals' ? rock : category === 'branches' ? bark : category === 'shrubs' || category === 'trees' ? leaf : blade;
    const material = category === 'minerals' ? stoneMaterial : category === 'branches' ? branchMaterial : foliageMaterial;
    const mesh = new InstancedMesh(geometry, material, items.length), matrix = new Matrix4(), q = new Quaternion();
    mesh.name = `environment-${category}-${tier}`;
    items.forEach((item, index) => {
      matrix.compose(new Vector3(...item.position), q.setFromEuler(new Euler(...item.rotation)), new Vector3(...item.scale));
      mesh.setMatrixAt(index, matrix); mesh.setColorAt(index, new Color(item.color));
    });
    mesh.castShadow = ['minerals', 'shrubs', 'branches', 'trees'].includes(category);
    mesh.receiveShadow = true; mesh.customDepthMaterial = category === 'minerals' ? depthStone : depthPlants;
    mesh.computeBoundingSphere(); mesh.computeBoundingBox(); root.add(mesh); batches.push({ mesh, category, tier, capacity: items.length });
  }
  let disposed = false;
  return {
    root, catalog, batches,
    stats: { geometries: geometries.size, materials: materials.size, instancedBatches: batches.length, instances: catalog.length,
      instanceBytes: batches.reduce((sum,b)=>sum+b.mesh.instanceMatrix.array.byteLength+(b.mesh.instanceColor?.array.byteLength??0),0),
      geometryBytes: [...geometries].reduce((sum,g)=>sum+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength??0),0),
      triangles: batches.reduce((sum, b) => sum + (b.mesh.geometry.index?.count ?? b.mesh.geometry.attributes.position.count) / 3 * b.capacity, 2) },
    update(t: number, options: EnvironmentOptions, compact = false) {
      time.value = t; lawnEnabled.value = +options.lawn;
      const level = environmentPresets[options.preset].level;
      terrain.visible = options.terrain && t > 2;
      for (const b of batches) {
        const enabled = b.category === 'trees' || b.category === 'branches' ? options.trees : b.category === 'minerals' ? options.minerals : b.category === 'lawn' ? options.lawn : options.ornamental;
        b.mesh.visible = enabled && b.tier <= level && t > (b.category === 'minerals' ? 8 : 9.4);
        const scaled = ['branches', 'minerals'].includes(b.category) ? 1 : Math.max(.25, Math.min(1, options.density)) * (compact ? .6 : 1);
        b.mesh.count = Math.floor(b.capacity * scaled);
      }
    },
    dispose() {
      if (disposed) return; disposed = true;
      root.removeFromParent(); batches.forEach(b => b.mesh.dispose());
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); root.clear();
    },
  };
}
