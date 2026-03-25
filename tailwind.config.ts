import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-elevated": "var(--color-surface-elevated)",
        stroke: "var(--color-stroke)",
        text: "var(--color-text)",
        muted: "var(--color-muted)",
        primary: "var(--color-primary)",
        "primary-soft": "var(--color-primary-soft)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)"
      },
      boxShadow: {
        panel: "0 24px 80px rgba(0, 0, 0, 0.45)",
        soft: "0 16px 48px rgba(0, 0, 0, 0.28)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      backgroundImage: {
        "app-glow":
          "radial-gradient(circle at top, rgba(96, 165, 250, 0.16), transparent 34%), radial-gradient(circle at 20% 20%, rgba(45, 212, 191, 0.1), transparent 28%), linear-gradient(180deg, rgba(255,255,255,0.02), transparent)"
      }
    }
  },
  plugins: []
};

export default config;
