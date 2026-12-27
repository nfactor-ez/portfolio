import fs from 'node:fs/promises';
import path from 'node:path';

const names = process.argv.slice(2);
const allDeps = new Set();
for (const name of names) {
  const url = `https://reactbits.dev/r/${name}-JS-CSS.json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const registry = await response.json();
  const folder = path.join('src', 'components', 'reactbits', name);
  await fs.mkdir(folder, { recursive: true });
  for (const file of registry.files ?? []) {
    const destination = path.join(folder, path.basename(file.path));
    await fs.writeFile(destination, file.content, 'utf8');
  }
  for (const dep of registry.dependencies ?? []) allDeps.add(dep);
  console.log(name, (registry.files ?? []).map(file => file.path), registry.dependencies ?? []);
}
console.log('ALL_DEPS', [...allDeps]);
