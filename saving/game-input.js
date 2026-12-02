/* Keep physical keyboard input on the game after touch/fullscreen navigation. */
(() => {
  function editable(element) {
    return !!element?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
  }
  function focus() {
    if (editable(document.activeElement)) return;
    const canvas = document.querySelector('canvas');
    if (canvas) {
      if (!canvas.hasAttribute('tabindex')) canvas.tabIndex = 0;
      canvas.focus({ preventScroll: true });
    } else {
      document.body?.setAttribute('tabindex', '-1');
      document.body?.focus({ preventScroll: true });
    }
    window.focus();
  }
  window.BugmoogFocusGame = focus;
  document.addEventListener('pointerdown', event => {
    if (!editable(event.target) && !event.target.closest?.('button,a,[role="button"]')) focus();
  }, true);
  // A game may cancel the touch default that would otherwise focus its canvas.
  document.addEventListener('touchend', event => {
    if (!editable(event.target) && !event.target.closest?.('button,a,[role="button"]')) focus();
  }, { capture: true, passive: true });
  window.addEventListener('load', focus);
  document.addEventListener('fullscreenchange', focus);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) focus(); });
})();
