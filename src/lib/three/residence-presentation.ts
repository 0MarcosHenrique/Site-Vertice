/** Fixed reference for future presentation work; no Hero integration or animation. */
export const presentationCamera = {
  position: [3.2, 3.2, 35] as [number,number,number],
  target: [0, 3.5, 1.2] as [number,number,number],
  fov: 23,
};
export const residenceLighting = {
  sun: { position: [-12,14,14] as [number,number,number], color:'#ffe2b5', intensity:3 },
  sky: '#c9d4d8', ground: '#77765d', hemisphereIntensity:.65,
  environmentIntensity:.55, shadowSize:2048,
  interior: { color:'#ffd3a0', intensity:16, distance:5, decay:2 },
};
