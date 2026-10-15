/** @type {import('tailwindcss').Config} */
// Raseel: the Gulf travel-site standard, executed with care (craft bar: Almosafer).
// White surfaces, navy ink (Tailwind slate), one calm teal accent for actions, and the logo
// gold kept for the logo, ratings and small highlights. The stock `amber` scale that the
// markup uses for primary actions is remapped to the teal accent.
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
        // Primary accent (was gold). 400 is the action colour.
        amber: {
          50: '#EAF6F6',
          100: '#D2ECED',
          200: '#A6D8DC',
          300: '#6FBEC5',
          400: '#0E7C86',
          500: '#0B6C75',
          600: '#0A5F67',
          700: '#084F56',
          800: '#063F45',
          900: '#053236',
          950: '#032226',
        },
        // The logo gold, for the logo, stars and small highlights only
        gold: {
          DEFAULT: '#FFC048',
          soft: '#FFF4DC',
          dark: '#B7791F',
        },
        brand: {
          50: '#FFFDF5',
          100: '#FEF9E7',
          200: '#FDF1C5',
          300: '#FBE49A',
          400: '#F6D264',
          500: '#E5A824',
          600: '#C78C13',
          700: '#9E6C0B',
          800: '#754E0B',
          900: '#4D3308',
        }
      },
      borderRadius: {
        '2xl': '0.875rem',
        '3xl': '1.125rem',
      },
      boxShadow: {
        // Soft, offset, never a glow
        card: '0 1px 2px rgba(15, 23, 42, 0.06), 0 6px 20px -8px rgba(15, 23, 42, 0.12)',
        lift: '0 2px 4px rgba(15, 23, 42, 0.06), 0 18px 40px -16px rgba(15, 23, 42, 0.22)',
        xl: '0 4px 8px -2px rgba(15, 23, 42, 0.06), 0 20px 36px -12px rgba(15, 23, 42, 0.16)',
        '2xl': '0 6px 12px -4px rgba(15, 23, 42, 0.08), 0 28px 48px -18px rgba(15, 23, 42, 0.24)',
      },
      fontFamily: {
        sans: ['Tajawal', 'system-ui', 'sans-serif'],
        display: ['Tajawal', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
