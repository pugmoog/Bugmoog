/* Local build adapter: gameplay does not depend on the distribution SDK. */
window.PokiSDK={
init:()=>Promise.resolve(),setDebug(){},gameLoadingStart(){},gameLoadingProgress(){},gameLoadingFinished(){},gameplayStart(){},gameplayStop(){},
commercialBreak:()=>Promise.resolve(),rewardedBreak:()=>Promise.resolve(false),isAdBlocked:()=>false,
getURLParam:name=>new URLSearchParams(location.search).get(name)||'',
getLanguage:()=>(navigator.language||'en').split('-')[0]
};
