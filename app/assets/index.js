const THEME_STORAGE_KEY = "gmw-theme";
const THEME_MODES = ["auto", "light", "dark"];
const THEME_META = {
  auto: { icon: "circle-half-stroke", label: "Theme: Auto (follows OS)" },
  light: { icon: "sun", label: "Theme: Light" },
  dark: { icon: "moon", label: "Theme: Dark" },
};

class GmwThemeToggle extends HTMLElement {
  connectedCallback() {
    this.render();
    this.addEventListener("click", this.handleClick);
  }

  disconnectedCallback() {
    this.removeEventListener("click", this.handleClick);
  }

  get mode() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_MODES.includes(saved) ? saved : "auto";
  }

  handleClick = () => {
    const nextIndex = (THEME_MODES.indexOf(this.mode) + 1) % THEME_MODES.length;
    const nextMode = THEME_MODES[nextIndex];
    localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    if (typeof window.__gmwApplyTheme === "function") {
      window.__gmwApplyTheme(nextMode);
    }
    this.render();
  };

  render() {
    const meta = THEME_META[this.mode];
    this.innerHTML = `
      <wa-button appearance="plain" size="s" aria-label="${meta.label}" title="${meta.label}">
        <wa-icon name="${meta.icon}" label="${meta.label}"></wa-icon>
      </wa-button>
    `;
  }
}

customElements.define("gmw-theme-toggle", GmwThemeToggle);

// Non-blocking toast notifications for non-form HTMX errors
function showToast(message, variant = "danger") {
  const region = document.getElementById("toast-region");
  if (!region) {
    return;
  }

  const callout = document.createElement("wa-callout");
  callout.setAttribute("variant", variant);
  callout.setAttribute("size", "s");

  const icon = document.createElement("wa-icon");
  icon.setAttribute("slot", "icon");
  icon.setAttribute("name", variant === "danger" ? "triangle-exclamation" : "circle-info");

  const text = document.createElement("span");
  text.textContent = message || "Something went wrong. Please try again.";

  callout.append(icon, text);
  region.append(callout);

  setTimeout(() => {
    callout.remove();
  }, 6000);
}

// Drawer triggers
document.addEventListener("click", (evt) => {
  const openDrawerBtn = evt.target.closest("[data-open-drawer]");
  if (openDrawerBtn) {
    const drawer = document.getElementById(openDrawerBtn.dataset.openDrawer);
    if (drawer) {
      drawer.open = true;
    }
  }
});

// Blur <wa-input> before HTMX swaps so HTMX's synchronous focus restoration
// doesn't call WaInput.focus() before the swapped element's shadow DOM renders.
document.addEventListener("htmx:beforeSwap", (evt) => {
  if (evt.detail?.shouldSwap && document.activeElement?.tagName === "WA-INPUT") {
    document.activeElement.blur();
  }
});

// Focus guess input once Web Awesome finishes rendering its shadow DOM
async function focusGuessInput() {
  const input = document.getElementById("guess-input");
  if (!input) {
    return;
  }

  await customElements.whenDefined("wa-input");
  if (input.updateComplete) {
    await input.updateComplete;
  }

  requestAnimationFrame(() => {
    if (typeof input.focus === "function") {
      input.focus();
    }
  });
}

// Focus guess input after HTMX swaps
document.addEventListener("htmx:afterSwap", () => {
  focusGuessInput();
});

// Handle HTMX response errors
document.addEventListener("htmx:responseError", (evt) => {
  if (evt.detail?.elt?.id !== "guess-form") {
    const detail = evt.detail?.xhr?.statusText || "Request failed";
    showToast(`Error: ${detail}`);
    return;
  }

  const input = document.getElementById("guess-input");
  const helper = document.getElementById("invalid-helper");
  const helperText = document.getElementById("invalid-helper-text");

  if (input) {
    input.setAttribute("aria-invalid", "true");
    input.classList.add("guess-input--invalid");
    if (typeof input.focus === "function") {
      input.focus();
    }
  }
  if (helperText) {
    helperText.textContent = evt.detail.xhr.responseText;
  } else if (helper) {
    helper.textContent = evt.detail.xhr.responseText;
  }
  if (helper) {
    helper.classList.remove("hide");
  }
});

// Clear any invalid states when typing in the guess input
const guesser = document.getElementById("guesser");
if (guesser) {
  guesser.addEventListener("keydown", () => {
    const input = document.getElementById("guess-input");
    const helper = document.getElementById("invalid-helper");
    const helperText = document.getElementById("invalid-helper-text");

    if (input) {
      input.removeAttribute("aria-invalid");
      input.classList.remove("guess-input--invalid");
    }
    if (helperText) {
      helperText.textContent = "";
    }
    if (helper) {
      helper.classList.add("hide");
    }
  });
}
