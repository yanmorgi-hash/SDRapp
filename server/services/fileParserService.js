import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { load } from 'cheerio';

const require = createRequire(import.meta.url);
const officeParser = require('officeparser');

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']);
const OFFICE_EXTS = new Set(['.docx', '.doc', '.pptx', '.ppt', '.odt', '.odp']);

function extOf(filePath) {
  return path.extname(filePath).toLowerCase();
}

export async function parseFile(filePath, mimetype, originalName) {
  const ext = extOf(originalName || filePath);

  if (mimetype === 'application/pdf' || ext === '.pdf') {
    const buf = fs.readFileSync(filePath);
    const result = await pdfParse(buf);
    return { kind: 'text', content: result.text };
  }

  if (mimetype === 'text/plain' || ext === '.txt') {
    return { kind: 'text', content: fs.readFileSync(filePath, 'utf-8') };
  }

  if (IMAGE_MIMES.has(mimetype) || ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)) {
    const base64 = fs.readFileSync(filePath).toString('base64');
    const mediaType = mimetype.startsWith('image/') ? mimetype : 'image/jpeg';
    return { kind: 'image', base64, mediaType };
  }

  if (OFFICE_EXTS.has(ext) || mimetype.includes('officedocument') || mimetype.includes('msword') || mimetype.includes('ms-powerpoint')) {
    try {
      const text = await officeParser.parseOfficeAsync(filePath);
      return { kind: 'text', content: text || '' };
    } catch (e) {
      console.error('officeparser failed:', e.message);
      return { kind: 'text', content: `[Could not extract text from ${path.basename(filePath)}]` };
    }
  }

  return { kind: 'text', content: fs.readFileSync(filePath, 'utf-8').toString() };
}

function getGoogleExportURL(url) {
  const docsMatch = url.match(/docs\.google\.com\/document\/d\/([^/?]+)/);
  if (docsMatch) return `https://docs.google.com/document/d/${docsMatch[1]}/export?format=txt`;

  const slidesMatch = url.match(/docs\.google\.com\/presentation\/d\/([^/?]+)/);
  if (slidesMatch) return `https://docs.google.com/presentation/d/${slidesMatch[1]}/export/txt`;

  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/?]+)/);
  if (driveMatch) return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`;

  return null;
}

export async function fetchURL(url) {
  const exportURL = getGoogleExportURL(url);
  const targetURL = exportURL || url;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(targetURL, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SDRapp/1.0)' },
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('text/plain') || exportURL) {
      return (await res.text()).trim();
    }

    const html = await res.text();
    const $ = load(html);
    $('script, style, nav, footer, header, aside, noscript').remove();
    return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 20000);
  } catch (e) {
    clearTimeout(timer);
    return `[Failed to fetch ${url}: ${e.message}]`;
  }
}
