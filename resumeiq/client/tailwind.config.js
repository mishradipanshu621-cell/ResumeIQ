/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 50: '#F4F6FB', 100: '#E6EAF3', 200: '#CCD4E6', 300: '#9AA6C4', 400: '#6C7A9E', 500: '#4A5878', 600: '#2F3C5E', 700: '#1F2C4F', 800: '#15224A', 900: '#0D1838', 950: '#08102B' },
        violet: { 50: '#F4F2FF', 100: '#E9E5FF', 200: '#D4CCFF', 300: '#B5A8FA', 400: '#9B8CF5', 500: '#7B6BEA', 600: '#6455D6', 700: '#5043B8' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
