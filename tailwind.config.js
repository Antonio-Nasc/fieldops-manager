/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/features/**/*.{js,jsx,ts,tsx}",
    "./src/shared/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        field: {
          50: "#eef8f5",
          100: "#d6efe8",
          500: "#1d8a72",
          600: "#16705e",
          900: "#0f3f36"
        }
      }
    }
  },
  plugins: []
};
