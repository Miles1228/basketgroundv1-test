import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        court: {
          green: '#16a34a',
          blue: '#2563eb',
        },
      },
    },
  },
  plugins: [],
  // MUI and Tailwind compatibility
  corePlugins: {
    preflight: false,
  },
};

export default config;
