const fs = require('node:fs');
const zlib = require('node:zlib');
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PRODUCTION_ORIGIN = 'https://cks-cricket-tournaments.com';
const indexTemplatePath = path.join(__dirname, 'index.html');

let cachedTemplateMtimeMs = 0;
let cachedRawHtml = '';
const compressedHtmlCache = new Map();

function loadIndexTemplate() {
  const stat = fs.statSync(indexTemplatePath);
  if (!cachedRawHtml || stat.mtimeMs !== cachedTemplateMtimeMs) {
    cachedRawHtml = fs.readFileSync(indexTemplatePath, 'utf8');
    cachedTemplateMtimeMs = stat.mtimeMs;
    compressedHtmlCache.clear();
  }
  return cachedRawHtml;
}

function resolvePreviewOrigin(req) {
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.get('host') || '')
    .split(',')[0]
    .trim();
  if (hostHeader && !hostHeader.startsWith('localhost') && !hostHeader.startsWith('0.0.0.0')) {
    return `${protoHeader}://${hostHeader}`.replace(/\/+$/, '');
  }
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  return `${protoHeader}://${hostHeader || `localhost:${PORT}`}`.replace(/\/+$/, '');
}

function sendHtmlWithMetadata(req, res) {
  try {
    const hostHeader = String(req.headers['x-forwarded-host'] || req.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const isProductionHost =
      hostHeader === 'cks-cricket-tournaments.com' ||
      hostHeader === 'www.cks-cricket-tournaments.com';

    const cacheKey = isProductionHost ? '__prod__' : resolvePreviewOrigin(req);
    const rawTemplate = loadIndexTemplate();

    let entry = compressedHtmlCache.get(cacheKey);
    if (!entry) {
      let html = rawTemplate;
      // Keep canonical & JSON-LD anchored to https://cks-cricket-tournaments.com/ for SEO,
      // while allowing preview/ai.studio hosts to serve working OpenGraph image previews.
      if (!isProductionHost) {
        html = html.replace(
          new RegExp(`${PRODUCTION_ORIGIN}/images/cks_og_logo\\.jpg`, 'g'),
          `${cacheKey}/images/cks_og_logo.jpg`
        );
      }
      entry = {
        html,
        gzip: zlib.gzipSync(Buffer.from(html, 'utf8'), { level: 6 }),
      };
      if (compressedHtmlCache.size > 12) {
        compressedHtmlCache.clear();
      }
      compressedHtmlCache.set(cacheKey, entry);
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Cache-Control', 'no-cache');
    if (acceptEncoding.includes('gzip')) {
      res.setHeader('Content-Encoding', 'gzip');
      res.type('html').send(entry.gzip);
    } else {
      res.type('html').send(entry.html);
    }
  } catch {
    res.sendFile(indexTemplatePath);
  }
}

app.get(['/', '/index.html'], sendHtmlWithMetadata);

const staticOptions = {
  index: false,
  dotfiles: 'ignore',
  setHeaders(res, filePath) {
    if (/\.(?:jpg|jpeg|png|gif|webp|avif|svg|ico|mp4|pdf)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    } else if (/firebase-applet-config\.json$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
};

app.use(express.static(path.join(__dirname, 'public'), staticOptions));
app.use(express.static(__dirname, staticOptions));

app.use(sendHtmlWithMetadata);

app.listen(PORT, HOST, () => {
  console.log(`CKS Cricket Tournament 2027 server running at http://${HOST}:${PORT}`);
});
