/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'warm-pink': {
          50: '#fef5f8',
          100: '#fde8f1',
          200: '#fcd5e6',
          300: '#fab4d3',
          400: '#f78bb8',
          500: '#f06292',
          600: '#e74c7e',
          700: '#d63a6b',
          800: '#b32d58',
          900: '#8f244a',
        },
        'warm-orange': {
          50: '#fff8f0',
          100: '#ffeede',
          200: '#ffd9b8',
          300: '#ffbb87',
          400: '#ff9654',
          500: '#ff7b2e',
          600: '#f55d14',
          700: '#cc460d',
          800: '#a13812',
          900: '#822f12',
        },
        'warm-blue': {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#b9e6fe',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      backgroundImage: {
        'warm-gradient': 'linear-gradient(135deg, #fef5f8 0%, #fff8f0 35%, #ffeede 70%, #e0f2fe 100%)',
        'warm-gradient-alt': 'linear-gradient(to bottom right, #fde8f1, #ffd9b8, #b9e6fe)',
      },
    },
  },
  plugins: [],
};
