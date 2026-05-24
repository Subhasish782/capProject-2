import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f4f6f8",
          100: "#e8ecf0",
          200: "#cfd8e3",
          300: "#a8b8cc",
          400: "#7a8fa8",
          500: "#5a6f87",
          600: "#475a6e",
          700: "#3b4a5c",
          800: "#333f4e",
          900: "#2d3642",
          950: "#1a2028",
        },
        accent: {
          DEFAULT: "#0d9488",
          muted: "#5eead4",
          deep: "#0f766e",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(15, 23, 42, 0.08)",
        card: "0 8px 30px -12px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
