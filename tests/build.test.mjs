/** Integration checks use temporary content; they never change your projects. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, ROOT, SECTIONS } from '../scripts/build.mjs';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aBRkAAAAASUVORK5CYII=', 'base64');
const placeholder = caption => ({ type: 'placeholder', caption, placeholder: 'Image placeholder', fit: 'contain' });
const project = (overrides = {}) => ({
  title: 'Sample project', order: 10, published: true, label: '',
  description: 'Project description', credits: '', date: '',
  cover: placeholder('Primary image'), gallery: [placeholder('Supporting image')], ...overrides
});

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arch-build-test-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  fs.cpSync(path.join(ROOT, 'website/static'), path.join(root, 'website/static'), {
    recursive: true,
    filter: source => source !== path.join(ROOT, 'website/static/assets/uploads')
  });
  fs.mkdirSync(path.join(root, 'website/static/assets/uploads'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'website/templates'), path.join(root, 'website/templates'), { recursive: true });
  for (const section of SECTIONS) fs.mkdirSync(path.join(root, 'content', section.slug), { recursive: true });
  const write = (slug, name, data) => fs.writeFileSync(path.join(root, 'content', slug, name + '.json'), JSON.stringify(data));
  for (const section of SECTIONS) write(section.slug, 'sample', project({ title: `${section.title} example` }));
  const upload = (name, bytes = png) => {
    const file = path.join(root, 'website/static/assets/uploads', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, bytes);
  };
  const read = slug => fs.readFileSync(path.join(root, 'website/dist', slug + '.html'), 'utf8');
  return { root, write, upload, read };
}

test('build emits all four section pages, preserves homepage and never exposes source directories', t => {
  const f = fixture(t);
  const result = build({ root: f.root });
  assert.equal(result.published, 4);
  for (const section of SECTIONS) assert.match(f.read(section.slug), /class="project"/);
  assert.deepEqual(fs.readFileSync(path.join(f.root, 'website/dist/index.html')), fs.readFileSync(path.join(f.root, 'website/static/index.html')));
  for (const name of ['content', '.pages.yml', 'scripts', 'design-references', 'downloads']) {
    assert.equal(fs.existsSync(path.join(f.root, 'website/dist', name)), false);
  }
});

test('new projects, numeric order, removal and empty sections work without template edits', t => {
  const f = fixture(t);
  f.write('studio', 'first', project({ title: 'First by order', order: 2 }));
  f.write('studio', 'last', project({ title: 'Last by order', order: 100 }));
  build({ root: f.root });
  assert.ok(f.read('studio').indexOf('First by order') < f.read('studio').indexOf('Studio example'));
  assert.ok(f.read('studio').indexOf('Studio example') < f.read('studio').indexOf('Last by order'));
  for (const name of ['first', 'sample', 'last']) fs.unlinkSync(path.join(f.root, `content/studio/${name}.json`));
  build({ root: f.root });
  assert.match(f.read('studio'), /Projects will be added here soon/);
  assert.match(f.read('studio'), /class="continue"/);
  assert.doesNotMatch(f.read('studio'), /class="project"/);
});

test('drafts may be incomplete, are not rendered, and their unused uploads are not copied', t => {
  const f = fixture(t);
  f.upload('draft-image.png');
  f.write('studio', 'draft', { title: 'Unpublished draft', published: false, cover: { type: 'image', image: 'assets/uploads/draft-image.png' } });
  f.write('lab', 'no-switch', { title: 'No switch defaults to draft' });
  const result = build({ root: f.root });
  assert.equal(result.drafts, 2);
  assert.doesNotMatch(f.read('studio'), /Unpublished draft/);
  assert.doesNotMatch(f.read('lab'), /No switch defaults to draft/);
  assert.equal(fs.existsSync(path.join(f.root, 'website/dist/assets/uploads/draft-image.png')), false);
});

test('a collection still renders when Git removes its empty directory', t => {
  const f = fixture(t);
  fs.rmSync(path.join(f.root, 'content/studio'), { recursive: true });
  build({ root: f.root });
  assert.match(f.read('studio'), /Projects will be added here soon/);
});

test('escaping preserves plain text without executing HTML or template replacement tokens', t => {
  const f = fixture(t);
  f.write('studio', 'sample', project({
    title: '<script>alert(1)</script> & "ARCH"',
    description: 'Line one\n\n<script>bad()</script> $&', credits: 'A & B\nPhoto: C'
  }));
  build({ root: f.root });
  const html = f.read('studio');
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt; &amp; &quot;ARCH&quot;/);
  assert.match(html, /Line one<br><br>&lt;script&gt;bad\(\)&lt;\/script&gt; \$&amp;/);
  assert.match(html, /A &amp; B<br>Photo: C/);
  assert.doesNotMatch(html, /<script>bad/);
});

test('local image paths work with spaces, leading slashes and nested upload directories', t => {
  const f = fixture(t);
  f.upload('studio/Model 01.png');
  f.write('studio', 'sample', project({ cover: { type: 'image', image: '/assets/uploads/studio/Model%2001.png', alt: 'A study model', caption: 'Model', fit: 'contain' } }));
  build({ root: f.root });
  assert.match(f.read('studio'), /src="assets\/uploads\/studio\/Model%2001.png"/);
  assert.match(f.read('studio'), /alt="A study model"/);
  assert.ok(fs.existsSync(path.join(f.root, 'website/dist/assets/uploads/studio/Model 01.png')));
  assert.doesNotMatch(f.read('studio'), /src="\/assets/);
});

test('gallery expands in stored order; captions, credits and dates render', t => {
  const f = fixture(t);
  f.write('workshop', 'sample', project({ gallery: ['First', 'Second', 'Third', 'Fourth'].map(placeholder), credits: 'ARCH collective', date: '2026-12-13' }));
  build({ root: f.root });
  const html = f.read('workshop');
  assert.equal((html.match(/<figure /g) || []).length, 5);
  assert.ok(html.indexOf('First') < html.indexOf('Second'));
  assert.ok(html.indexOf('Third') < html.indexOf('Fourth'));
  assert.match(html, /class="project-credits">ARCH collective/);
  assert.match(html, /datetime="2026-12-13"/);
});

test('uploaded video uses controls and a local poster; external video remains a link', t => {
  const f = fixture(t);
  // Test rendering/path handling; this fixture is not a playable video.
  f.upload('animation.mp4', Buffer.from('renderer fixture'));
  f.upload('poster.png');
  f.write('lab', 'sample', project({ cover: { type: 'video', video: 'assets/uploads/animation.mp4', poster: 'assets/uploads/poster.png', alt: 'Animation preview', caption: 'Animation' },
    gallery: [{ type: 'link', url: 'https://example.com/watch?v=1&mode=full', poster: 'assets/uploads/poster.png', alt: 'Preview', caption: 'Film' }] }));
  build({ root: f.root });
  const html = f.read('lab');
  assert.match(html, /<video controls playsinline preload="metadata"/);
  assert.match(html, /poster="assets\/uploads\/poster.png"/);
  assert.match(html, /href="https:\/\/example.com\/watch\?v=1&amp;mode=full"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /<iframe|autoplay/);
});

test('missing media or missing image descriptions stop a build and retain the previous output', t => {
  const f = fixture(t);
  build({ root: f.root });
  const before = f.read('studio');
  f.write('studio', 'sample', project({ cover: { type: 'image', image: 'assets/uploads/missing.png', alt: 'Plan', caption: 'Plan' } }));
  assert.throws(() => build({ root: f.root }), /file does not exist/);
  assert.equal(f.read('studio'), before);
  f.upload('missing.png');
  f.write('studio', 'sample', project({ cover: { type: 'image', image: 'assets/uploads/missing.png', alt: '', caption: 'Plan' } }));
  assert.throws(() => build({ root: f.root }), /\.alt: is required/);
  assert.equal(f.read('studio'), before);
});

test('unsafe media paths and external link schemes are rejected', t => {
  const f = fixture(t);
  for (const image of ['assets/uploads/../../secret.png', 'assets/uploads/%2e%2e/secret.png', '//outside.test/file.png', 'https://outside.test/file.png', 'assets/uploads/test.svg']) {
    f.write('studio', 'sample', project({ cover: { type: 'image', image, caption: 'Image', alt: 'Image' } }));
    assert.throws(() => build({ root: f.root }), /cover.image/);
  }
  for (const url of ['javascript:alert(1)', 'http://example.com/video', 'https://name:password@example.com/video']) {
    f.write('studio', 'sample', project({ cover: { type: 'link', url, caption: 'Video' } }));
    assert.throws(() => build({ root: f.root }), /cover.url/);
  }
});

test('invalid publishing switches, dates and non-integer orders are rejected clearly', t => {
  const f = fixture(t);
  for (const [fields, pattern] of [
    [{ published: 'false' }, /published/], [{ order: 1.5 }, /order/],
    [{ order: -1 }, /order/], [{ date: '2026-02-31' }, /date/],
    [{ date: '13/12/2026' }, /date/]
  ]) {
    f.write('studio', 'sample', project(fields));
    assert.throws(() => build({ root: f.root }), pattern);
  }
});

test('all generated page resources use working relative local paths', t => {
  const f = fixture(t);
  build({ root: f.root });
  for (const name of ['index', ...SECTIONS.map(section => section.slug)]) {
    for (const match of f.read(name).matchAll(/(?:href|src)="([^"]+)"/g)) {
      const link = match[1];
      if (link.startsWith('#')) continue;
      assert.doesNotMatch(link, /^(?:\/|https?:|data:)/);
      assert.ok(fs.existsSync(path.join(f.root, 'website/dist', decodeURIComponent(link.split('#')[0]))), `${name}: ${link}`);
    }
  }
});

test('repeated builds produce the same HTML and remove uploads no longer used', t => {
  const f = fixture(t);
  f.upload('remove.png');
  f.write('studio', 'sample', project({ cover: { type: 'image', image: 'assets/uploads/remove.png', caption: 'Image', alt: 'Image' } }));
  build({ root: f.root });
  const first = f.read('studio');
  build({ root: f.root });
  assert.equal(f.read('studio'), first);
  f.write('studio', 'sample', project());
  build({ root: f.root });
  assert.equal(fs.existsSync(path.join(f.root, 'website/dist/assets/uploads/remove.png')), false);
});
