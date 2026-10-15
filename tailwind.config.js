/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Values the markup uses that are not in the default v3 scale
      spacing: {
        13: '3.25rem',
        18: '4.5rem',
      },
      colors: {
        slate: {
          850: '#172032',
        },
        brand: {
          50: '#FFFDF5',
          100: '#FEF9E7',
          200: '#FDF1C5',
          300: '#FBE49A',
          400: '#F6D264',
          500: '#E5A824', // Core Gold
          600: '#C78C13',
          700: '#9E6C0B',
          800: '#754E0B',
          900: '#4D3308',
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Outfit', 'sans-serif'],
        display: ['Cairo', 'Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
