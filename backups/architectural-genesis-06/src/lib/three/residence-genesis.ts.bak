import { BufferAttribute, Color, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments } from 'three';
import type { ArchitecturalSegment } from './residence-lines';
import type { StageId } from './residence-stages';

export type GenesisCategory = 'primary' | 'secondary' | 'detail';
export type GenesisRepresentation = 'cinematic' | 'technical';
export type GenesisVisibility = Record<GenesisCategory, boolean>;
export const genesisDuration = 5;
export const genesisVisual = {
  background: '#111210',
  colors: { primary: '#e1ded5', secondary: '#626862', detail: '#353c36' },
  detailStride: 6,
} as const;

/** Starts overlap intentionally. Duration includes the spread and draw time of a stage. */
export const genesisStages: Partial<Record<StageId, { start: number; duration: number; intensity: number }>> = {
  '01-terrain': { start: .5, duration: .9, intensity: .55 },
  '02-foundation': { start: .55, duration: 1, intensity: 1 },
  '03-lower-structure': { start: .8, duration: 1.1, intensity: 1 },
  '04-columns': { start: 1.05, duration: 1.25, intensity: 1 },
  '06-slabs': { start: 1.35, duration: 1.3, intensity: 1 },
  '07-upper-structure': { start: 1.7, duration: 1.25, intensity: 1 },
  '09-roof': { start: 2.05, duration: 1.25, intensity: 1 },
  '05-lower-walls': { start: 2.5, duration: 1.2, intensity: .8 },
  '08-upper-walls': { start: 2.7, duration: 1.15, intensity: .8 },
  '10-frames': { start: 3.1, duration: 1.1, intensity: .72 },
  '11-glass': { start: 3.4, duration: .9, intensity: .6 },
  '12-cladding': { start: 3.85, duration: 1.05, intensity: .5 },
  '13-finishes': { start: 4, duration: .9, intensity: .7 },
  '14-landscape': { start: 4.05, duration: .8, intensity: .45 },
};

export function categoryForSegment(segment: ArchitecturalSegment): GenesisCategory {
  if (['entry-stair', 'garden-path', 'path-edge-stones', 'stair-treads'].includes(segment.componentId.split('/')[0])) return 'secondary';
  if (segment.group === '12-cladding' || segment.group === '13-finishes' || segment.group === '14-landscape') return 'detail';
  if (segment.group === '01-terrain' || segment.group === '02-foundation' || segment.group === '03-lower-structure' ||
      segment.group === '04-columns' || segment.group === '06-slabs' || segment.group === '07-upper-structure' || segment.group === '09-roof') return 'primary';
  return 'secondary';
}

export function cinematicSegmentIncluded(segment: ArchitecturalSegment): boolean {
  if (segment.group !== '12-cladding') return true;
  // A repeatable sample retains the cladding's rhythm without turning the facade into a white sheet.
  const index = Number(segment.id.slice(5));
  return index % genesisVisual.detailStride === 0;
}

export interface GenesisSegment extends ArchitecturalSegment {
  category: GenesisCategory;
  included: boolean;
  startTime: number;
  drawDuration: number;
}

export function scheduleGenesisSegments(segments: ArchitecturalSegment[]): GenesisSegment[] {
  const byStage = new Map<StageId, ArchitecturalSegment[]>();
  for (const segment of segments) {
    const stage = byStage.get(segment.group) ?? [];
    stage.push(segment);
    byStage.set(segment.group, stage);
  }
  const scheduled = new Map<string, GenesisSegment>();
  for (const [stageId, stageSegments] of byStage) {
    const config = genesisStages[stageId]!;
    // Stable, spatial progression: lower elements begin earlier within each stage.
    const ordered = [...stageSegments].sort((a, b) => a.start[1] - b.start[1] || a.start[0] - b.start[0] || a.order - b.order);
    ordered.forEach((segment, index) => {
      const spread = config.duration * .42;
      scheduled.set(segment.id, {
        ...segment,
        category: categoryForSegment(segment),
        included: cinematicSegmentIncluded(segment),
        startTime: config.start + spread * index / Math.max(1, ordered.length - 1),
        drawDuration: config.duration - spread,
      });
    });
  }
  return segments.map(segment => scheduled.get(segment.id)!);
}

