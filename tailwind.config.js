/** @type {(name: string) => string} */
const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: color("paper"),
        card: color("card"),
        line: color("line"),
        ink: color("ink"),
        muted: color("muted"),
        sage: color("sage"),
        "mood-1": color("mood-1"),
        "mood-2": color("mood-2"),
        "mood-3": color("mood-3"),
        "mood-4": color("mood-4"),
        "mood-5": color("mood-5"),
      },
      fontFamily: {
        serif: ['"Source Serif 4 Variable"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
