/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        cream: "#F5EDD6",
        ink: "#1A1208",
        saffron: "#E8690A",
        "bottle-green": "#1B4332",
        vermillion: "#C1392B",
        turmeric: "#D4A017",
        "paper-dark": "#E8D9B5",
        "stamp-red": "#8B1A1A",
        chalk: "#F9F4E8",
        "shadow-ink": "rgba(26,18,8,0.12)",
      },
      fontFamily: {
        serif: ["InstrumentSerif-Regular", "Playfair Display", "serif"],
        sans: ["SpaceGrotesk-Regular", "sans-serif"],
        mono: ["CourierPrime-Regular", "monospace"],
      },
      borderWidth: {
        '3': '3px',
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px #1A1208',
        'brutal-pressed': '2px 2px 0px 0px #1A1208',
      }
    },
  },
  plugins: [],
}
