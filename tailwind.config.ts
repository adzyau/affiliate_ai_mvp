import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2F80ED',
          dark: '#1B4F9C',
        },
        accent: '#F2994A',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

export default config;
