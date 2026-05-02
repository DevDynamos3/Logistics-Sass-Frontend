/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
  ],
  darkMode: "class", // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        // Fleetra Brand Colors (Blue-focused)
        primary: {
          50: '#f3fff7',
          100: '#dbfce4',
          200: '#b6f7c8',
          300: '#7eeea2',
          400: '#4ae176',
          500: '#22c55e',
          600: '#0f8a3c',
          700: '#006e2f',
          800: '#005321',
          900: '#002109',
        },
        // Status colors for drivers
        status: {
          available: '#10b981',  // Green
          busy: '#f59e0b',       // Amber
          offline: '#6b7280',    // Gray
          enroute: '#3b82f6',    // Blue
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      spacing: {
        'safe': 'env(safe-area-inset-bottom)', // For iOS safe areas
      },
    },
  },
  plugins: [],
}
