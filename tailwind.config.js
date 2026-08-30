/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FAF8F5',
          100: '#F5F2EB',
          200: '#EBE5D9',
          300: '#DDD5C4',
          400: '#C2B69F',
        },
        dark: {
          900: '#0F1216',
          800: '#14181E',
          700: '#1F252E',
          600: '#2A323E',
        },
        lime: {
          400: '#C4F73C',
          500: '#B8F028',
          600: '#9ED618',
          700: '#81B20F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
