/* Local build options: the bundled vendor decoder was incomplete. */
(() => {
  const localSDK = document.currentScript.src;
  // Unity bootstraps the SDK again after loading. Keep that request local too.
  if (!window.bugmoogLocalSDK) {
    window.bugmoogLocalSDK = true;
    const source = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
    function localURL(value) {
      const url = new URL(value, location.href);
      return /^(games\.1games\.io|games\.azgame\.io)$/.test(url.hostname) && url.pathname === '/lib/gmsoftsdk_v5.js' ? localSDK : value;
    }
    Object.defineProperty(HTMLScriptElement.prototype, 'src', {
      ...source, set(value) { source.set.call(this, localURL(value)); }
    });
    const setAttribute = HTMLScriptElement.prototype.setAttribute;
    HTMLScriptElement.prototype.setAttribute = function(name, value) {
      return setAttribute.call(this, name, name.toLowerCase() === 'src' ? localURL(value) : value);
    };
  }
  window.GMDEBUG = {"LOADED SDK":Date.now(),"LOADED_SDK_SUCCESS":Date.now()};
  window.GMSOFT_OPTIONS = Object.assign({}, window.config, {
    enableAds: false,
    enablePromotion: false,
    enableMoreGame: "no",
    // Initialization fields from the publisher's v5 SDK; no remote ad bootstrap.
    sdkversion: 5,
    domainHost: location.hostname,
    sourceHtml: "RHhrUUVRZGJid2xHVUFnV0IwY01HeE1FQ2doS0NCdE9MRTlESGdJZUJ3WUxGUWNCRERJU1ZGb0xNdz09",
    allow_play: "yes",
    unlockTimer: 0,
    game: null,
    promotion: null
  });
  document.dispatchEvent(new CustomEvent("gmsoftSdkReady"));
})();
