import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#647084",
        line: "#D7DEE8",
        panel: "#F7F9FC",
        brand: "#176B87",
        action: "#D97706",
        ok: "#147D64",
        warn: "#B45309",
        bad: "#B42318"
      },
      boxShadow: {
        soft: "0 14px 40px rgba(20, 32, 50, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
