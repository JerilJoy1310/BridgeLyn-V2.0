import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import { store } from "@bridgelyn/auth";
import { ThemeProvider } from "@bridgelyn/maya-kit";

// Self-hosted brand fonts (ADR-025): no third-party font CDN, works offline and
// under a strict CSP. Plus Jakarta Sans sets the UI; Unbounded is the loud
// marketing display face; JetBrains Mono is for IDs only; Inter is loaded at
// 800 only — for the wordmark.
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/inter/800.css";

import { App } from "./App";
import "./index.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root element");
}

createRoot(container).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
