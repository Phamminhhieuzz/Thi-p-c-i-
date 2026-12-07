/* Cấu hình Tailwind Play CDN: màu & font ánh xạ tới biến CSS (đổi màu ở file config của từng thiệp → theme) */
if (window.tailwind) {
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          paper: 'rgb(var(--c-bg) / <alpha-value>)',
          card: 'rgb(var(--c-surface) / <alpha-value>)',
          ink: 'rgb(var(--c-text) / <alpha-value>)',
          muted: 'rgb(var(--c-muted) / <alpha-value>)',
          accent: 'rgb(var(--c-accent) / <alpha-value>)',
          soft: 'rgb(var(--c-accent-soft) / <alpha-value>)',
          deep: 'rgb(var(--c-deep) / <alpha-value>)',
          gold: 'rgb(var(--c-gold) / <alpha-value>)',
          seal: 'rgb(var(--c-seal) / <alpha-value>)',
        },
        fontFamily: {
          display: ['"Noto Serif Display"', 'Georgia', '"Times New Roman"', 'serif'],
          sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        },
      },
    },
  };
}
