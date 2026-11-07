import { spawn } from 'node:child_process';
import http from 'node:http';

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1440,1200',
    'http://127.0.0.1:4380/home'
  ]);

  // wait 2 seconds for Edge to start
  await new Promise(r => setTimeout(r, 2000));

  try {
    const list = await new Promise((res, rej) => {
      http.get('http://127.0.0.1:9222/json', resp => {
        let data = '';
        resp.on('data', c => data += c);
        resp.on('end', () => res(JSON.parse(data)));
      }).on('error', rej);
    });

    const page = list.find(p => p.type === 'page');
    console.log('Connected to page:', page?.url);
    if (!page) {
      edge.kill();
      return;
    }

    const WebSocket = (await import('ws')).default || globalThis.WebSocket;
    const ws = new WebSocket(page.webSocketDebuggerUrl);

    await new Promise(r => ws.on('open', r));

    let id = 1;
    function send(method, params = {}) {
      return new Promise(resolve => {
        const curId = id++;
        const handler = msg => {
          const res = JSON.parse(msg.data || msg);
          if (res.id === curId) {
            ws.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    // Evaluate in page: inspect button elements
    const evalRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const svg = document.querySelector('.coverflow-caption-actions a svg');
        const a = document.querySelector('.coverflow-caption-actions a');
        const btn = document.querySelector('.coverflow-caption-actions button');
        return {
          a: { w: a.offsetWidth, h: a.offsetHeight },
          btn: { w: btn.offsetWidth, h: btn.offsetHeight },
          svg: svg ? { w: svg.clientWidth, h: svg.clientHeight } : null
        };
      })()`,
      returnByValue: true
    });

    console.log('Dims:', evalRes.result?.value);

    // Check video state and reduced motion
    const videoRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const vid = document.getElementById('home-video');
        return {
          exists: !!vid,
          paused: vid ? vid.paused : null,
          muted: vid ? vid.muted : null,
          currentTime: vid ? vid.currentTime : null,
          readyState: vid ? vid.readyState : null,
          src: vid ? vid.currentSrc || vid.src : null,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          error: vid && vid.error ? { code: vid.error.code, message: vid.error.message } : null
        };
      })()`,
      returnByValue: true
    });
    console.log('Video state on page load:', videoRes.result?.value);

    // Try calling vid.play() and observe
    const playRes = await send('Runtime.evaluate', {
      expression: `(async () => {
        const vid = document.getElementById('home-video');
        try {
          vid.muted = true;
          await vid.play();
          return { success: true, paused: vid.paused, currentTime: vid.currentTime };
        } catch (err) {
          return { success: false, err: err.message, name: err.name };
        }
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('Explicit play attempt:', playRes.result?.value);

    await new Promise(r => setTimeout(r, 500));

    // 1. Scroll to top to capture Header Bar with high transparency over Hero video
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 0, behavior: 'instant' });`
    });

    await new Promise(r => setTimeout(r, 600));

    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    const fs = await import('node:fs');
    fs.writeFileSync('C:\\Users\\HP\\.gemini\\antigravity\\brain\\e2965e81-efab-4c7d-a0bb-5e8372ab9f9b\\header-transparency-live.png', Buffer.from(shot1.data, 'base64'));
    console.log('Saved header-transparency-live.png successfully!');

    // 2. Scroll to newsletter block and capture it
    await send('Runtime.evaluate', {
      expression: `document.getElementById('newsletter').scrollIntoView({ block: 'center', behavior: 'instant' });`
    });

    await new Promise(r => setTimeout(r, 600));

    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\HP\\.gemini\\antigravity\\brain\\e2965e81-efab-4c7d-a0bb-5e8372ab9f9b\\newsletter-block-live.png', Buffer.from(shot2.data, 'base64'));
    console.log('Saved newsletter-block-live.png successfully!');

    ws.close();
    edge.kill();

  } catch (err) {
    console.error('Error:', err);
    edge.kill();
  }
}

main();
