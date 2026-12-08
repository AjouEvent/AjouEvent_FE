/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    /* 글자 크기: 기본값보다 한 단계 크게 쓴다 (xs 12→13, sm 14→15) */
    fontSize: {
      xs: ['13px', { lineHeight: '18px' }],
      sm: ['15px', { lineHeight: '22px' }],
      base: ['16px', { lineHeight: '24px' }],
      lg: ['18px', { lineHeight: '28px' }],
      xl: ['20px', { lineHeight: '28px' }],
      '2xl': ['24px', { lineHeight: '32px' }],
      '3xl': ['30px', { lineHeight: '36px' }],
    },
    extend: {
      /* 넓은 화면에서도 앱은 이 폭의 가운데 단으로 보인다 */
      maxWidth: { app: '768px', wide: '1248px' },
      colors: {
        /* 값은 src/index.css 의 :root 토큰에서만 정의한다 */
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        card: { DEFAULT: 'rgb(var(--card) / <alpha-value>)', foreground: 'rgb(var(--ink) / <alpha-value>)' },
        fill: {
          DEFAULT: 'rgb(var(--fill) / <alpha-value>)',
          subtle: 'rgb(var(--fill-subtle) / <alpha-value>)',
          strong: 'rgb(var(--fill-strong) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          body: 'rgb(var(--ink-body) / <alpha-value>)',
          sub: 'rgb(var(--ink-sub) / <alpha-value>)',
          mute: 'rgb(var(--ink-mute) / <alpha-value>)',
          faint: 'rgb(var(--ink-faint) / <alpha-value>)',
        },
        line: { DEFAULT: 'rgb(var(--line) / <alpha-value>)', subtle: 'rgb(var(--line-subtle) / <alpha-value>)' },
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          hover: 'rgb(var(--primary-hover) / <alpha-value>)',
          pressed: 'rgb(var(--primary-pressed) / <alpha-value>)',
          soft: 'rgb(var(--primary-soft) / <alpha-value>)',
          ink: 'rgb(var(--primary-ink) / <alpha-value>)',
          'soft-hover': 'rgb(var(--primary-soft-hover) / <alpha-value>)',
          foreground: 'rgb(var(--primary-foreground) / <alpha-value>)',
        },
        ajou: {
          DEFAULT: 'rgb(var(--ajou) / <alpha-value>)',
          50: 'rgb(var(--ajou-50) / <alpha-value>)',
          100: 'rgb(var(--ajou-100) / <alpha-value>)',
          200: 'rgb(var(--ajou-200) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--danger) / <alpha-value>)',
          hover: 'rgb(var(--danger-hover) / <alpha-value>)',
          soft: 'rgb(var(--danger-soft) / <alpha-value>)',
          'soft-hover': 'rgb(var(--danger-soft-hover) / <alpha-value>)',
          ink: 'rgb(var(--danger-ink) / <alpha-value>)',
        },
        success: { DEFAULT: 'rgb(var(--success) / <alpha-value>)', soft: 'rgb(var(--success-soft) / <alpha-value>)' },
        warning: { DEFAULT: 'rgb(var(--warning) / <alpha-value>)', soft: 'rgb(var(--warning-soft) / <alpha-value>)' },
        like: 'rgb(var(--like) / <alpha-value>)',

        /* components/ui (Radix 기반) 가 쓰는 이름. 위 토큰을 가리키는 별칭이다 */
        background: 'rgb(var(--canvas) / <alpha-value>)',
        foreground: 'rgb(var(--ink) / <alpha-value>)',
        border: 'rgb(var(--line) / <alpha-value>)',
        input: 'rgb(var(--fill) / <alpha-value>)',
        ring: 'rgb(var(--primary) / <alpha-value>)',
        popover: { DEFAULT: 'rgb(var(--card) / <alpha-value>)', foreground: 'rgb(var(--ink) / <alpha-value>)' },
        secondary: { DEFAULT: 'rgb(var(--primary-soft) / <alpha-value>)', foreground: 'rgb(var(--primary) / <alpha-value>)' },
        destructive: { DEFAULT: 'rgb(var(--danger) / <alpha-value>)', foreground: 'rgb(var(--primary-foreground) / <alpha-value>)' },
        muted: { DEFAULT: 'rgb(var(--fill) / <alpha-value>)', foreground: 'rgb(var(--ink-sub) / <alpha-value>)' },
        accent: { DEFAULT: 'rgb(var(--fill) / <alpha-value>)', foreground: 'rgb(var(--ink) / <alpha-value>)' },
      },
      keyframes: {
        'like-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.25)' },
          '100%': { transform: 'scale(1)' },
        },
        'dropdown-in': {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(-4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'dropdown-out': {
          '0%': { opacity: '1', transform: 'scale(1) translateY(0)' },
          '100%': { opacity: '0', transform: 'scale(0.95) translateY(-4px)' },
        },
        'accordion-down': {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'accordion-up': {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'like-pop': 'like-pop 0.3s ease-out',
        'dropdown-in': 'dropdown-in 0.15s ease-out',
        'dropdown-out': 'dropdown-out 0.12s ease-in forwards',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.15s ease-in forwards',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        pretendard: [
          'Pretendard Variable',
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
