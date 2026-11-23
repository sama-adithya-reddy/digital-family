/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F2F7F4',
          100: '#E1EDE6',
          200: '#C3DCCF',
          300: '#97C2AC',
          400: '#64A382',
          500: '#3F8663',
          600: '#2E6C4E',
          700: '#26563F',
          800: '#1F4532',
          900: '#173326',
          950: '#0D1D16',
        },
        cream: {
          50: '#FDFCF9',
          100: '#FBF9F5',
          200: '#F5F0E6',
          300: '#EBE2D1',
          400: '#DDD0B8',
          500: '#C5B597',
        },
        gold: {
          50: '#FAF6EC',
          100: '#F4ECCD',
          200: '#E9D698',
          300: '#DCBD61',
          400: '#D0A737',
          500: '#B68E24',
          600: '#916E1B',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