export function segmentProgress(segment: GenesisSegment, time: number): number {
  return Math.max(0, Math.min(1, (time - segment.startTime) / segment.drawDuration));
}

interface GenesisBatch {
  wire: LineSegments;
  positions: BufferAttribute;
  originalMaterial: LineBasicMaterial;
  originalCulled: boolean;
  assemblyPosition: [number, number, number];
  segments: GenesisSegment[];
}

export interface GenesisRenderer {
  segments: GenesisSegment[];
  batchCount: number;
  update(time: number, representation: GenesisRepresentation, visible: GenesisVisibility): void;
  dispose(): void;
}

/** Reuses the existing line geometries: one timeline value, 62 buffer writes at most per frame. */
export function createGenesisRenderer(root: Group): GenesisRenderer {
  const segments = scheduleGenesisSegments(root.userData.segments as ArchitecturalSegment[]);
  const lookup = new Map(segments.map(segment => [segment.id, segment]));
  const cinematicMaterial = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthTest: false });
  const palette = Object.fromEntries(Object.entries(genesisVisual.colors).map(([category, hex]) => [category, new Color(hex)])) as Record<GenesisCategory, Color>;
  const batches: GenesisBatch[] = [];
  root.traverse(object => {
    if (!(object instanceof LineSegments) || object.name !== 'architectural-lines') return;
    const wire = object;
    const assembly = wire.parent as Group;
    const owned = (wire.userData.segmentIds as string[]).map(id => lookup.get(id)!);
    const colors = new Float32Array(owned.length * 6);
    owned.forEach((segment, index) => {
      const color = palette[segment.category].clone().multiplyScalar(genesisStages[segment.group]?.intensity ?? 1);
      for (const vertex of [0, 1]) colors.set([color.r, color.g, color.b], index * 6 + vertex * 3);
    });
    wire.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    batches.push({ wire, positions: wire.geometry.getAttribute('position') as BufferAttribute,
      originalMaterial: wire.material as LineBasicMaterial, originalCulled: wire.frustumCulled,
      assemblyPosition: assembly.position.toArray(), segments: owned });
    wire.frustumCulled = false;
  });
  let lastTime = NaN;
  let lastRepresentation: GenesisRepresentation | undefined;
  let lastVisibility = '';
  return {
    segments, batchCount: batches.length,
    update(time, representation, visible) {
      const safeTime = Math.max(0, Math.min(genesisDuration, time));
      const visibilityKey = `${visible.primary}${visible.secondary}${visible.detail}`;
      if (safeTime === lastTime && representation === lastRepresentation && visibilityKey === lastVisibility) return;
      lastTime = safeTime; lastRepresentation = representation; lastVisibility = visibilityKey;
      for (const batch of batches) {
        batch.wire.material = representation === 'cinematic' ? cinematicMaterial : batch.originalMaterial;
        const [ax, ay, az] = batch.assemblyPosition;
        batch.segments.forEach((segment, index) => {
          const enabled = visible[segment.category] && (representation === 'technical' || segment.included);
          const progress = enabled ? segmentProgress(segment, safeTime) : 0;
          const [sx, sy, sz] = segment.start, [ex, ey, ez] = segment.end;
          batch.positions.setXYZ(index * 2 + 1,
            sx + (ex - sx) * progress - ax,
            sy + (ey - sy) * progress - ay,
            sz + (ez - sz) * progress - az);
        });
        batch.positions.needsUpdate = true;
      }
    },
    dispose() {
      for (const batch of batches) {
        batch.wire.material = batch.originalMaterial;
        batch.wire.frustumCulled = batch.originalCulled;
        // Release GPU attributes before detaching them; CPU geometry remains reusable.
        batch.wire.geometry.dispose();
        batch.wire.geometry.deleteAttribute('color');
        batch.segments.forEach((segment, index) => {
          const [ax, ay, az] = batch.assemblyPosition;
          batch.positions.setXYZ(index * 2 + 1, segment.end[0] - ax, segment.end[1] - ay, segment.end[2] - az);
        });
        batch.positions.needsUpdate = true;
        batch.wire.geometry.computeBoundingSphere();
      }
      cinematicMaterial.dispose();
    },
  };
}
