import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-sans)",
          '"Geist Sans"',
          '"Plus Jakarta Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          '"Geist Mono"',
          '"JetBrains Mono"',
          "ui-monospace",
          "monospace",
        ],
      },
      colors: {
        // Deep Teal-Ink Brand Tokens
        brand: {
          50: "var(--brand-50)",
          100: "var(--brand-100)",
          200: "var(--brand-200)",
          300: "var(--brand-300)",
          400: "var(--brand-400)",
          500: "var(--brand-500)",
          600: "var(--brand-600)",
          700: "var(--brand-700)",
          800: "var(--brand-800)",
          900: "var(--brand-900)",
          950: "var(--brand-950)",
        },
        // Cool, Crisp Neutral Scale
        neutral: {
          50: "var(--neutral-50)",
          100: "var(--neutral-100)",
          200: "var(--neutral-200)",
          300: "var(--neutral-300)",
          400: "var(--neutral-400)",
          500: "var(--neutral-500)",
          600: "var(--neutral-600)",
          700: "var(--neutral-700)",
          800: "var(--neutral-800)",
          900: "var(--neutral-900)",
        },
        surface: "var(--surface)",
        page: "var(--bg-page)",
        // Semantic Token Mapping
        success: {
          DEFAULT: "var(--success)",
          bg: "var(--success-bg)",
          border: "var(--success-border)",
          solid: "var(--success-solid)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          bg: "var(--warning-bg)",
          border: "var(--warning-border)",
          solid: "var(--warning-solid)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          bg: "var(--danger-bg)",
          border: "var(--danger-border)",
          solid: "var(--danger-solid)",
        },
        info: {
          DEFAULT: "var(--info)",
          bg: "var(--info-bg)",
          border: "var(--info-border)",
          solid: "var(--info-solid)",
        },
        border: "var(--neutral-200)",
        input: "var(--neutral-300)",
        ring: "var(--brand-600)",
        background: "var(--bg-page)",
        foreground: "var(--neutral-900)",
        primary: {
          DEFAULT: "var(--brand-600)",
          foreground: "#ffffff",
          hover: "var(--brand-700)",
        },
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--neutral-900)",
        },
      },
      borderRadius: {
        control: "var(--radius-control)",     // 8px
        container: "var(--radius-container)", // 12px
        DEFAULT: "8px",
        sm: "8px",
        md: "8px",
        lg: "12px",
        xl: "12px",
        "2xl": "12px",
        "3xl": "12px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        popover: "var(--shadow-popover)",
        modal: "var(--shadow-modal)",
        subtle: "0 1px 2px 0 rgba(11, 18, 32, 0.05)",
      },
    },
  },
  plugins: [],
};
export default config;
