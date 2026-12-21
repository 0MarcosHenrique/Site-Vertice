import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { DataTexture, RGBAFormat, FloatType, EquirectangularReflectionMapping, PMREMGenerator } from 'three';
import {residenceLighting} from '@/lib/three/residence-presentation';

/** Neutral outdoor radiance, generated once. No remote HDR or added house geometry. */
export default function ResidenceEnvironment() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const width=512, height=256, pixels=new Float32Array(width*height*4);
    const [sx,sy,sz]=residenceLighting.sun.position;
    const sunU=Math.atan2(sz,sx)/(Math.PI*2)+.5,sunV=Math.asin(sy/Math.hypot(sx,sy,sz))/Math.PI+.5;
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const latitude=y/height, angle=x/width*Math.PI*2;
      const horizon=.49+.025*Math.sin(angle*9)+.012*Math.sin(angle*23);
      const sky=latitude>horizon;
      const delta=Math.min(Math.abs(x/width-sunU),1-Math.abs(x/width-sunU));
      const glow=Math.exp(-Math.pow(delta/.055,2)-Math.pow((latitude-sunV)/.08,2))*1.8;
      const value=sky ? .55+.4*(1-latitude) : .12+.06*Math.sin(angle*7)**2;
      const i=(y*width+x)*4;
      pixels[i]=value*(sky?.96:.65)+glow;
      pixels[i+1]=value*(sky?1.02:.72)+glow*.83;
      pixels[i+2]=value*(sky?1.12:.48)+glow*.62; pixels[i+3]=1;
    }
    const source=new DataTexture(pixels,width,height,RGBAFormat,FloatType);
    source.mapping=EquirectangularReflectionMapping; source.needsUpdate=true;
    const generator=new PMREMGenerator(gl), target=generator.fromEquirectangular(source);
    const previous=scene.environment, intensity=scene.environmentIntensity;
    scene.environment=target.texture; scene.environmentIntensity=residenceLighting.environmentIntensity;
    source.dispose(); generator.dispose(); invalidate();
    return () => { scene.environment=previous; scene.environmentIntensity=intensity; target.dispose(); };
  },[gl,scene,invalidate]);
  return null;
}
