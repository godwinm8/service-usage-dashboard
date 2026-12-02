/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { ink: "#17243a", muted: "#66758b", canvas: "#f3f6fb", line: "#e6ebf2", brand: "#3769e8", teal: "#12a594" },
    boxShadow: { panel: "0 8px 28px rgba(23, 36, 58, 0.045)" },
  } },
  plugins: [],
};
