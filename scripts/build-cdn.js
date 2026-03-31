#!/usr/bin/env node
/**
 * Build script: minifies app.js + homepage.js + gdi.css and copies
 * everything needed into the Google-Drive-Index-CDN repo.
 *
 * Usage: npm run build:cdn
 */

const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CDN = path.resolve(ROOT, '..', 'Google-Drive-Index-CDN');

// ── helpers ──────────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
  console.log(`  copied  ${path.relative(ROOT, src)} → ${path.relative(ROOT, dest)}`);
}

function minifyCss(src, dest) {
  ensureDir(path.dirname(dest));
  const input = fs.readFileSync(src, 'utf8');
  // Basic CSS minification: remove comments, collapse whitespace
  const minified = input
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{};:,>+~])\s*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  fs.writeFileSync(dest, minified);
  const saved = (((input.length - minified.length) / input.length) * 100).toFixed(1);
  console.log(`  minified ${path.relative(ROOT, src)} → ${path.relative(ROOT, dest)} (${saved}% smaller)`);
}

// ── ensure CDN repo directories exist ────────────────────────────────────────

console.log(`\nBuilding CDN assets into: ${CDN}\n`);

ensureDir(path.join(CDN, 'src'));
ensureDir(path.join(CDN, 'assets'));
ensureDir(path.join(CDN, 'images'));

// ── minify JS ─────────────────────────────────────────────────────────────────

async function run() {
  // app.js → src/app.min.js
  await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'app.js')],
    outfile: path.join(CDN, 'src', 'app.min.js'),
    minify: true,
    bundle: false,
    target: ['es2020'],
    logLevel: 'info',
  });
  // Also copy the unminified source for development
  copyFile(path.join(ROOT, 'src', 'app.js'), path.join(CDN, 'src', 'app.js'));

  // homepage.js → assets/homepage.min.js
  await esbuild.build({
    entryPoints: [path.join(ROOT, 'assets', 'homepage.js')],
    outfile: path.join(CDN, 'assets', 'homepage.min.js'),
    minify: true,
    bundle: false,
    target: ['es2020'],
    logLevel: 'info',
  });
  copyFile(path.join(ROOT, 'assets', 'homepage.js'), path.join(CDN, 'assets', 'homepage.js'));

  // sw.js (Service Worker) — not minified so browsers can inspect it
  if (fs.existsSync(path.join(CDN, 'sw.js'))) {
    console.log('  sw.js already in CDN repo — skipping copy');
  }

  // ── CSS ──────────────────────────────────────────────────────────────────────

  const cssSrc = path.join(ROOT, 'assets', 'gdi.css');
  if (fs.existsSync(cssSrc)) {
    copyFile(cssSrc, path.join(CDN, 'assets', 'gdi.css'));
    minifyCss(cssSrc, path.join(CDN, 'assets', 'gdi.min.css'));
  } else {
    console.warn('  warning: assets/gdi.css not found — skipping CSS');
  }

  // ── Images ───────────────────────────────────────────────────────────────────

  const images = ['favicon.ico', 'bhadoo-cloud-logo-white.svg', 'poster.jpg', 'music.jpg'];
  for (const img of images) {
    const src = path.join(ROOT, 'images', img);
    if (fs.existsSync(src)) {
      copyFile(src, path.join(CDN, 'images', img));
    } else {
      console.warn(`  warning: images/${img} not found`);
    }
  }

  // Read version from package.json
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  console.log(`\n✓ CDN build complete for v${pkg.version}`);
  console.log(`  Next steps:`);
  console.log(`    1. cd ../Google-Drive-Index-CDN`);
  console.log(`    2. git add -A && git commit -m "CDN assets v${pkg.version}"`);
  console.log(`    3. git tag v${pkg.version} && git push origin main --tags`);
  console.log(`    4. jsDelivr will auto-serve at:`);
  console.log(`       https://cdn.jsdelivr.net/gh/PBhadoo/Google-Drive-Index-CDN@v${pkg.version}/src/app.min.js\n`);
}

run().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
