import { spawn } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const root = dirname(fileURLToPath(import.meta.url));
const profile = await mkdtemp(join(tmpdir(), 'grain-light-'));
const chrome =
  process.env.CHROME_PATH ||
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const proc = spawn(
  chrome,
  [
    '--headless=new',
    '--disable-extensions',
    '--hide-scrollbars',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    'about:blank',
  ],
  { stdio: 'ignore', windowsHide: true },
);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
try {
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    try {
      port = (
        await readFile(join(profile, 'DevToolsActivePort'), 'utf8')
      ).split('\n')[0];
    } catch {
      await delay(100);
    }
  }
  assert.ok(port, 'Chrome debugging endpoint started');
  const targets = await (
    await fetch('http://127.0.0.1:' + port + '/json/list')
  ).json();
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async expression => {
    const r = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        r.exceptionDetails.text +
          ': ' +
          r.exceptionDetails.exception?.description,
      );
    return r.result.value;
  };
  const waitFor = async expression => {
    for (let i = 0; i < 100; i++) {
      if (await run(expression)) return;
      await delay(100);
    }
    throw new Error('Timed out: ' + expression);
  };
  await send('Page.enable');
  await send('Page.bringToFront');
  await send('Browser.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: profile,
  });
  const indexUrl = pathToFileURL(join(root, 'index.html')).href;
  for (const concept of ['finder', 'edition', 'pair', 'hybrid']) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: 360,
      height: 740,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await send('Page.navigate', { url: indexUrl + '?concept=' + concept });
    await waitFor(
      `location.search==='?concept=${concept}' && document.readyState==='complete' && !!document.querySelector('#directions [data-recipe]')`,
    );
    await run(
      "Promise.all([...document.querySelectorAll('#directions img')].map(img=>img.decode()))",
    );
    await delay(340);
    assert.ok(
      await run('document.documentElement.scrollWidth<=360'),
      concept + ' overflow',
    );
    if (process.env.SHOTS) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(
        join(process.env.SHOTS, concept + '.png'),
        Buffer.from(data, 'base64'),
      );
    }
    const action = {
      hybrid: 'document.querySelector(\'[data-step="1"]\').click()',
      finder:
        "const slider=document.querySelector('.transport input');slider.value=1;slider.dispatchEvent(new Event('input',{bubbles:true}))",
      edition: 'document.querySelector(\'[data-step="1"]\').click()',
      pair: 'document.querySelector(\'[data-side="0"]\').click();document.querySelector(\'[data-frame="4"]\').click()',
    }[concept];
    await run('(()=>{' + action + '})()');
    assert.equal(
      await run(
        "document.querySelector('#directions [data-recipe]').dataset.recipe",
      ),
      ['finder', 'hybrid'].includes(concept) ? 'gold' : 'night',
    );
    if (concept === 'hybrid') {
      assert.ok(
        await run(
          "document.querySelector('.view img').getAnimations().length > 0",
        ),
      );
      await run("document.querySelector('[data-mode-switch]').click()");
      assert.equal(
        await run(
          "document.querySelector('.slot [data-recipe]').dataset.recipe",
        ),
        'gold',
      );
      await run('document.querySelector(\'[data-frame="4"]\').click()');
      assert.equal(
        await run(
          "document.querySelector('.slot.active [data-recipe]').dataset.recipe",
        ),
        'night',
      );
      if (process.env.SHOTS) {
        await delay(400);
        const { data } = await send('Page.captureScreenshot', {
          format: 'png',
        });
        await writeFile(
          join(process.env.SHOTS, 'hybrid-compare.png'),
          Buffer.from(data, 'base64'),
        );
      }
      await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      await run("document.querySelector('[data-mode-switch]').click()");
      await waitFor("!!document.querySelector('.view')");
      assert.equal(
        await run("document.querySelector('.view').dataset.recipe"),
        'gold',
      );
      await run('document.querySelector(\'[data-step="1"]\').click()');
      assert.equal(
        await run("document.querySelector('.view img').getAnimations().length"),
        0,
      );
      await send('Emulation.setEmulatedMedia', { features: [] });
    }
    await run("document.querySelector('#directions [data-recipe]').click()");
    await waitFor("document.querySelector('#detail-dialog').open");
    const id = await run(
      "document.querySelector('#detail-dialog [data-save]').dataset.save",
    );
    await run(
      "document.querySelector('#detail-dialog [data-save]').click();document.querySelector('[data-close=detail-dialog]').click();document.querySelector('[data-page=saved]').click()",
    );
    assert.equal(
      await run(
        "document.querySelector('#saved-grid [data-recipe]').dataset.recipe",
      ),
      id,
    );
    await run("document.querySelector('#import-open').click()");
    assert.ok(
      await run(
        "document.querySelector('#import-dialog').open && !!document.querySelector('#link-input[type=url]')",
      ),
    );
    await run(
      "document.querySelector('[data-close=import-dialog]').click();document.querySelector('[data-page=share]').click()",
    );
    await waitFor("!document.querySelector('#download-card').disabled");
    assert.equal(
      await run("document.querySelector('#share-recipe').value"),
      id,
    );
    console.log(
      'PASS',
      concept,
      'browse, detail, save, import access, attached recipe and export preview',
    );
  }
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await send('Page.navigate', {
    url: pathToFileURL(join(root, 'index.html')).href,
  });
  await waitFor("document.querySelectorAll('.recipe-card').length === 6");
  await run("document.querySelector('#search-toggle').click()");
  assert.ok(
    await run("document.querySelector('#search').getClientRects().length"),
  );
  await run(
    "document.querySelector('#search').value='Classic Chrome';document.querySelector('#search').dispatchEvent(new Event('input'))",
  );
  assert.equal(
    await run("document.querySelectorAll('#recipe-grid .recipe-card').length"),
    2,
  );
  await run("document.querySelector('#layout').click()");
  assert.ok(
    await run(
      "document.querySelector('#recipe-grid').classList.contains('large') && document.querySelectorAll('#recipe-grid .recipe-card').length === 2",
    ),
  );
  await run(
    "document.querySelector('#layout').click();document.querySelector('#search-toggle').click()",
  );
  assert.equal(
    await run("document.querySelectorAll('#recipe-grid .recipe-card').length"),
    6,
  );
  await run(
    "document.querySelector('#import-open').click();document.querySelector('[data-sample=youtube]').click()",
  );
  assert.ok(await run("!!document.querySelector('#save-match')"));
  await run(
    "document.querySelector('#save-match').click();document.querySelector('[data-sample=tiktok]').click()",
  );
  assert.ok(
    await run(
      "!document.querySelector('#fixture').hidden && document.querySelector('#import-result').textContent.includes('Source retained')",
    ),
  );
  await run(
    "document.querySelector('#extract').click();document.querySelector('[name=field0]').value='Test look';document.querySelector('#confirm-draft').checked=true;document.querySelector('#draft-form').requestSubmit()",
  );
  assert.ok(
    await run(
      "JSON.parse(localStorage.getItem('grain-light-prototype-v1')).saved.length === 2",
    ),
  );
  await run(
    "document.querySelector('[data-close=import-dialog]').click();document.querySelector('[data-page=share]').click()",
  );
  await waitFor("!document.querySelector('#download-card').disabled");
  await run("document.querySelectorAll('[data-photo]')[1].click()");
  await waitFor("!document.querySelector('#download-card').disabled");
  await run(
    "document.querySelector('#simulate-share').click();document.querySelector('#download-card').click()",
  );
  let files = [];
  for (let i = 0; i < 100; i++) {
    files = await readdir(profile);
    if (files.includes('grain-light-recipe-card.jpg')) break;
    await delay(100);
  }
  assert.ok(files.includes('grain-light-recipe-card.jpg'), 'JPEG downloaded');
  const jpeg = await readFile(join(profile, 'grain-light-recipe-card.jpg'));
  assert.equal(jpeg[0], 0xff);
  assert.equal(jpeg[1], 0xd8);
  console.log(
    'PASS mobile catalogue, search, mapped link, unmatched fixture, reviewed save, share and JPEG download',
  );
} finally {
  ws?.close();
  proc.kill();
  await delay(1000);
  await rm(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 300,
  });
}
