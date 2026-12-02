/* Parser-blocking: restore the game's storage before any game script runs. */
(() => {
  const input = document.createElement('script');
  input.src = new URL('game-input.js?v=dec01', document.currentScript.src).href;
  (document.head || document.documentElement).appendChild(input);
  let ancestor = window.parent;
  while (ancestor !== window) {
    try {
      if (ancestor.BugmoogGameSave) { ancestor.BugmoogGameSave.attach(window); return; }
      if (ancestor === ancestor.parent) return;
      ancestor = ancestor.parent;
    } catch { return; }
  }
})();
