import {defaultCinematicOptions, type CinematicOptions} from './residence-cinematic.ts';
import {defaultEnvironmentOptions, type EnvironmentOptions} from './residence-environment.ts';

export const directions = {
  realism: {label:'A — Architectural Realism', sky:'#3b6288', horizon:'#f9dcb7', floor:'#524633',
    key:[-15,8,12], tint:'#ffd39f', mineral:.42, wood:1.15, accent:.72, shade:.72},
  studio: {label:'B — Monumental Studio', sky:'#68625a', horizon:'#c8bba5', floor:'#898073',
    key:[-13,16,7], tint:'#ffedcf', mineral:.77, wood:.84, accent:.23, shade:.55},
  noir: {label:'C — Cinematic Noir', sky:'#080c11', horizon:'#4b555d', floor:'#292726',
    key:[-15,11,6], tint:'#ffe0bc', mineral:.48, wood:1.12, accent:1, shade:.41},
} as const;
export type Direction = keyof typeof directions;
export const gardens = {full:'Completa',low:'Vegetação baixa',treeless:'Sem árvores',bare:'Minimalista'};
export type Garden = keyof typeof gardens;
export function gardenOptions(choice:Garden):EnvironmentOptions {
  const planted=choice!=='bare';
  return {...defaultEnvironmentOptions, preset:choice==='low'?'architectural':'cinematic',
    lawn:planted, ornamental:planted, minerals:planted, trees:choice==='full',
    density:choice==='low'?.76:.9};
}
export function artLight(direction:Direction):CinematicOptions {
  const settings={
    realism:{sun:1.13,environment:.78,rotation:105,exposure:1.06},
    studio:{sun:1.28,environment:.83,rotation:210,exposure:1},
    noir:{sun:.91,environment:.61,rotation:115,exposure:1.03},
  };
  return {...defaultCinematicOptions, ...settings[direction],tone:'aces',ground:false};
}
