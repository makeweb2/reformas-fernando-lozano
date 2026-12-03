// Genera la web a partir de data/contenido.json
// Uso: node _tools/generar.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSite } from '../admin/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'contenido.json'), 'utf8'));
const files = renderSite(data);
for (const [path, content] of Object.entries(files)) {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}
console.log(`Generados ${Object.keys(files).length} archivos:`, Object.keys(files).join(', '));
