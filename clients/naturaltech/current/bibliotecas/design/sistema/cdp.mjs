// Cliente mínimo do Chrome (protocolo DevTools), sem dependência. Serve às peças paradas e ao motion.
// Uso: const nav = await abrir(); const pag = await nav.pagina(1080, 1350); await pag.ir(url); const png = await pag.foto(); await nav.fechar();
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CANDIDATOS = [process.env.NT_CHROME, process.env.HYPERFRAMES_BROWSER_PATH, process.env.AGENT_BROWSER_EXECUTABLE_PATH,
  '/opt/openmausbot-browser/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];

export function acharChrome() {
  const exe = CANDIDATOS.find(p => p && fs.existsSync(p));
  if (!exe) throw new Error('Chrome não encontrado. Informe o caminho em NT_CHROME.');
  return exe;
}

export async function abrir({ chrome } = {}) {
  const exe = chrome || acharChrome();
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'nt-chrome-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-sandbox', '--disable-gpu',
    '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--disable-extensions', '--allow-file-access-from-files', '--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  const endereco = await new Promise((ok, falha) => {
    let buf = '';
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
    proc.on('exit', c => falha(new Error(`Chrome saiu com código ${c}: ${buf.slice(-300)}`)));
    setTimeout(() => falha(new Error('Chrome não respondeu em 30 s')), 30000);
  });
  const ws = new WebSocket(endereco);
  await new Promise((ok, falha) => { ws.onopen = ok; ws.onerror = () => falha(new Error('Falha ao conectar no Chrome')); });
  let seq = 0; const espera = new Map(); const ouvintes = new Set();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && espera.has(m.id)) { const { ok, falha } = espera.get(m.id); espera.delete(m.id); m.error ? falha(new Error(m.error.message)) : ok(m.result); }
    else for (const f of ouvintes) f(m);
  };
  const enviar = (method, params = {}, sessionId) => new Promise((ok, falha) => {
    const id = ++seq; espera.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function pagina(largura, altura) {
    const { targetId } = await enviar('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await enviar('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => enviar(m, p, sessionId);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
    const erros = [];
    ouvintes.add(m => { if (m.sessionId === sessionId && m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
    const avaliar = async (expr) => {
      const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    return {
      erros, avaliar,
      async tamanho(w, h) { await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); },
      async ir(url) {
        const carregou = new Promise(ok => { const f = m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { ouvintes.delete(f); ok(); } }; ouvintes.add(f); });
        await S('Page.navigate', { url }); await carregou;
        await avaliar('document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))).then(() => 1)');
      },
      async foto({ formato = 'png', qualidade = 90, w = largura, h = altura } = {}) {
        const r = await S('Page.captureScreenshot', { format: formato, quality: formato === 'jpeg' ? qualidade : undefined, clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, captureBeyondViewport: true });
        return Buffer.from(r.data, 'base64');
      },
      async pdf({ w = largura, h = altura } = {}) {
        const r = await S('Page.printToPDF', { printBackground: true, paperWidth: w / 96, paperHeight: h / 96, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, preferCSSPageSize: true });
        return Buffer.from(r.data, 'base64');
      },
      async fechar() { await enviar('Target.closeTarget', { targetId }); },
    };
  }
  return {
    pagina,
    async fechar() { try { ws.close(); } catch {} proc.kill('SIGKILL'); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} },
  };
}
