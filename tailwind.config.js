/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "sans-serif"],
        serif: ["Fraunces", "serif"],
      },
      colors: {
        brand: {
          orange: "#e05a2b",
          cream: "#fff5ec",
          brown: "#2d2013",
          beige: "#fdf8f5",
          charcoal: "#1c1917",
        }
      }
    },
  },
  plugins: [],
}