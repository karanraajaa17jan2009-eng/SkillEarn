/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { ink: '#0a0a0a', flame: '#e11d2e', paper: '#f7f5f2' },
      fontFamily: { display: ['Trebuchet MS', 'Segoe UI', 'sans-serif'], sans: ['Segoe UI', 'sans-serif'] }
    }
  },
  plugins: []
};
