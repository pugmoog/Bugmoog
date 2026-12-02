/* Keep the initial Start gesture available to the asynchronously loaded core. */
(() => {
  const Native = window.AudioContext || window.webkitAudioContext;
  if (!Native) return;
  const contexts = new Set();
  let prepared;
  const Wrapped = new Proxy(Native, {
    construct(Target, args) {
      const context = prepared && prepared.state !== 'closed' ? prepared : new Target(...args);
      prepared = null;
      contexts.add(context);
      return context;
    }
  });
  window.AudioContext = Wrapped;
  if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
  function unlock(event) {
    if (!event.isTrusted) return;
    if (event.target.closest?.('.ejs_start_button') && !prepared && !contexts.size) {
      prepared = new Native();
      contexts.add(prepared);
    }
    for (const context of contexts) {
      if (context.state !== 'running' && context.state !== 'closed') context.resume().catch(() => {});
    }
  }
  for (const type of ['pointerdown', 'touchend', 'keydown', 'click']) document.addEventListener(type, unlock, { capture: true, passive: true });
  window.addEventListener('pagehide', () => { if (prepared) prepared.close().catch(() => {}); });
})();
