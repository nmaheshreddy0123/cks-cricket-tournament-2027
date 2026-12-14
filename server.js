const fs = require('node:fs');
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PRODUCTION_ORIGIN = 'https://cks-cricket-tournament.com';
const indexTemplatePath = path.join(__dirname, 'index.html');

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
      hostHeader === 'cks-cricket-tournament.com' ||
      hostHeader === 'www.cks-cricket-tournament.com';

    let html = fs.readFileSync(indexTemplatePath, 'utf8');

    // Keep canonical & JSON-LD anchored to https://cks-cricket-tournament.com/ for SEO,
    // while allowing preview hosts to serve working OpenGraph image previews before launch.
    if (!isProductionHost) {
      const previewOrigin = resolvePreviewOrigin(req);
      html = html.replace(
        new RegExp(`${PRODUCTION_ORIGIN}/images/cks_og_logo\\.jpg`, 'g'),
        `${previewOrigin}/images/cks_og_logo.jpg`
      );
    }

    res.type('html').send(html);
  } catch {
    res.sendFile(indexTemplatePath);
  }
}

app.get(['/', '/index.html'], sendHtmlWithMetadata);

app.use(express.static(path.join(__dirname, 'public'), { index: false, dotfiles: 'ignore' }));
app.use(express.static(__dirname, { index: false, dotfiles: 'ignore' }));

app.use(sendHtmlWithMetadata);

app.listen(PORT, HOST, () => {
  console.log(`CKS Cricket Tournament 2027 server running at http://${HOST}:${PORT}`);
});
