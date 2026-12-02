/* EmulatorJS progress snapshots, stored by the existing per-game save runtime. */
(() => {
  const file = '/data/saves/bugmoog-auto.state';
  let started = false, pending;
  async function save() {
    if (!started || !window.EJS_emulator?.started) return;
    if (pending) return pending;
    pending = (async () => {
      const manager = EJS_emulator.gameManager;
      manager.saveSaveFiles();
      if (manager.supportsStates()) manager.FS.writeFile(file, manager.getState());
      await new Promise((resolve, reject) => manager.FS.syncfs(false, error => error ? reject(error) : resolve()));
    })();
    try { await pending; } finally { pending = null; }
  }
  window.BugmoogEmulatorSave = save;
  const previousStart = window.EJS_onGameStart;
  window.EJS_onGameStart = async (...args) => {
    const manager = EJS_emulator.gameManager;
    try {
      if (manager.FS.analyzePath(file).exists) manager.loadState(manager.FS.readFile(file));
    } catch (error) {
      console.error('Emulator snapshot could not be restored:', error);
    }
    started = true;
    await previousStart?.(...args);
  };
  function backgroundSave() { save().catch(error => console.error('Emulator autosave failed:', error)); }
  setInterval(backgroundSave, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) backgroundSave(); });
  window.addEventListener('pagehide', backgroundSave);
})();
