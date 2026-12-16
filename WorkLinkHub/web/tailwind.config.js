/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50: '#F0FDFA', 500: '#14B8A6', 600: '#0F766E' },
        accent: { 50: '#FFFBEB', 500: '#F59E0B' },
        ink: { 900: '#0F172A', 600: '#475569', 400: '#94A3B8' },
        surface: '#FFFFFF', canvas: '#F8FAFC', border: '#E2E8F0',
        success: '#16A34A', warning: '#D97706', danger: '#DC2626',
        category: { job: '#2563EB', training: '#7C3AED', volunteer: '#059669' }
      },
      fontFamily: { heading: ['Plus Jakarta Sans', 'sans-serif'], body: ['Inter', 'sans-serif'] },
      borderRadius: { card: '20px' },
      boxShadow: { card: '0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.06)' }
    }
  },
  plugins: []
};
