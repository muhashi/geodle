// Mediavine requires `window.googletag` to exist before GTM/gtag/Mediavine
// load, as the very first script in <head>. React 19 hoists external
// <script src> tags ahead of inline scripts in the prerendered HTML, so JSX
// order alone is not enough. This postbuild step moves the googletag queue
// bootstrap to immediately after <head> in every prerendered HTML file.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { join } from 'path';

const dir = 'build/client';
const snippet = '<script>window.googletag = window.googletag || {cmd: []};</script>';

function* htmlFiles(current) {
  for (const entry of readdirSync(current)) {
    const path = join(current, entry);
    if (statSync(path).isDirectory()) yield* htmlFiles(path);
    else if (path.endsWith('.html')) yield path;
  }
}

for (const file of htmlFiles(dir)) {
  let html = readFileSync(file, 'utf8');
  if (!html.includes('<head>')) continue;
  // Remove any existing copy (e.g. the one rendered by React in <head>), then
  // insert it as the first thing in <head>. Idempotent.
  html = html.replace(snippet, '');
  html = html.replace('<head>', `<head>${snippet}`);
  writeFileSync(file, html);
}
