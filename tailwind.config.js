/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'marathon-blue': '#1890FF',
        'marathon-dark': '#0A1628',
        'marathon-danger': '#FF4D4F',
        'marathon-safe': '#52C41A',
        'marathon-gold': '#FAAD14',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        'noto-sans': ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-in-right': 'slide-in-right 0.3s ease-out forwards',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 5px rgba(24, 144, 255, 0.3), 0 0 10px rgba(24, 144, 255, 0.1)',
          },
          '50%': {
            boxShadow: '0 0 10px rgba(24, 144, 255, 0.5), 0 0 20px rgba(24, 144, 255, 0.3), 0 0 30px rgba(24, 144, 255, 0.1)',
          },
        },
        'slide-in-right': {
          from: {
            transform: 'translateX(100%)',
            opacity: '0',
          },
          to: {
            transform: 'translateX(0)',
            opacity: '1',
          },
        },
      },
    },
  },
  plugins: [],
};
