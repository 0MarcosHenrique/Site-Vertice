import {BoxGeometry,BufferGeometry,Shape,Path,ExtrudeGeometry} from 'three';
import type {BoxPart} from './residence-architecture.ts';

export function createPartGeometry(part: BoxPart): BufferGeometry {
  if (!part.openings?.length) return new BoxGeometry(...part.size);
  const [w, h, d] = part.size;
  const shape = new Shape();
  shape.moveTo(-w / 2, -h / 2); shape.lineTo(w / 2, -h / 2); shape.lineTo(w / 2, h / 2); shape.lineTo(-w / 2, h / 2); shape.closePath();
  for (const hole of part.openings) {
    const { x, y, width: hw, height: hh } = hole;
    const path = new Path();
    path.moveTo(x - hw / 2, y - hh / 2); path.lineTo(x - hw / 2, y + hh / 2); path.lineTo(x + hw / 2, y + hh / 2); path.lineTo(x + hw / 2, y - hh / 2); path.closePath();
    shape.holes.push(path);
  }
  const geometry = new ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, steps: 1, curveSegments: 1 });
  geometry.translate(0, 0, -d / 2);
  return geometry;
}
