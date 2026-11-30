// SPDX-FileCopyrightText: 2026 Thomas Steiner
// SPDX-License-Identifier: Apache-2.0

const out = document.querySelector('#out');
const button = document.querySelector('#run');
const log = (line) => (out.textContent += `${line}\n`);
const base = location.pathname.slice(0, location.pathname.indexOf('/demo/'));
const reader = window.readerOrigin;

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');

// Stores a new file in Cross-Origin Storage, readable by the reader's origin.
async function store() {
  const bytes = new TextEncoder().encode(
    `Hello from ${location.host}, ${Date.now()}`,
  );
  const value = toHex(await crypto.subtle.digest('SHA-256', bytes));
  const handle = await navigator.crossOriginStorage.getFileHandle(
    { algorithm: 'SHA-256', value },
    { create: true, origins: [reader] },
  );
  const writable = await handle.createWritable();
  await writable.write(bytes);
  await writable.close();
  return value;
}

// Asks a frame from the reader's site to read the file.
const read = (hash) =>
  new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.allow = 'cross-origin-storage';
    iframe.hidden = true;
    const done = (result) => {
      clearTimeout(timer);
      removeEventListener('message', onMessage);
      iframe.remove();
      resolve(result);
    };
    const timer = setTimeout(
      () => done({ ok: false, name: 'no answer from the frame in 10 s' }),
      10_000,
    );
    function onMessage(event) {
      // The frame may post other messages, such as the COS extension's own.
      if (
        event.source === iframe.contentWindow &&
        event.data?.type === 'cos-demo-read'
      ) {
        done(event.data);
      }
    }
    addEventListener('message', onMessage);
    iframe.src = `${reader}${base}/demo/reader.html?hash=${hash}`;
    document.body.append(iframe);
  });

button.addEventListener('click', async () => {
  out.textContent = '';
  if (!('crossOriginStorage' in navigator)) {
    log('This browser does not support Cross-Origin Storage.');
    return;
  }
  button.disabled = true;
  try {
    const controlled = Boolean(navigator.serviceWorker?.controller);
    log(`Service worker controls this page: ${controlled ? 'yes' : 'no'}`);
    const hash = await store();
    log(`Stored ${hash.slice(0, 16)}… with origins: ['${reader}']`);
    const result = await read(hash);
    log(
      result.ok
        ? `${new URL(reader).host} read it: "${result.text}"`
        : `${new URL(reader).host} could not read it: ${result.name}`,
    );
  } catch (error) {
    log(`${error.name}: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});
