export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          500: "#10b981",
          600: "#059669",
          700: "#047857"
        },
        surface: "#0f172a"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(16, 185, 129, 0.16)"
      }
    }
  },
  plugins: []
};
