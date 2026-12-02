import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#F0FAF4",
          100: "#D6F0E3",
          200: "#AADEC6",
          300: "#6FC5A0",
          400: "#2DA870",
          500: "#1A6B45",
          600: "#0D4A2F",
          700: "#0B3D27",
          800: "#062416",
          900: "#03120B",
        },
        gold: {
          300: "#FAD07A",
          400: "#F5A623",
          500: "#E8970F",
          600: "#B97F0E",
        },
        ink:   "#16211A",
        body:  "#404B43",
        muted: "#6E7B71",
        faint: "#9AA79D",
        line:  "#E3E8E3",
        page:  "#F6F7F5",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card:        "0 1px 3px rgba(22,33,26,0.06), 0 1px 2px rgba(22,33,26,0.04)",
        "card-hover": "0 10px 28px rgba(22,33,26,0.12)",
        search:      "0 8px 30px rgba(22,33,26,0.10)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease forwards",
        "marquee": "marquee 45s linear infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to:   { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
