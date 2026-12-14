/**
 * Generate static section pages from Pages CMS JSON.
 * No npm packages, network calls, database or browser-side content loading.
 * Edit website/templates or website/static for design; content/ for projects.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SECTIONS = [
  { slug: 'studio', title: 'Studio', number: '01' },
  { slug: 'workshop', title: 'Workshop', number: '02' },
  { slug: 'drawing-board', title: 'Drawing Board', number: '03' },
  { slug: 'lab', title: 'Lab', number: '04' }
];
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm']);
const MARKER = '<!-- ARCH:PROJECTS -->';
const pad = number => String(number).padStart(2, '0');

export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}
const multiline = value => escapeHTML(value).replace(/\r\n?/g, '\n').replace(/\n/g, '<br>');
const inside = (parent, child) => child.startsWith(parent + path.sep);
function fail(context, message) { throw new Error(`${context}: ${message}`); }
function object(value, context) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(context, 'must be an object.');
  return value;
}
function text(value, context, required = false) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') fail(context, 'must be text.');
  value = value.trim();
  if (required && !value) fail(context, 'is required.');
  return value;
}

function localMedia(value, extensions, context, state) {
  let relative = text(value, context, true);
  if (relative.startsWith('//') || relative.includes('\\')) fail(context, 'use a local uploaded file.');
  // Accept both forms the CMS can store, but emit only page-relative URLs.
  relative = relative.replace(/^\//, '');
  try { relative = decodeURIComponent(relative); }
  catch { fail(context, 'contains an invalid URL escape.'); }
  const segments = relative.split('/');
  if (!relative.startsWith('assets/uploads/') ||
      segments.some(part => !part || part === '.' || part === '..') ||
      /[\x00-\x1f\\]/.test(relative)) {
    fail(context, 'must be a file inside assets/uploads, with no parent-directory segments.');
  }
  if (!extensions.has(path.extname(relative).toLowerCase())) fail(context, 'has an unsupported file type.');
  const absolute = path.resolve(state.staticDirectory, relative);
  const uploadDirectory = path.resolve(state.staticDirectory, 'assets/uploads');
  if (!inside(uploadDirectory, absolute)) fail(context, 'is outside the upload directory.');
  let actual;
  try { actual = fs.realpathSync(absolute); }
  catch { fail(context, `file does not exist: ${relative}. Upload it before publishing.`); }
  if (actual !== absolute || !inside(uploadDirectory, actual) || !fs.statSync(actual).isFile()) {
    fail(context, 'must be a regular uploaded file, not a symbolic link.');
  }
  const maxBytes = extensions === IMAGE_EXTENSIONS ? 10 * 1024 * 1024 : 20 * 1024 * 1024;
  if (fs.statSync(actual).size > maxBytes) fail(context, `exceeds the ${maxBytes / 1024 / 1024} MB limit.`);
  state.uploads.add(relative);
  return segments.map(segment => encodeURIComponent(segment).replace(/'/g, '%27')).join('/');
}

function externalLink(value, context) {
  let url;
  try { url = new URL(text(value, context, true)); }
  catch { fail(context, 'must be a full HTTPS URL.'); }
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
    fail(context, 'must be a full HTTPS URL without embedded credentials.');
  }
  return url.href;
}

function renderMedia(raw, index, context, state) {
  const media = object(raw, context);
  const type = text(media.type, `${context}.type`) || 'placeholder';
  const caption = text(media.caption, `${context}.caption`, true);
  const fit = text(media.fit, `${context}.fit`) || 'contain';
  if (!['contain', 'cover'].includes(fit)) fail(context, 'fit must be contain or cover.');
  const number = pad(index);
  let frame;
  if (type === 'placeholder') {
    const label = text(media.placeholder, `${context}.placeholder`) || 'Image placeholder';
    frame = `<div class="placeholder"><div class="placeholder-label"><small>${number}</small><span>${escapeHTML(label)}</span><small>${escapeHTML(caption)}</small></div></div>`;
  } else if (type === 'image') {
    const src = localMedia(media.image, IMAGE_EXTENSIONS, `${context}.image`, state);
    const alt = text(media.alt, `${context}.alt`, true);
    frame = `<div class="media-frame fit-${fit}"><img src="${src}" alt="${escapeHTML(alt)}" loading="lazy" decoding="async"></div>`;
  } else if (type === 'video') {
    const src = localMedia(media.video, VIDEO_EXTENSIONS, `${context}.video`, state);
    const poster = media.poster ? localMedia(media.poster, IMAGE_EXTENSIONS, `${context}.poster`, state) : '';
    if (poster) text(media.alt, `${context}.alt`, true);
    const mime = src.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4';
    frame = `<div class="media-frame fit-${fit}"><video controls playsinline preload="metadata" aria-label="${escapeHTML(caption)}"${poster ? ` poster="${poster}"` : ''}><source src="${src}" type="${mime}">Your browser cannot play this video. <a href="${src}">Download the video</a>.</video></div>`;
  } else if (type === 'link') {
    const href = externalLink(media.url, `${context}.url`);
    let poster = '';
    if (media.poster) {
      const src = localMedia(media.poster, IMAGE_EXTENSIONS, `${context}.poster`, state);
      const alt = text(media.alt, `${context}.alt`, true);
      poster = `<img src="${src}" alt="${escapeHTML(alt)}" loading="lazy" decoding="async">`;
    }
    frame = `<a class="media-frame media-link fit-${fit}" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(caption)} — opens in a new tab">${poster}<span class="media-link-label">View ${escapeHTML(caption)} ↗</span></a>`;
  } else {
    fail(context, 'type must be placeholder, image, video or link.');
  }
  return `<figure class="plate plate-${index}">${frame}<figcaption><span>${escapeHTML(caption)}</span><span>${number}</span></figcaption></figure>`;
}

function renderProject(project, index, section, state) {
  const context = project.context;
  const data = project.data;
  const title = text(data.title, `${context}.title`, true);
  const description = text(data.description, `${context}.description`, true);
  const credits = text(data.credits, `${context}.credits`);
  const date = text(data.date, `${context}.date`);
  const label = text(data.label, `${context}.label`);
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
    fail(`${context}.date`, 'use a real calendar date in YYYY-MM-DD format, or leave it empty.');
  }
  if (data.gallery !== undefined && data.gallery !== null && !Array.isArray(data.gallery)) {
    fail(`${context}.gallery`, 'must be an ordered list.');
  }
  const reference = `${section.number}.${pad(index)}`;
  const cover = renderMedia(data.cover, 1, `${context}.cover`, state);
  const gallery = (data.gallery || []).map((item, i) => renderMedia(item, i + 2, `${context}.gallery[${i}]`, state));
  const extra = (credits ? `<span class="project-credits">${multiline(credits)}</span>` : '') +
    (date ? `<time class="project-date" datetime="${date}">${date}</time>` : '');
  return `<article class="project" id="${escapeHTML(project.id)}"><header class="project-heading"><h2>${escapeHTML(title)}</h2><span>${reference}${label ? ` / ${escapeHTML(label)}` : ''}</span></header>\n` +
    `${cover}\n<div class="project-description"><div>${section.title}<br><span>${reference}</span>${extra}</div><p>${multiline(description)}</p></div>\n` +
    `${gallery.length ? `<div class="supporting">${gallery.join('')}</div>` : ''}</article>`;
}

function readProjects(root, section, summary) {
  const directory = path.join(root, 'content', section.slug);
  // Git does not preserve empty folders after the final entry is deleted.
  if (!fs.existsSync(directory)) return [];
  const projects = [];
  const ids = new Set();
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    if (!entry.name.endsWith('.json')) continue;
    const context = `content/${section.slug}/${entry.name}`;
    if (!entry.isFile()) fail(context, 'must be a regular JSON file.');
    let data;
    try { data = JSON.parse(fs.readFileSync(path.join(directory, entry.name), 'utf8')); }
    catch (error) { fail(context, `cannot read JSON (${error.message}).`); }
    object(data, context);
    if (data.published !== undefined && typeof data.published !== 'boolean') {
      fail(`${context}.published`, 'must be true or false (without quotation marks).');
    }
    if (data.published !== true) { summary.drafts++; continue; }
    if (!Number.isInteger(data.order) || data.order < 0 || data.order > 99999) {
      fail(`${context}.order`, 'must be a whole number between 0 and 99999.');
    }
    const id = path.basename(entry.name, '.json').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    if (!id || ids.has(id)) fail(context, 'filename must produce a unique project identifier.');
    ids.add(id);
    projects.push({ data, context, id });
  }
  return projects.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id, 'en'));
}

function copyStatic(source, destination, relative = '') {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const rel = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.name.startsWith('.') || rel === 'assets/uploads') continue;
    const input = path.join(source, entry.name);
    const output = path.join(destination, entry.name);
    if (entry.isSymbolicLink()) fail(rel, 'symbolic links are not supported.');
    if (entry.isDirectory()) {
      fs.mkdirSync(output, { recursive: true });
      copyStatic(input, output, rel);
    } else if (entry.isFile()) fs.copyFileSync(input, output);
  }
}

/** Fail before replacing dist when content or local media is invalid. */
export function build({ root = ROOT } = {}) {
  root = path.resolve(root);
  const website = path.join(root, 'website');
  const staticDirectory = path.join(website, 'static');
  const state = { staticDirectory, uploads: new Set() };
  const summary = { published: 0, drafts: 0, sections: {}, media: 0 };
  const pages = [];
  for (const section of SECTIONS) {
    const template = fs.readFileSync(path.join(website, 'templates', `${section.slug}.html`), 'utf8');
    if (template.split(MARKER).length !== 2) fail(section.slug, 'template must contain exactly one ARCH:PROJECTS marker.');
    const projects = readProjects(root, section, summary);
    const html = projects.length
      ? projects.map((project, i) => renderProject(project, i + 1, section, state)).join('')
      : '<p class="empty-collection">Projects will be added here soon.</p>';
    pages.push({ filename: `${section.slug}.html`, html: template.replace(MARKER, () => html) });
    summary.sections[section.slug] = projects.length;
    summary.published += projects.length;
  }
  const staging = fs.mkdtempSync(path.join(website, '.dist-staging-'));
  try {
    copyStatic(staticDirectory, staging);
    for (const relative of state.uploads) {
      const target = path.join(staging, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(staticDirectory, relative), target);
    }
    for (const page of pages) fs.writeFileSync(path.join(staging, page.filename), page.html);
    fs.writeFileSync(path.join(staging, '.nojekyll'), '');
    const output = path.join(website, 'dist');
    fs.rmSync(output, { recursive: true, force: true });
    fs.renameSync(staging, output);
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
  summary.media = state.uploads.size;
  return summary;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const summary = build();
    console.log(`Built ARCH: ${summary.published} published projects, ${summary.drafts} drafts excluded, ${summary.media} uploaded files.`);
    for (const [section, count] of Object.entries(summary.sections)) console.log(`  ${section}: ${count}`);
    console.log('Open website/dist/index.html, or run npm run preview.');
  } catch (error) {
    console.error(`Build stopped. ${error.message}`);
    process.exitCode = 1;
  }
}
