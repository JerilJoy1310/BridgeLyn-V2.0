/** Types for tailwind.config.js, so tests can check it against the design tokens (ADR-025). */
type Scale = Record<string, string>;

declare const config: {
  content: string[];
  theme: {
    extend: {
      colors: {
        bridgeink: Scale;
        bridgedeep: Scale;
        bridgecanvas: Scale;
        bridgeaction: Scale;
        bridgeproof: Scale;
        bridgejo: Scale;
        bridgemuted: Scale;
        bridgered: Scale;
        bridgeamber: Scale;
      };
      fontFamily: Record<string, string[]>;
      [key: string]: unknown;
    };
  };
  plugins: unknown[];
};

export default config;
