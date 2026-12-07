const fs = require('node:fs');
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DEFAULT_ORIGIN = 'https://ais-pre-vbmwew5ep23gk4wlgc43yz-919971865523.asia-northeast1.run.app';
const indexTemplatePath = path.join(__dirname, 'index.html');

function resolveOrigin(req) {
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
    const origin = resolveOrigin(req);
    const html = fs.readFileSync(indexTemplatePath, 'utf8').split(DEFAULT_ORIGIN).join(origin);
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
  console.log(`CKS Cricket Fever 2027 server running at http://${HOST}:${PORT}`);
});
