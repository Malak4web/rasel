/** @type {import('tailwindcss').Config} */
// Raseel: the Gulf travel-site standard, executed with care (craft bar: Almosafer).
// Brand colours are the logo's: gold #FFC048 for every action and highlight, navy #0F172A
// (Tailwind slate-900) for ink and dark bands, on white surfaces. The stock `amber` scale the
// markup uses for primary actions is remapped to the logo gold.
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
        // Primary accent = the logo gold. 400 is the action colour (navy text on it);
        // 600/700 are the readable gold for text and icons on white.
        amber: {
          50: '#FFF8E7',
          100: '#FFEFC6',
          200: '#FFE09B',
          300: '#FFD272',
          400: '#FFC048',
          500: '#F5AD22',
          600: '#9A6605',
          700: '#7A5104',
          800: '#5C3D03',
          900: '#3F2A02',
          950: '#261901',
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
        sans: ['Tajawal', 'Tajawal Fallback', 'system-ui', 'sans-serif'],
        display: ['Tajawal', 'Tajawal Fallback', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
