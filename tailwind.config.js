/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cafe: {
          bg: '#FBF6EE',
          parchment: '#F3E7D3',
          wood: '#C68B59',
          outline: '#3E2723',
          matcha: '#7A9E7E',
          terracotta: '#E06D3B',
          berry: '#C84B5B',
        },
      },
      fontFamily: {
        display: ['"Fredoka"', 'sans-serif'],
        body: ['"Nunito"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
