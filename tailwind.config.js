/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary, #4f46e5)',
          dark: 'var(--color-primary-dark, #4338ca)',
          light: 'var(--color-primary-light, #818cf8)',
          container: 'var(--color-primary-container, #eef2ff)',
          fixed: 'var(--color-primary-fixed, #e2dfff)',
        },
        surface: {
          DEFAULT: 'var(--color-surface, #f8f9ff)',
          dim: 'var(--color-surface-dim, #cbdbf5)',
          bright: 'var(--color-surface-bright, #f8f9ff)',
          container: {
            lowest: 'var(--color-surface-lowest, #ffffff)',
            low: 'var(--color-surface-low, #eff4ff)',
            DEFAULT: 'var(--color-surface-container, #e5eeff)',
            high: 'var(--color-surface-high, #dce9ff)',
            highest: 'var(--color-surface-highest, #d3e4fe)',
          },
          variant: 'var(--color-surface-variant, #d3e4fe)',
          tint: '#4d44e3',
        },
        'on-surface': {
          DEFAULT: 'var(--color-on-surface, #0b1c30)',
          variant: 'var(--color-on-surface-variant, #464555)',
        },
        'inverse-surface': 'var(--color-inverse-surface, #213145)',
        'inverse-on-surface': 'var(--color-inverse-on-surface, #eaf1ff)',
        secondary: {
          DEFAULT: '#00687a',
          container: '#57dffe',
          fixed: '#acedff',
        },
        tertiary: {
          DEFAULT: '#005338',
          container: '#006e4b',
          fixed: '#6ffbbe',
          'fixed-dim': '#4edea3',
        },
        outline: {
          DEFAULT: 'var(--color-outline, #777587)',
          variant: 'var(--color-outline-variant, #c7c4d8)',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
        }
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'glow-sm': '0 0 20px -5px rgba(79, 70, 229, 0.25)',
        'glow-md': '0 0 35px -5px rgba(79, 70, 229, 0.35)',
        'glow-lg': '0 0 50px -10px rgba(79, 70, 229, 0.45)',
        'card-hover': '0 20px 30px -10px rgba(15, 23, 42, 0.08), 0 4px 6px -2px rgba(15, 23, 42, 0.04)',
      },
      backgroundImage: {
        'grid-pattern': "radial-gradient(circle, rgba(148, 163, 184, 0.15) 1px, transparent 1px)",
      }
    },
  },
  plugins: [],
}
