import sharp from 'sharp';
import { mkdir, stat, writeFile } from 'node:fs/promises';
const sources = [
  ['residence', process.argv[2]], ['wireframe', process.argv[3]],
];
await mkdir('public/images/hero', { recursive: true });
const inventory = [];
for (const [name, source] of sources) {
  if (!source) throw new Error('Pass photo and wireframe source paths as arguments.');
  const metadata = await sharp(source).metadata();
  const outputs = [];
  for (const width of [768, 1280, metadata.width]) {
    const path = `public/images/hero/${name}-${width}.webp`;
    await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: name === 'wireframe' ? 88 : 82 }).toFile(path);
    outputs.push({ path, bytes: (await stat(path)).size, width });
  }
  inventory.push({ name, source, width: metadata.width, height: metadata.height, bytes: (await stat(source)).size, outputs });
}
await writeFile('docs/asset-inventory.json', JSON.stringify(inventory, null, 2));
