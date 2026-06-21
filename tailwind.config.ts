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
      colors: {
        primary: {
          DEFAULT: "#0F4C81",
          50: "#EBF3FB",
          100: "#C8DCF3",
          200: "#91B9E7",
          300: "#5A96DB",
          400: "#2373CF",
          500: "#0F4C81",
          600: "#0C3D68",
          700: "#092E4F",
          800: "#061F36",
          900: "#03101D",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#2BB673",
          50: "#E8F8F1",
          100: "#C0ECDA",
          200: "#81D9B5",
          300: "#42C690",
          400: "#2BB673",
          500: "#23925C",
          600: "#1B6E45",
          700: "#134A2E",
          800: "#0B2617",
          900: "#040D08",
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#F4B400",
          50: "#FFF8E1",
          100: "#FFEDB3",
          200: "#FFD966",
          300: "#FFC619",
          400: "#F4B400",
          500: "#CC9700",
          600: "#A47A00",
          700: "#7C5C00",
          800: "#543F00",
          900: "#2C2100",
          foreground: "#000000",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "Noto Sans Arabic", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(15,76,129,0.08), 0 0 1px rgba(15,76,129,0.12)",
        "card-hover": "0 8px 24px rgba(15,76,129,0.15), 0 0 1px rgba(15,76,129,0.12)",
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.3s ease-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
