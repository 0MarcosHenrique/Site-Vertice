/** Visual interpretation of the supplied front photograph, not construction dimensions.
 * +X = image right, +Y = up, +Z = garden. Hidden elevations are plain closures.
 */
export type Vec3 = [number, number, number];
export type Category = 'structure' | 'envelope' | 'glazing' | 'screens' | 'access';
export interface Opening { x: number; y: number; width: number; height: number; }
export interface BoxPart { id: string; position: Vec3; size: Vec3; rotation?: Vec3; openings?: Opening[]; }
export interface Assembly {
  id: string; category: Category; pivot: Vec3; color: string; glass?: boolean;
  repeated?: boolean; inferred?: boolean; parts: BoxPart[];
}
export const residenceConfig = {
  width: 16.5, depth: 7.5,
  levels: { grade: 0, floor: .6, portal: 3.35, balcony: 4.35, roof: 7.45, crown: 9.12 },
  facade: { portalZ: 4.05, wallZ: 2.49, glassZ: 2.65, roofFront: 3.95, rear: -3.8 },
  thickness: { wall: .22, slab: .32, roof: .4, jamb: .055, glass: .025 },
  slat: { width: .045, depth: .13, pitch: .095 },
  camera: { position: [.4, 2.9, 31.5] as Vec3, target: [0, 3.6, 1] as Vec3, fov: 23 },
};
export const categoryLabels: Record<Category, string> = {
  structure: 'Estrutura e lajes', envelope: 'Paredes e volumes', glazing: 'Esquadrias e vidros', screens: 'Painéis e ripados', access: 'Acesso e circulação',
};
export function createResidenceAssemblies(): Assembly[] {
  const c = residenceConfig, { floor, portal, balcony, roof, crown } = c.levels;
  const concrete = '#716b62', stone = '#302f2b', timber = '#93552f', frame = '#242728';
  const groups: Assembly[] = [];
  const part = (id: string, position: Vec3, size: Vec3, openings?: Opening[], rotation?: Vec3): BoxPart => ({ id, position, size, openings, rotation });
  const add = (id: string, category: Category, pivot: Vec3, color: string, parts: BoxPart[], options: Partial<Assembly> = {}) => {
    groups.push({ id, category, pivot, color, parts, ...options });
  };
  // Each slab has a real edge, a recessed underside and a distinct bearing relationship.
  add('raised-plinth', 'structure', [0, 0, 0], concrete, [part('base', [0, .27, .15], [16.5, .54, 7.7]), part('floor-finish', [0, .57, .15], [16.38, .06, 7.58])]);
  add('front-portal', 'structure', [0, floor, c.facade.portalZ], stone, [
    part('left-pier', [-8, (portal - floor - .18) / 2, 0], [.5, portal - floor - .18, .64]),
    part('right-pier', [8, (portal - floor - .18) / 2, 0], [.5, portal - floor - .18, .64]),
    part('spanning-beam', [0, portal - floor, 0], [c.width, .36, .64]),
  ]);
  add('ground-canopy', 'structure', [0, portal, 0], concrete, [
    part('left-terrace-slab', [-4.35, 0, .2], [7.3, c.thickness.slab, 7.4]),
    // No slab cuts through the double-height glazing. Right gallery has its own canopy.
    part('right-gallery-slab', [5.5, 0, .75], [4.5, c.thickness.slab, 6.3]),
  ]);
  add('upper-balcony', 'structure', [-3.9, balcony, 1.4], concrete, [
    part('cantilever-slab', [0, 0, .65], [5.45, .36, 3.65]),
    part('right-return-upstand', [2.61, .11, .65], [.23, .28, 3.65]),
  ]);
  add('upper-cantilever', 'structure', [.35, roof, c.facade.roofFront - 4], concrete, [
    part('roof-plate', [0, 0, 0], [13.65, c.thickness.roof, 8]),
    part('inset-soffit', [0, -.235, -.15], [13.23, .07, 7.32]),
    part('roof-edge-cap', [0, .225, 0], [13.58, .05, 7.93]),
  ]);
  add('structural-bearings', 'structure', [0, floor, 0], concrete, [
    part('west-blade-wall', [-6.65, (roof - floor) / 2, -.35], [.34, roof - floor, 6.9]),
    part('inner-pier', [-1.15, (roof - floor) / 2, -.85], [.35, roof - floor, .4]),
    part('rear-bearing', [4.9, (roof - floor) / 2, -3.45], [.3, roof - floor, .4]),
    part('rear-roof-beam', [.1, roof - floor - .35, -3.45], [12.7, .3, .4]),
  ]);
  add('stone-spine', 'envelope', [.62, floor, 2.93], stone, [
    part('vertical-facing', [0, 3.05, 0], [1.62, 6.1, .55]),
    part('left-shadow-return', [-.89, 3.05, -.17], [.16, 6.1, .22]),
  ]);
  // Continuous wall with a genuine opening and four reveal faces, not glass pasted on a box.
  add('ground-left-wall', 'envelope', [-4.12, floor, c.facade.wallZ], timber, [
    part('wall-with-entry-opening', [0, 1.27, 0], [6.42, 2.54, .22], [{ x: -2.1, y: -.02, width: .85, height: 2.38 }]),
    part('east-return', [3.1, 1.27, -1.25], [.22, 2.54, 2.28]),
    part('west-return', [-3.1, 1.27, -1.25], [.22, 2.54, 2.28]),
  ]);
  add('upper-left-room', 'envelope', [-3.9, balcony + .18, -.25], concrete, [
    part('recessed-window-wall', [0, 1.32, 0], [5.45, 2.64, .22], [{ x: .1, y: -.04, width: 4.6, height: 2.3 }]),
    part('west-return', [-2.61, 1.32, -1.65], [.23, 2.64, 3.1]),
    part('east-return', [2.61, 1.32, -1.65], [.23, 2.64, 3.1]),
  ]);
  add('balcony-interstitial', 'envelope', [-3.8, portal + .16, .45], timber, [
    part('recessed-cladding', [0, .32, 0], [4.8, .64, .22]),
  ]);
  // Upper screen sits on the roof, with a back panel and short side returns.
  add('roof-crown', 'envelope', [-3.35, roof + .25, .75], concrete, [
    part('front-backing', [0, (crown - roof - .25) / 2, 0], [4.95, crown - roof - .25, .2]),
    part('west-crown-wall', [-3.3, (crown - roof) / 2 - .25, .85], [.34, crown - roof, 3]),
    part('west-front-return', [-2.8025, (crown - roof - .25) / 2, 0], [.655, crown - roof - .25, .2]),
    part('east-crown-return', [2.38, (crown - roof - .25) / 2, -.7], [.2, crown - roof - .25, 1.2]),
    part('crown-top', [0, crown - roof - .25, -.75], [4.95, .1, 1.7]),
  ], { inferred: true });
  add('right-wing-shell', 'envelope', [5.0, floor, -.7], concrete, [
    part('east-flank', [1.7, 2.35, -1.5], [.3, 4.7, 4.4]),
    part('wing-roof', [0, 4.85, -1.5], [3.7, .3, 4.4]),
    part('wing-floor', [0, portal - floor, -1.5], [3.4, .3, 4.4]),
    part('upper-window-wall', [0, 3.75, .65], [3.4, 1.9, .22], [{ x: .3, y: -.04, width: 2.3, height: 1.62 }]),
    part('ground-window-wall', [0, 1.27, .65], [3.4, 2.54, .22], [{ x: .3, y: -.02, width: 2.3, height: 2.35 }]),
  ]);
  add('rear-closures', 'envelope', [0, floor, c.facade.rear], concrete, [
    // Close only the modeled volumes; do not imply a third floor behind the right wing.
    part('west-rear-wall', [-3.85, 3.325, 0], [5.6, 6.65, c.thickness.wall]),
    part('central-rear-wall', [1.45, 3.05, 0], [5, 6.1, c.thickness.wall]),
    part('wing-rear-wall', [5.325, 2.35, 0], [2.75, 4.7, c.thickness.wall]),
  ], { inferred: true });
  const screen = (id: string, pivot: Vec3, width: number, height: number, backing = false, rotation?: Vec3) => {
    const count = Math.floor(width / c.slat.pitch);
    add(id, 'screens', pivot, timber, Array.from({ length: count }, (_, i) =>
      part(`slat-${String(i + 1).padStart(3, '0')}`, [(i - (count - 1) / 2) * c.slat.pitch, height / 2, 0], [c.slat.width, height, c.slat.depth], undefined, rotation)), { repeated: true });
    if (backing) add(`${id}-backing`, 'envelope', [pivot[0], pivot[1], pivot[2] - .14], timber, [part('solid-backing', [0, height / 2, 0], [width, height, .1])]);
  };
  screen('ground-left-strip', [-7.04, floor + .04, 2.7], .48, 2.42);
  screen('ground-main-screen', [-3.54, floor + .04, 2.7], 4.56, 2.42);
  // Corner return uses a rotated instance array along depth, rather than disconnected front strips.
  add('ground-screen-return', 'screens', [-1.24, floor + .04, 2.62], timber,
    Array.from({ length: 18 }, (_, i) => part(`return-slat-${i}`, [0, 1.21, -i * c.slat.pitch], [c.slat.depth, 2.42, c.slat.width])), { repeated: true });
  screen('upper-balcony-screen', [-5.2, balcony + .18, 3.05], 2.55, roof - .235 - balcony - .18, true);
  screen('interstitial-screen', [-3.8, portal + .19, .62], 4.8, .6);
  screen('crown-screen', [-3.35, roof + .28, .92], 4.95, crown - roof - .28);
  screen('right-upper-screen', [3.78, portal + .17, .12], .55, 1.45, true);
  // Wood soffit battens: subtle constructive rhythm without textures or tiny tessellation.
  add('roof-soffit-battens', 'screens', [.35, roof - .29, -.15], timber,
    Array.from({ length: 50 }, (_, i) => part(`soffit-batten-${i}`, [-6.25 + i * .255, 0, 0], [.035, .035, 6.95])), { repeated: true });
  const window = (id: string, pivot: Vec3, width: number, height: number, divisions: number, category: Category = 'glazing') => {
    const jamb = c.thickness.jamb, depth = .13, paneWidth = (width - jamb) / divisions;
    const frames: BoxPart[] = [part('head', [0, height - jamb / 2, 0], [width, jamb, depth]), part('sill', [0, jamb / 2, 0], [width, jamb, depth])];
    const panes: BoxPart[] = [];
    for (let i = 0; i <= divisions; i++) frames.push(part(`mullion-${i}`, [-width / 2 + jamb / 2 + i * paneWidth, height / 2, 0], [jamb, height - 2 * jamb, depth]));
    for (let i = 0; i < divisions; i++) panes.push(part(`pane-${i}`, [-width / 2 + jamb / 2 + (i + .5) * paneWidth, height / 2, -.025], [paneWidth - jamb, height - 2 * jamb, c.thickness.glass]));
    add(`${id}-frames`, category, pivot, frame, frames);
    add(`${id}-glass`, category, pivot, '#a5b8bc', panes, { glass: true });
    add(`${id}-reveal`, category, [pivot[0], pivot[1], pivot[2] - .06], concrete, [
      part('threshold', [0, -.035, 0], [width + .12, .07, .4]),
      part('outer-head', [0, height + .04, -.07], [width + .12, .08, .3]),
    ]);
  };
  window('left-entry', [-6.22, floor + .06, 2.44], .83, 2.36, 1);
  window('upper-recess', [-3.8, balcony + .31, -.23], 4.56, 2.26, 4);
  window('central-ground', [2.68, floor + .04, c.facade.glassZ], 2.48, 2.48, 3);
  window('central-upper', [2.68, portal + .22, c.facade.glassZ], 2.48, 3.08, 3);
  window('entry-sidelight', [-.61, floor + .04, c.facade.glassZ], .58, 2.48, 1);
  window('upper-sidelight', [-.61, portal + .22, c.facade.glassZ], .58, 3.08, 1);
  window('right-ground', [5.3, floor + .075, -.05], 2.27, 2.32, 2);
  window('right-upper', [5.3, floor + 2.91, -.05], 2.27, 1.59, 2);
  // Deep west/east returns to the tall bay, with an actual enclosed soffit.
  add('central-bay-returns', 'envelope', [2.68, floor, 0], concrete, [
    part('east-reveal-wall', [1.36, 3.05, -.65], [.18, 6.1, 6.5]),
    part('west-reveal-wall', [-3.73, 3.05, -.65], [.16, 6.1, 6.5]),
    part('bay-ceiling', [-1.27, 6.15, -.65], [5.09, .18, 6.5]),
    part('transom-spandrel', [0, portal - floor + .02, 2.57], [2.48, .16, .18]),
  ]);
  // Frameless balcony rail: base channel + separate laminated panels and right return.
  add('balcony-guardrail', 'glazing', [-2.65, balcony + .18, 3.02], '#a5b8bc', [
    part('front-glass', [0, .52, 0], [2.4, 1.04, .025]),
    part('return-glass', [1.2, .52, -.65], [.025, 1.04, 1.3]),
  ], { glass: true });
  add('balcony-base-channel', 'glazing', [-2.65, balcony + .2, 3.02], frame, [part('u-channel-front', [0, 0, 0], [2.43, .055, .06]), part('u-channel-return', [1.2, 0, -.65], [.06, .055, 1.3])]);
  add('entrance-hardware', 'glazing', [-6.22, floor, 2.55], frame, [part('vertical-pull', [.22, 1.15, .015], [.025, .5, .04])]);
  // Four 15cm-like risers: contiguous solids, separate treads and shadow reveals.
  add('entry-stair', 'access', [2.65, 0, 4.16], concrete,
    Array.from({ length: 4 }, (_, i) => part(`riser-block-${i + 1}`, [0, (floor - i * .15 - .036) / 2, i * .4], [3.65, floor - i * .15 - .036, .4])));
  add('stair-treads', 'access', [2.65, floor, 4.16], stone,
    Array.from({ length: 4 }, (_, i) => part(`tread-${i + 1}`, [0, -.15 * i - .018, i * .4 + .025], [3.72, .036, .42])), { repeated: true });
  add('garden-path', 'access', [2.65, 0, 6.02], '#776655',
    Array.from({ length: 10 }, (_, i) => part(`path-slab-${i + 1}`, [i % 2 ? -.3 : .12, .04, i * .72], [3.5, .08, .59])), { repeated: true });
  add('path-edge-stones', 'access', [2.65, 0, 6.02], concrete,
    Array.from({ length: 10 }, (_, i) => part(`edge-stone-${i + 1}`, [2.03, .045, i * .72 + .15], [.65, .09, .52])), { repeated: true });
  return groups;
}
