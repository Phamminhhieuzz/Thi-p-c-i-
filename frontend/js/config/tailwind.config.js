/* Cấu hình Tailwind Play CDN: màu & font ánh xạ tới biến CSS (đổi màu ở config.js → theme) */
if (window.tailwind) {
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          cream: 'rgb(var(--c-bg) / <alpha-value>)',
          card: 'rgb(var(--c-surface) / <alpha-value>)',
          ink: 'rgb(var(--c-text) / <alpha-value>)',
          muted: 'rgb(var(--c-muted) / <alpha-value>)',
          gold: 'rgb(var(--c-accent) / <alpha-value>)',
          soft: 'rgb(var(--c-accent-soft) / <alpha-value>)',
        },
        fontFamily: {
          serif: ['"Playfair Display"', 'Georgia', 'serif'],
          script: ['"Dancing Script"', 'cursive'],
          sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        },
      },
    },
  };
}
