/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#f8fafc',
          dark: '#090d16',
        },
        surface: {
          DEFAULT: '#ffffff',
          dark: '#111827',
        },
        elevated: {
          DEFAULT: '#ffffff',
          dark: '#1e293b',
        },
        emerald: {
          accent: '#059669',
          bright: '#10b981',
        },
        indigo: {
          accent: '#4f46e5',
          bright: '#6366f1',
        },
        amber: {
          accent: '#d97706',
          bright: '#f59e0b',
        },
        coral: {
          accent: '#e11d48',
          bright: '#f43f5e',
        },
      },
    },
  },
  plugins: [],
};
