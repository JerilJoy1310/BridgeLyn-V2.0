/** @type {import('tailwindcss').Config} */
// Brand values mirror src/modules/maya-kit/theme/tokens.ts (ADR-025).
// tests/tokens.test.ts in maya-kit fails if these drift from the tokens.
const INDIC = [
  "Noto Sans Devanagari Variable",
  "Noto Sans Bengali Variable",
  "Noto Sans Tamil Variable",
  "Noto Sans Telugu Variable",
  "Noto Sans Kannada Variable",
  "Noto Sans Malayalam Variable",
  "Noto Sans Gujarati Variable",
  "Noto Sans Gurmukhi Variable",
  "Noto Sans Oriya Variable",
];

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Role-named brand tokens (ADR-025): a palette change is a value change here
        // and in maya-kit tokens.ts, never a class rename. Palette: "Evergreen".
        // Ink — body text.
        bridgeink: { DEFAULT: "#0A1F17" },
        // Deep — dark surfaces (passport card, dark bands); 700/600 raised/borders on it.
        bridgedeep: { DEFAULT: "#0F2D21", 700: "#1A3D2F", 600: "#2B5241" },
        // Canvas — the page; 200 = mist (subtle fills), 300 = line (hairlines).
        bridgecanvas: { DEFAULT: "#F6F9F7", 200: "#EEF4F0", 300: "#DFE8E3" },
        // Action — buttons, links, brand accent; 300 on deep grounds, 700 hover.
        bridgeaction: { DEFAULT: "#0B7A4B", 50: "#E8F7EF", 300: "#5EE39B", 700: "#08643D" },
        // Proof — XP, stamps, achievements. A fill on light grounds (never text);
        // 700 for proof-family text on light grounds.
        bridgeproof: { DEFAULT: "#FFC531", 50: "#FFF6D9", 700: "#875A00" },
        // Jo — the AI; 300 on deep grounds, 700 text on 50.
        bridgejo: { DEFAULT: "#6A45F5", 50: "#EFEAFF", 300: "#B9A6FF", 700: "#5130E0" },
        // Muted text — DEFAULT on light grounds, 300 on deep.
        bridgemuted: { DEFAULT: "#52635B", 300: "#A9BDB3" },
        // Semantic (light grounds; -300 for dark grounds).
        bridgered: { DEFAULT: "#C4320A", 300: "#F97066" },
        bridgeamber: { DEFAULT: "#A15C07", 300: "#FDB022" },
      },
      // Indian scripts fall through to self-hosted Noto Sans (ADR-029). Keep in
      // step with INDIC_FONT_FAMILIES in maya-kit/i18n/fonts.ts.
      fontFamily: {
        sans: ["Plus Jakarta Sans Variable", "Plus Jakarta Sans", "Inter", ...INDIC, "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans Variable", "Plus Jakarta Sans", "Inter", ...INDIC, "system-ui", "sans-serif"],
        mono: ["JetBrains Mono Variable", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        wordmark: ["Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        glow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "marquee-reverse": "marquee-reverse 40s linear infinite",
        glow: "glow 3s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
