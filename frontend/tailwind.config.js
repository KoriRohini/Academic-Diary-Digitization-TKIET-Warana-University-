/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F6F6F2',
        surface: '#FFFFFF',
        ink: '#1E2A22',
        'ink-soft': '#586355',
        line: '#DDE1D6',
        'line-strong': '#C6CCBE',
        accent: '#2D5F45',
        'accent-deep': '#1F462F',
        'accent-soft': '#E6EEE7',
        brass: '#A9895F',
        rust: '#A64B34',
        'rust-soft': '#F5E5DE',
      },
    },
  },
  plugins: [],
}