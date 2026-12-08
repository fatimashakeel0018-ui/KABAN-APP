/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#0B1020',
          900: '#151D32',
          800: '#1E293B',
        },
        accent: {
          DEFAULT: '#A78BFA',
          deep: '#7C5CFC',
          violet: '#8B5CF6',
          indigo: '#6366F1',
        },
        ink: '#F8FAFC',
        muted: '#94A3B8',
        line: '#334155',
        success: '#34D399',
        danger: '#FB7185',
      },
      boxShadow: {
        card: '0 24px 80px rgba(2, 6, 23, 0.45)',
        glow: '0 10px 40px rgba(99, 102, 241, 0.35)',
      },
    },
  },
  plugins: [],
}
