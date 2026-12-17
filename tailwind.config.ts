import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#244331", 700: "#1c3526", 600: "#2d5440" },
        cream: { DEFAULT: "#F5EFE4", 50: "#FBF8F2", 200: "#EAE1D0" },
        gold: { DEFAULT: "#C6A66B", 600: "#A88B52" },
        charcoal: "#343A35",
        sage: { DEFAULT: "#A9B6A1", 200: "#D5DCD0", 100: "#E6EAE1" },
      },
      fontFamily: {
        serif: ['"Playfair Display Variable"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(36,67,49,.06), 0 12px 32px -12px rgba(36,67,49,.18)",
      },
      keyframes: {
        rise: { "0%": { opacity: "0", transform: "translateY(10px)" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: { rise: "rise .4s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
