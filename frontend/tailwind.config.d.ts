/** Types for tailwind.config.js, so tests can check it against the design tokens (ADR-024). */
type Scale = Record<string, string>;

declare const config: {
  content: string[];
  theme: {
    extend: {
      colors: {
        bridgenavy: Scale;
        bridgeblue: Scale;
        bridgeteal: Scale;
        bridgeink: Scale;
        bridgecloud: string;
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
