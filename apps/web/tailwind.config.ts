import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        panel: "#ffffff",
        line: "#d7dde5",
        brand: "#0f766e",
        signal: "#d97706",
        danger: "#dc2626",
        info: "#0369a1"
      },
      boxShadow: {
        soft: "0 12px 36px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

