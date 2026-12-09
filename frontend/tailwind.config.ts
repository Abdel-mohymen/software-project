import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF8F3',
        sand: '#F3ECE1',
        'sand-dark': '#E6DAC8',
        espresso: '#1C1917',
        'warm-muted': '#6B625B',
        terracotta: '#C85A32',
        'terracotta-dark': '#A84623',
        olive: '#2F5249',
        'olive-dark': '#213B34',
        ochre: '#D49A42',
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 8px 30px -12px rgba(28, 25, 23, 0.12)',
      },
    },
  },
  plugins: [],
};
export default config;
