import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { createArchitecturalEnvironment, type EnvironmentOptions } from '@/lib/three/residence-environment';

export default function ResidenceArchitecturalEnvironment({ clock, options }: { clock: RefObject<number>; options: EnvironmentOptions }) {
  const { scene, size, invalidate } = useThree();
  const environment = useRef<ReturnType<typeof createArchitecturalEnvironment> | null>(null);
  useEffect(() => {
    const instance = createArchitecturalEnvironment(); environment.current = instance;
    scene.add(instance.root); invalidate();
    return () => { instance.dispose(); environment.current = null; };
  }, [scene, invalidate]);
  useEffect(() => { invalidate(); }, [options, size.width, invalidate]);
  useFrame(() => environment.current?.update(clock.current, options, size.width < 600));
  return null;
}
