/* Offline adapter for the existing Yandex build. Local saves use Bugmoog storage. */
var ysdk = null;
var environmentData = JSON.stringify({
  language: 'en', domain: 'default_domain', deviceType: navigator.maxTouchPoints > 1 ? 'tablet' : 'desktop',
  isMobile: false, isTablet: navigator.maxTouchPoints > 1, isDesktop: navigator.maxTouchPoints <= 1,
  isTV: false, appID: 'default_app_id', browserLang: navigator.language || 'en', payload: null,
  promptCanShow: false, reviewCanShow: false, platform: navigator.platform, browser: 'Safari'
});
var cloudSaves = localStorage.getItem('survival-cloud') || 'noData';
var paymentsData = 'none', playerData = 'noData', initGame = false;
function InitGame() { initGame = true; }
function SaveCloud(data) { cloudSaves = data; localStorage.setItem('survival-cloud', data); }
function LoadCloud() { return Promise.resolve(cloudSaves); }
function InitPlayer() { return Promise.resolve('noData'); }
function GetPayments() { return Promise.resolve('none'); }
function FullAdShow() {}
function RewardedShow() {}
function StickyAdActivity() {}
function Review() {}
function PromptShow() {}
function InitLeaderboards() {}
function InitLeaderboard() {}
function GetLeaderboardScores() {}
function SetLeaderboardScores() {}
function ConsumePurchase() {}
function ConsumePurchases() {}
function BuyPayments() {}
