/* Byte progress during startup; each game signals when its runtime is ready. */
(() => {
  'use strict';
  let finished = false, explicit = null;
  const transfers = new Set();
  const box = document.createElement('div');
  box.id = 'bugmoog-loading';
  box.style.cssText = 'position:fixed;z-index:2147483646;top:64px;left:50%;transform:translateX(-50%);width:min(260px,80vw);padding:8px;outline:1px solid;background:Canvas;color:CanvasText;font:16px system-ui;text-align:center;pointer-events:none';
  const bar = document.createElement('progress');
  bar.max = 100; bar.value = 0;
  bar.setAttribute('aria-label', 'Loading');
  bar.style.cssText = 'display:block;width:100%';
  const label = document.createElement('span');
  label.textContent = '0%';
  box.append(bar, label);
  document.documentElement.append(box);
  function render() {
    if (finished) return;
    let loaded = 0, total = 0, unknown = false;
    for (const transfer of transfers) {
      loaded += transfer.loaded;
      total += Math.max(transfer.total, transfer.loaded);
      unknown ||= !transfer.total && !transfer.complete;
    }
    const value = explicit ?? (total && !unknown ? Math.min(99, Math.floor(loaded / total * 100)) : null);
    if (value === null) {
      bar.removeAttribute('value');
      label.textContent = (loaded / 1048576).toFixed(1) + ' MB';
    } else {
      bar.value = value;
      label.textContent = value + '%';
    }
  }
  window.BugmoogLoading = {
    progress(value) { explicit = Math.min(99, Math.max(0, Math.floor(value * 100))); render(); },
    ready() { finished = true; observer.disconnect(); box.remove(); },
    async script(url) {
      const response = await fetch(url);
      if (!response.ok) throw Error('Script download failed: ' + response.status);
      const script = document.createElement('script');
      script.textContent = await response.text() + '\n//# sourceURL=' + new URL(url, location.href).href;
      document.body.append(script);
    },
  };
  // Some engines replace the body while starting. Keep the indicator attached.
  const observer = new MutationObserver(() => {
    if (!finished && !box.isConnected) document.documentElement.append(box);
  });
  observer.observe(document.documentElement, {childList: true});
  const originalFetch = window.fetch;
  if (originalFetch) window.fetch = async function (...args) {
    if (finished) return originalFetch.apply(this, args);
    const transfer = {loaded: 0, total: 0, complete: false};
    transfers.add(transfer); render();
    let response;
    try { response = await originalFetch.apply(this, args); }
    catch (error) { transfer.complete = true; render(); throw error; }
    transfer.total = Number(response.headers.get('Content-Length')) || 0;
    if (!response.body || finished) { transfer.complete = true; render(); return response; }
    const reader = response.body.getReader();
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const chunk = await reader.read();
          if (chunk.done) { transfer.complete = true; render(); controller.close(); }
          else { transfer.loaded += chunk.value.byteLength; render(); controller.enqueue(chunk.value); }
        } catch (error) { transfer.complete = true; render(); controller.error(error); }
      },
      cancel(reason) { transfer.complete = true; render(); return reader.cancel(reason); },
    });
    const tracked = new Response(stream, {status: response.status, statusText: response.statusText, headers: response.headers});
    for (const key of ['url', 'type', 'redirected']) Object.defineProperty(tracked, key, {value: response[key]});
    render();
    return tracked;
  };
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    if (!finished) {
      const transfer = {loaded: 0, total: 0, complete: false};
      transfers.add(transfer); render();
      this.addEventListener('progress', event => {
        transfer.loaded = event.loaded;
        transfer.total = event.lengthComputable ? event.total : 0;
        render();
      });
      this.addEventListener('loadend', () => { transfer.complete = true; render(); }, {once: true});
    }
    return send.apply(this, args);
  };
})();
