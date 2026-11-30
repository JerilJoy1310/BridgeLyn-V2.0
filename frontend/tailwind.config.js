/** @type {import('tailwindcss').Config} */
// Brand values mirror src/modules/maya-kit/theme/tokens.ts (ADR-024).
// tests/tokens.test.ts in maya-kit fails if these drift from the tokens.
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Midnight Navy — brand authority: hero, premium bands, footer, sidebar.
        bridgenavy: {
          DEFAULT: "#142B4F",
          900: "#0F2140",
          950: "#0A1A33",
        },
        // Electric Blue — interaction: buttons, links, active states, highlights.
        bridgeblue: {
          DEFAULT: "#4169E1",
          50: "#F5F7FC",
          100: "#E8EEFF",
          300: "#8EA6F5",
          600: "#3457C9",
          700: "#2B48A8",
        },
        // Intelligent Teal — progress, success highlights, AI. Fills/on-dark only;
        // use teal-700 for teal text on light grounds.
        bridgeteal: {
          DEFAULT: "#20C6B7",
          50: "#E7F9F7",
          100: "#C6F1EC",
          500: "#20C6B7",
          700: "#0B7A70",
        },
        // Slate Black — headings and body text.
        bridgeink: {
          DEFAULT: "#172033",
        },
        // Cloud White — app background.
        bridgecloud: "#F5F7FC",
        // Semantic (light grounds; -300 for dark grounds).
        bridgered: { DEFAULT: "#D92D20", 300: "#F97066" },
        bridgeamber: { DEFAULT: "#B54708", 300: "#FDB022" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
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
