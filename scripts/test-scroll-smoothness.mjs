import { spawn } from 'node:child_process';
import http from 'node:http';

async function main() {
  const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1440,1100',
    'http://127.0.0.1:4380/home'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const list = await new Promise((res, rej) => {
      http.get('http://127.0.0.1:9222/json', resp => {
        let d = ''; resp.on('data', c => d += c);
        resp.on('end', () => res(JSON.parse(d)));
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

    ws.on('message', m => {
      const msg = JSON.parse(m);
      if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') {
        console.log('BROWSER_LOG:', JSON.stringify(msg.params));
      }
    });

    await send('Runtime.enable');
    await send('Page.enable');
    await new Promise(r => setTimeout(r, 1000));

    // Check if Lenis is initialized
    const checkLenis = await send('Runtime.evaluate', {
      expression: 'typeof Lenis !== "undefined" && window.lenisInstance !== null'
    });
    console.log('Lenis active in browser:', checkLenis.result.value);

    // Track scroll positions during wheel sequence
    const scrollLog = [];
    for (let i = 0; i < 20; i++) {
      send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: 600,
        y: 400,
        deltaX: 0,
        deltaY: 100
      });
      await new Promise(r => setTimeout(r, 50));
      const curY = await send('Runtime.evaluate', { expression: 'window.scrollY' });
      scrollLog.push(Math.round(curY.result.value));
    }

    console.log('Scroll trajectory during wheel input:', scrollLog);

    // Verify trajectory is strictly monotonic (increasing or steady, NO bouncing back and forth!)
    let vibrates = false;
    for (let i = 1; i < scrollLog.length; i++) {
      if (scrollLog[i] < scrollLog[i - 1]) {
        vibrates = true;
        console.error(`VIBRATION DETECTED at step ${i}: went from ${scrollLog[i-1]} down to ${scrollLog[i]}`);
      }
    }

    if (!vibrates) {
      console.log('SUCCESS: Scroll trajectory is 100% smooth and strictly forward, ZERO vibration!');
    }

    ws.close();
  } finally {
    edge.kill();
  }
}

main().catch(console.error);

