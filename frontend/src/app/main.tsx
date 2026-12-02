import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import { store } from "@bridgelyn/auth";
import { ThemeProvider, i18nReady } from "@bridgelyn/maya-kit";

// Self-hosted brand fonts (ADR-025): no third-party font CDN, works offline and
// under a strict CSP. Plus Jakarta Sans sets the UI; JetBrains Mono is for IDs
// only; Inter is loaded at 800 only — for the wordmark.
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/inter/800.css";
// Indian scripts (ADR-029). Each face downloads only when its script is on screen.
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource-variable/noto-sans-bengali";
import "@fontsource-variable/noto-sans-tamil";
import "@fontsource-variable/noto-sans-telugu";
import "@fontsource-variable/noto-sans-kannada";
import "@fontsource-variable/noto-sans-malayalam";
import "@fontsource-variable/noto-sans-gujarati";
import "@fontsource-variable/noto-sans-gurmukhi";
import "@fontsource-variable/noto-sans-oriya";

import { App } from "./App";
import "./index.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root element");
}

// Paint once the starting language is ready, so nobody sees English flash first.
void i18nReady.finally(() => {
  createRoot(container).render(
    <StrictMode>
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>
    </StrictMode>,
  );
});
