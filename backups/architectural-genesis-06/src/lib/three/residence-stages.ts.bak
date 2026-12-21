import type {Assembly,BoxPart} from './residence-architecture';
export const constructionStages = [
  ['01-terrain','01 — Terreno'],['02-foundation','02 — Fundação / base'],
  ['03-lower-structure','03 — Estrutura inferior'],['04-columns','04 — Pilares'],
  ['05-lower-walls','05 — Paredes inferiores'],['06-slabs','06 — Lajes'],
  ['07-upper-structure','07 — Estrutura superior'],['08-upper-walls','08 — Paredes superiores'],
  ['09-roof','09 — Cobertura'],['10-frames','10 — Esquadrias'],['11-glass','11 — Vidros'],
  ['12-cladding','12 — Ripados e revestimentos'],['13-finishes','13 — Acabamentos'],['14-landscape','14 — Paisagismo'],
] as const;
export type StageId=typeof constructionStages[number][0];
export function stageFor(a:Assembly,p:BoxPart):StageId {
  if(a.glass)return '11-glass';
  if(a.id==='raised-plinth')return p.id==='base'?'02-foundation':'13-finishes';
  if(a.id==='front-portal')return p.id.includes('pier')?'04-columns':'03-lower-structure';
  if(a.id==='structural-bearings')return p.id.includes('beam')?'07-upper-structure':'04-columns';
  if(a.id==='upper-cantilever'||a.id==='roof-crown')return '09-roof';
  if(a.id==='ground-canopy'||a.id==='upper-balcony')return '06-slabs';
  if(a.category==='glazing')return a.id.endsWith('-reveal')?'13-finishes':'10-frames';
  if(a.category==='screens'||a.id==='stone-spine'||a.id.includes('backing'))return '12-cladding';
  if(a.category==='access')return '13-finishes';
  if(p.id.includes('roof')||p.id.includes('ceiling'))return '09-roof';
  if(p.id.includes('floor'))return '06-slabs';
  if(a.id==='ground-left-wall'||p.id==='ground-window-wall')return '05-lower-walls';
  if(a.id==='rear-closures'||a.id==='central-bay-returns')return '08-upper-walls';
  return '08-upper-walls';
}
