import animate from 'tailwindcss-animate';
import plugin from 'tailwindcss/plugin';

import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    borderRadius: {
      '3xl': 'calc(var(--radius) + 2rem)',
      '2xl': 'calc(var(--radius) + 1rem)',
      '1xl': 'calc(var(--radius) + 0.5rem)',
      xl: 'calc(var(--radius) + 0.25rem)',
      lg: 'var(--radius)',
      md: 'calc(var(--radius) - 0.125rem)',
      DEFAULT: 'calc(var(--radius) - 0.25rem)',
      sm: 'calc(var(--radius) - 0.375rem)',
      xs: 'calc(var(--radius) - 0.5rem)',
      full: '9999px',
      none: '0',
    },
    container: undefined,
    extend: {
      margin: {
        'header-height': 'var(--header-height)',
      },
      opacity: {
        hover: '0.8',
      },
      fontFamily: {
        main: ['var(--font-family)'],
      },
      height: {
        'header-height': 'var(--header-height)',
      },
      fontSize: {
        title: ['var(--title-font-size)', '1.3'],
        subtitle: ['var(--subtitle-font-size)', '1.3'],
        CTA: ['var(--CTA-font-size)', '1.5'],
        p: ['var(--p-font-size)', '1.65'],
        sm: ['var(--small-font-size)', '1.5'],
        xs: ['var(--xs-small-font-size)', '1.5'],
      },
      colors: {
        gray: {
          50: 'hsl(var(--gray-50))',
          100: 'hsl(var(--gray-100))',
          200: 'hsl(var(--gray-200))',
          300: 'hsl(var(--gray-300))',
          400: 'hsl(var(--gray-400))',
          500: 'hsl(var(--gray-500))',
          600: 'hsl(var(--gray-600))',
          700: 'hsl(var(--gray-700))',
          800: 'hsl(var(--gray-800))',
          900: 'hsl(var(--gray-900))',
        },

        background: 'hsl(var(--background))',
        'background-secondary': 'hsl(var(--background-secondary))',
        foreground: 'hsl(var(--foreground))',
        'foreground-dark': 'hsl(var(--foreground-dark))',
        'foreground-light': 'hsl(var(--foreground-light))',
        hover: 'hsl(var(--hover))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          accent: 'hsl(var(--popover-accent))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      screens: {
        phone: '450px',
        xs: '550px',
        tab: '900px',
        mobile: '640px',
      },
      animation: {
        'shimmer-slide':
          'shimmer-slide var(--speed) ease-in-out infinite alternate',
        'spin-around': 'spin-around calc(var(--speed) * 2) infinite linear',
      },
      keyframes: {
        'shimmer-slide': {
          '0%': { transform: 'translate(-100%, 0)' },
          '100%': { transform: 'translate(100%, 0)' },
        },
        'spin-around': {
          '0%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(90deg)' },
          '50%': { transform: 'rotate(180deg)' },
          '75%': { transform: 'rotate(270deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  corePlugins: {
    container: false,
    space: false,
  },
  plugins: [
    plugin(function ({ matchUtilities, theme }) {
      matchUtilities(
        {
          'space-x': (value) => ({
            '& > :not([hidden]) ~ :not([hidden]):not([data-ignore])': {
              'margin-inline-start': value,
            },
          }),
        },
        { values: theme('spacing') }
      );
      matchUtilities(
        {
          'space-x-e': (value) => ({
            '& > * + *': {
              'margin-inline-end': value,
            },
          }),
        },
        { values: theme('spacing') }
      );
      matchUtilities(
        {
          'space-y': (value) => ({
            '& > :not([hidden]) ~ :not([hidden]):not([data-ignore])': {
              'margin-top': value,
            },
          }),
        },
        { values: theme('spacing') }
      );
      matchUtilities(
        {
          dh: (value) => ({
            height: `${value}vh`,
            '@supports (height: 1dvh)': {
              height: `${value}dvh`,
            },
          }),
        },
        {
          values: Object.fromEntries(
            Array.from({ length: 101 }, (_, i) => [i, i])
          ) as Record<number, number>,
        }
      );
    }),
    animate,
  ],
};
export default config;
