import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs/promises';

async function main() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1440,1100',
    'http://127.0.0.1:4380/home'
  ]);

  await new Promise(r => setTimeout(r, 2200));

  try {
    const list = await new Promise((res, rej) => {
      http.get('http://127.0.0.1:9222/json', resp => {
        let data = '';
        resp.on('data', c => data += c);
        resp.on('end', () => res(JSON.parse(data)));
      }).on('error', rej);
    });

    const page = list.find(p => p.type === 'page');
    if (!page) { edge.kill(); return; }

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

    await send('Page.enable');
    await send('Runtime.enable');
    await new Promise(r => setTimeout(r, 1200));

    // Scroll so card 1 (Hardware) stacks over card 0 (Guides)
    await send('Runtime.evaluate', {
      expression: `
        const card1 = document.getElementById('hardware');
        if (card1) {
          const rect = card1.getBoundingClientRect();
          window.scrollBy({ top: rect.top - 130, behavior: 'instant' });
        }
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapOverlap = await send('Page.captureScreenshot', { format: 'png' });
    if (snapOverlap && snapOverlap.data) {
      await fs.writeFile(
        'C:/Users/HP/.gemini/antigravity/brain/e2965e81-efab-4c7d-a0bb-5e8372ab9f9b/smooth-stack-overlap-live.png',
        Buffer.from(snapOverlap.data, 'base64')
      );
      console.log('Saved overlap screenshot');
    }

    // Scroll further so card 2 (News) stacks over card 1 (Hardware) and card 0 (Guides)
    await send('Runtime.evaluate', {
      expression: `
        const card2 = document.getElementById('news');
        if (card2) {
          const rect = card2.getBoundingClientRect();
          window.scrollBy({ top: rect.top - 174, behavior: 'instant' });
        }
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapTripleOverlap = await send('Page.captureScreenshot', { format: 'png' });
    if (snapTripleOverlap && snapTripleOverlap.data) {
      await fs.writeFile(
        'C:/Users/HP/.gemini/antigravity/brain/e2965e81-efab-4c7d-a0bb-5e8372ab9f9b/smooth-stack-triple-overlap-live.png',
        Buffer.from(snapTripleOverlap.data, 'base64')
      );
      console.log('Saved triple overlap screenshot');
    }

    ws.close();
  } catch (err) {
    console.error(err);
  } finally {
    edge.kill();
  }
}

main().catch(console.error);
