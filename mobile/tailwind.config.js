/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#1A56DB',
        secondary: '#7C3AED',
        success: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706',
      },
    },
  },
  plugins: [],
};
