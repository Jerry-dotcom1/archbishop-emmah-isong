(() => {
  const dismissedKey = "archbishop-emmah-install-dismissed";
  const installedKey = "archbishop-emmah-app-installed";
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;

  const isStored = (key) => {
    try {
      return localStorage.getItem(key) === "true";
    } catch (error) {
      console.warn("Unable to read app installation state from local storage.", error);
      return false;
    }
  };

  const store = (key) => {
    try {
      localStorage.setItem(key, "true");
    } catch (error) {
      console.warn("Unable to save app installation state to local storage.", error);
    }
  };

  let deferredPrompt = null;
  let isInstalled = isStandalone || isStored(installedKey);

  const trigger = document.createElement("button");
  trigger.className = "pwa-install-trigger";
  trigger.type = "button";
  trigger.textContent = "Install App";
  trigger.hidden = isInstalled;

  const banner = document.createElement("section");
  banner.className = "pwa-install-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-labelledby", "pwa-install-title");
  banner.setAttribute("aria-describedby", "pwa-install-description");
  banner.hidden = true;

  const title = document.createElement("h2");
  title.id = "pwa-install-title";
  title.textContent = "Install Archbishop Emmah Isong";

  const description = document.createElement("p");
  description.id = "pwa-install-description";
  description.textContent =
    "Access the Life and Ministry of Archbishop Emmah Gospel Isong directly from your device.";

  const instructions = document.createElement("p");
  instructions.hidden = true;

  const actions = document.createElement("div");
  actions.className = "pwa-install-actions";

  const installButton = document.createElement("button");
  installButton.type = "button";
  installButton.textContent = "Install Now";

  const dismissButton = document.createElement("button");
  dismissButton.type = "button";
  dismissButton.textContent = "Maybe Later";

  actions.append(installButton, dismissButton);
  banner.append(title, description, instructions, actions);
  document.body.append(trigger, banner);

  const showBanner = (focusInstallButton = false) => {
    if (!isInstalled) {
      banner.hidden = false;
      trigger.hidden = true;
      if (focusInstallButton) {
        installButton.focus();
      }
    }
  };

  const hideBanner = () => {
    banner.hidden = true;
    trigger.hidden = isInstalled;
  };

  const isDismissed = () => isStored(dismissedKey);

  trigger.addEventListener("click", () => showBanner(true));

  dismissButton.addEventListener("click", () => {
    store(dismissedKey);
    hideBanner();
  });

  installButton.addEventListener("click", async () => {
    if (isIos) {
      instructions.textContent =
        "In Safari, tap Share, then choose Add to Home Screen.";
      instructions.hidden = false;
      installButton.hidden = true;
      return;
    }

    if (!deferredPrompt) {
      instructions.textContent =
        "To install, use a supported browser's menu and choose its install option.";
      instructions.hidden = false;
      return;
    }

    const prompt = deferredPrompt;
    deferredPrompt = null;
    await prompt.prompt();
    const choice = await prompt.userChoice;

    if (choice.outcome === "dismissed") {
      store(dismissedKey);
      hideBanner();
    } else {
      instructions.textContent =
        "The browser accepted the request. Installation is not confirmed yet.";
      instructions.hidden = false;
      installButton.hidden = true;
    }
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isDismissed() && !isInstalled) {
      showBanner();
    }
  });

  window.addEventListener("appinstalled", () => {
    isInstalled = true;
    store(installedKey);
    hideBanner();
    trigger.hidden = true;
  });

  if (isIos && !isDismissed() && !isInstalled) {
    showBanner();
  }
})();
