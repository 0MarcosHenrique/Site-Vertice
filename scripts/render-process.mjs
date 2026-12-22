import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const directory = 'public/images/process';
await mkdir(directory, { recursive: true });
await mkdir('qa/process-sequence', { recursive: true });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:4321/');
  await page.evaluate(async () => {
    const model = await import('/src/lib/three/residence-geometry.ts');
    const genesis = await import('/src/lib/three/residence-genesis.ts');
    const resource = performance.getEntriesByType('resource').find(entry => /\/three\.js\?/.test(entry.name));
    const T = await import(resource.name);
    const scene = new T.Scene();
    scene.background = new T.Color('#f1eee6');
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(960, 640);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.localClippingEnabled = true;
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    const graph = model.createResidenceGraph(() => {});
    scene.add(graph.root);
    const lines = genesis.createGenesisRenderer(graph.root);
    const progress = { value: 0 };
    const plane = new T.Plane(new T.Vector3(0, -1, 0), 0);
    const meshes = [], materials = new Set();
    graph.root.traverse(object => {
      if (object instanceof T.Mesh) {
        meshes.push(object);
        materials.add(object.material);
      }
      if (object instanceof T.LineSegments) {
        object.material.color.set('#484b43');
        object.material.depthTest = true;
        object.material.depthWrite = false;
      }
    });
    for (const material of materials) {
      const previous = material.onBeforeCompile;
      material.onBeforeCompile = (shader, gl) => {
        previous.call(material, shader, gl);
        shader.uniforms.processMatter = progress;
        shader.fragmentShader = 'uniform float processMatter;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.84),diffuseColor.rgb,processMatter);');
      };
      material.clippingPlanes = [plane];
      material.clipShadows = true;
    }
    const ground = new T.Mesh(new T.PlaneGeometry(100, 100),
      new T.MeshStandardMaterial({ color: '#f1eee6', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.16;
    ground.receiveShadow = true;
    scene.add(ground, new T.HemisphereLight('#ffffff', '#a5a293', 2));
    const sun = new T.DirectionalLight('#fff2d9', 3);
    sun.position.set(-12, 24, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 23, bottom: -23, far: 70 });
    sun.shadow.bias = -.001;
    scene.add(sun);
    const camera = new T.OrthographicCamera(-23, 23, 15.33, -15.33, .1, 150);
    const smooth = (a, b, value) => {
      const p = T.MathUtils.clamp((value - a) / (b - a), 0, 1);
      return p * p * (3 - 2 * p);
    };
    window.processFrame = p => {
      const tilt = smooth(.15, .65, p);
      camera.position.set(10 + 13 * tilt, 40 - 17 * tilt, 18 + 12 * tilt);
      camera.lookAt(0, 2.5, 3);
      camera.updateMatrixWorld();
      lines.update(.65 + 4.35 * Math.min(1, p / .3), 'technical',
        { primary: true, secondary: true, detail: false });
      graph.root.traverse(object => {
        if (object instanceof T.LineSegments) {
          object.material.opacity = .75 * (1 - smooth(.57, .86, p));
        }
      });
      meshes.forEach(mesh => { mesh.visible = p > .27; });
      plane.constant = -.12 + 10 * smooth(.27, .65, p);
      progress.value = smooth(.65, .88, p);
      renderer.render(scene, camera);
      return { image: renderer.domElement.toDataURL('image/png'),
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
    };
    window.disposeProcess = () => {
      lines.dispose();
      model.disposeResidence(graph.root);
      ground.geometry.dispose();
      ground.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  });
  await page.waitForTimeout(1800);
  const samples = [];
  const start = performance.now();
  for (let index = 0; index < 32; index++) {
    const { image, ...stats } = await page.evaluate(p => window.processFrame(p), index / 31);
    const output = await sharp(Buffer.from(image.split(',')[1], 'base64'))
      .webp({ quality: 88, effort: 5 }).toFile(directory + '/frame-' + String(index).padStart(2, '0') + '.webp');
    samples.push({ index, bytes: output.size, ...stats });
  }
  await page.evaluate(() => window.disposeProcess());
  await writeFile('qa/process-sequence/bake.json', JSON.stringify({
    width: 960, height: 640, seconds: (performance.now() - start) / 1000, samples,
    bytes: samples.reduce((sum, sample) => sum + sample.bytes, 0),
  }, null, 2));
  console.log(samples.filter(sample => [8, 19, 31].includes(sample.index)));
} finally {
  await browser.close();
}
