/*
 * Homepage Install app button for Project Construct.
 *
 * Chrome and Edge can install from the page after beforeinstallprompt.
 * iPhone, iPad, and Safari on the Mac cannot open that dialog, so the
 * button shows the matching help sentence instead. Firefox on the
 * desktop stays hidden. The button is also hidden when the page is
 * already running as the installed app.
 *
 * The homepage captures beforeinstallprompt in the document head, so a
 * prompt that arrives before this file still reaches the button.
 */
(function () {
  var button = document.getElementById("install-app");
  var help = document.getElementById("install-help");
  if (!button) return;

  var deferredPrompt = window.CONSTRUCT_INSTALL_PROMPT || null;
  var helpText = "";

  function ua() {
    return navigator.userAgent || "";
  }

  function isStandalone() {
    if (navigator.standalone === true) return true;
    return !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }

  function isAppleTouch() {
    var agent = ua();
    if (/iPhone|iPad|iPod/.test(agent)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }

  function isFirefoxDesktop() {
    var agent = ua();
    if (!/Firefox\//.test(agent)) return false;
    if (/Android|Mobile/.test(agent)) return false;
    return true;
  }

  function isSafariMac() {
    var agent = ua();
    if (isAppleTouch()) return false;
    if (agent.indexOf("Macintosh") === -1 && navigator.platform !== "MacIntel") return false;
    if (/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(agent)) return false;
    return /Safari/.test(agent);
  }

  function hideHelp() {
    if (!help) return;
    help.hidden = true;
    help.textContent = "";
  }

  function hideButton() {
    button.hidden = true;
    hideHelp();
  }

  function showButton() {
    if (isStandalone()) {
      hideButton();
      return;
    }
    button.hidden = false;
  }

  function showHelp(text) {
    helpText = text;
    if (!help) return;
    help.textContent = text;
    help.hidden = false;
  }

  function syncFromEnvironment() {
    if (isStandalone() || isFirefoxDesktop()) {
      hideButton();
      return;
    }
    if (isAppleTouch()) {
      helpText = "On iPhone and iPad, tap Share, then Add to Home Screen.";
      showButton();
      return;
    }
    if (isSafariMac()) {
      helpText = "In Safari, choose File, then Add to Dock.";
      showButton();
      return;
    }
    if (deferredPrompt) showButton();
    else hideButton();
  }

  function onInstallPrompt(event) {
    event.preventDefault();
    deferredPrompt = event;
    window.CONSTRUCT_INSTALL_PROMPT = event;
    syncFromEnvironment();
  }

  window.addEventListener("beforeinstallprompt", onInstallPrompt);
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    window.CONSTRUCT_INSTALL_PROMPT = null;
    hideButton();
  });

  if (window.matchMedia) {
    var standaloneQuery = window.matchMedia("(display-mode: standalone)");
    if (standaloneQuery.addEventListener) {
      standaloneQuery.addEventListener("change", syncFromEnvironment);
    } else if (standaloneQuery.addListener) {
      standaloneQuery.addListener(syncFromEnvironment);
    }
  }

  button.addEventListener("click", function () {
    if (isStandalone()) {
      hideButton();
      return;
    }
    if (helpText) {
      if (help && !help.hidden) hideHelp();
      else showHelp(helpText);
      return;
    }
    if (!deferredPrompt || typeof deferredPrompt.prompt !== "function") return;
    var promptEvent = deferredPrompt;
    deferredPrompt = null;
    window.CONSTRUCT_INSTALL_PROMPT = null;
    promptEvent.prompt();
    if (promptEvent.userChoice && typeof promptEvent.userChoice.then === "function") {
      promptEvent.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") hideButton();
        else syncFromEnvironment();
      });
    }
  });

  syncFromEnvironment();
})();
