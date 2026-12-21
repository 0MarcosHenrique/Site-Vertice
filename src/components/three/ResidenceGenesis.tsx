import { useEffect, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import type { Group } from 'three';
import { createGenesisRenderer, genesisDuration, type GenesisRepresentation, type GenesisVisibility } from '@/lib/three/residence-genesis';
import {createFormationRenderer,formationDuration} from '@/lib/three/residence-formation';
import {materializationDuration,type MaterializationOptions} from '@/lib/three/residence-materialization';

export interface GenesisController {
  play(): void;
  pause(): void;
  restart(): void;
  seek(time: number): void;
  speed(value: number): void;
}

export default function ResidenceGenesis({ modelRef, representation, visibility, onController, onTime, formation=false,finish=false,intensity=1,materialization=false,matter,sceneClock }: {
  sceneClock?:RefObject<number>;
  materialization?:boolean;matter?:MaterializationOptions;
  formation?:boolean;finish?:boolean;intensity?:number;
  modelRef: RefObject<Group | null>;
  representation: GenesisRepresentation;
  visibility: GenesisVisibility;
  onController: (controller: GenesisController | null) => void;
  onTime: (time: number,group?:string) => void;
}) {
  const { invalidate } = useThree();
  const options = useRef({ representation, visibility,finish,intensity,matter });
  options.current = { representation, visibility,finish,intensity,matter };
  const clock = useRef({ time: 0 });
  const rendererRef = useRef<ReturnType<typeof createGenesisRenderer>|ReturnType<typeof createFormationRenderer> | null>(null);
  const lastReport = useRef(0);

  useEffect(() => {
    const root = modelRef.current?.getObjectByName('residence') as Group | undefined;
    if (!root) return;
    let alive=true;
    const renderer = formation||materialization?createFormationRenderer(root,materialization):createGenesisRenderer(root);
    const duration=materialization?materializationDuration:formation?formationDuration:genesisDuration;
    const update=()=>{if(sceneClock)sceneClock.current=clock.current.time;const o=options.current;renderer.update(clock.current.time,o.representation,o.visibility,o.finish,o.intensity,o.matter);};
    rendererRef.current = renderer;
    clock.current.time = 0;
    update();
    invalidate();
    const report = (force = false) => {
      const now = performance.now();
      if (force || now - lastReport.current > 100 || clock.current.time >= duration) {
        onTime(clock.current.time,'activeGroup' in renderer?renderer.activeGroup(clock.current.time):undefined);
        lastReport.current = now;
      }
    };
    const context = gsap.context(() => {
      const tween = gsap.to(clock.current, {
        time: duration, duration, ease: 'none', paused: true,
        onUpdate: () => {
          if(!alive)return;
          update();
          invalidate();
          report();
        },
      });
      onController({
        play: () => {
          if (tween.time() >= duration) tween.time(0);
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) tween.pause().time(duration);
          else tween.play();
          report(true);
        },
        pause: () => { tween.pause(); report(true); },
        restart: () => { tween.pause().time(0); report(true); },
        seek: time => { tween.pause().time(Math.max(0, Math.min(duration, time))); report(true); },
        speed: value => tween.timeScale(value),
      });
    });
    return () => {
      alive=false;
      onController(null);
      context.revert();
      renderer.dispose();
      rendererRef.current = null;
      invalidate();
    };
  }, [modelRef, invalidate, onController, onTime,formation,materialization]);

  useEffect(() => {
    rendererRef.current?.update(clock.current.time, representation, visibility,finish,intensity,matter);
    invalidate();
  }, [representation, visibility, invalidate,finish,intensity,matter]);
  return null;
}
