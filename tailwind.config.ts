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
          '"Plus Jakarta Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          '"JetBrains Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      colors: {
        brand: {
          DEFAULT: "var(--brand-600)",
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
          cta: "var(--brand-cta)",
          "cta-hover": "var(--brand-cta-hover)",
          "cta-active": "var(--brand-cta-active)",
        },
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
        "surface-subtle": "var(--surface-subtle)",
        page: "var(--bg-page)",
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
        control: "var(--radius-control)",     // 6px
        container: "var(--radius-container)", // 10px
        modal: "var(--radius-modal)",         // 14px
        DEFAULT: "6px",
        sm: "6px",
        md: "6px",
        lg: "10px",
        xl: "10px",
        "2xl": "14px",
        "3xl": "14px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        popover: "var(--shadow-popover)",
        modal: "var(--shadow-modal)",
        subtle: "none",
      },
    },
  },
  plugins: [],
};
export default config;
