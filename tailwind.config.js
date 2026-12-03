export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0d0c12',
        surface: '#15131e',
        card: '#111018',
        ink: '#20161e',
        paper: '#f7f3f8',
        muted: '#a49cad',
        sakura: {
          50: '#fff7fa',
          100: '#fdebf2',
          200: '#fbdbe6',
          300: '#f3b6cc',
          400: '#ea93b3',
          500: '#dc6b97',
          600: '#c34d7b',
          700: '#9e3861',
          800: '#762849',
          900: '#4e1a31'
        }
      },
      fontFamily: {
        sans: ['Josefin Sans', 'sans-serif'],
        display: ['Josefin Sans', 'sans-serif'],
        body: ['Josefin Sans', 'sans-serif']
      },
      boxShadow: {
        panel: '0 24px 80px rgba(0, 0, 0, 0.34)',
        cardHover: '0 16px 32px rgba(7, 6, 12, 0.56)',
        modal: '0 28px 100px rgba(0, 0, 0, 0.72)'
      }
    }
  },
  plugins: []
};
