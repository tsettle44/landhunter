/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          950: "#0a0e14",
          900: "#0f151f",
          800: "#161e2b",
          700: "#1e293b",
        },
      },
    },
  },
  plugins: [],
};
