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
    console.log('Page found:', page?.url);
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

    await send('Page.enable');
    await send('Runtime.enable');

    // Wait 1.5s for fonts and videos to initialize
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to coverflow carousel
    await send('Runtime.evaluate', {
      expression: `
        const el = document.getElementById('trending-coverflow');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapCoverflow = await send('Page.captureScreenshot', { format: 'png' });
    if (snapCoverflow && snapCoverflow.data) {
      await fs.writeFile(
        'C:\\Users\\HP\\.gemini\\antigravity\\brain\\e2965e81-efab-4c7d-a0bb-5e8372ab9f9b\\smooth-coverflow-caption-live.png',
        Buffer.from(snapCoverflow.data, 'base64')
      );
      console.log('Saved coverflow screenshot');
    }

    // Scroll to Card 0 (Guides récents)
    await send('Runtime.evaluate', {
      expression: `
        const el = document.getElementById('guides');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapGuides = await send('Page.captureScreenshot', { format: 'png' });
    if (snapGuides && snapGuides.data) {
      await fs.writeFile(
        'C:/Users/HP/.gemini/antigravity/brain/e2965e81-efab-4c7d-a0bb-5e8372ab9f9b/smooth-stack-guides-live.png',
        Buffer.from(snapGuides.data, 'base64')
      );
      console.log('Saved guides screenshot');
    }

    // Scroll to where Hardware card stacks over Guides card
    await send('Runtime.evaluate', {
      expression: `
        window.scrollBy({ top: 480, behavior: 'instant' });
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapStack1 = await send('Page.captureScreenshot', { format: 'png' });
    if (snapStack1 && snapStack1.data) {
      await fs.writeFile(
        'C:/Users/HP/.gemini/antigravity/brain/e2965e81-efab-4c7d-a0bb-5e8372ab9f9b/smooth-stacking-cards-live.png',
        Buffer.from(snapStack1.data, 'base64')
      );
      console.log('Saved stacking cards screenshot');
    }

    // Scroll further to where News stacks over Hardware and Guides
    await send('Runtime.evaluate', {
      expression: `
        window.scrollBy({ top: 520, behavior: 'instant' });
      `
    });
    await new Promise(r => setTimeout(r, 800));

    const snapStack2 = await send('Page.captureScreenshot', { format: 'png' });
    if (snapStack2 && snapStack2.data) {
      await fs.writeFile(
        'C:/Users/HP/.gemini/antigravity/brain/e2965e81-efab-4c7d-a0bb-5e8372ab9f9b/smooth-stacking-triple-live.png',
        Buffer.from(snapStack2.data, 'base64')
      );
      console.log('Saved triple stacking screenshot');
    }

    ws.close();
  } catch (err) {
    console.error('CDP error:', err);
  } finally {
    edge.kill();
  }
}

main().catch(console.error);
