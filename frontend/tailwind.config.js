/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Bold, confident coral-pink — the signature
        brand: {
          50:  "#fff1f3",
          100: "#ffe1e6",
          200: "#ffc8d2",
          300: "#ff9eb1",
          400: "#fc6884",
          500: "#f23a5f",
          600: "#df1f48",
          700: "#bb1239",
          800: "#9a1232",
          900: "#82132f",
        },
        // Warm ink (slightly tinted neutral, feels editorial)
        ink: {
          50:  "#fafafa",
          100: "#f3f3f5",
          200: "#e5e5ea",
          300: "#cccfd6",
          400: "#9ea2ad",
          500: "#71757f",
          600: "#52555e",
          700: "#3d4047",
          800: "#26282c",
          900: "#15161a",
        },
        accent: {
          50:  "#fef7ed",
          100: "#fdedd3",
          400: "#fbbf24",
          500: "#f59e0b",
        },
        emerald: {
          50:  "#ecfdf5",
          500: "#10b981",
          600: "#059669",
        },
      },
      fontFamily: {
        sans: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
      },
      boxShadow: {
        soft:   "0 1px 2px rgba(15,15,20,0.04), 0 2px 8px rgba(15,15,20,0.04)",
        card:   "0 1px 3px rgba(15,15,20,0.05), 0 2px 12px rgba(15,15,20,0.04)",
        pop:    "0 6px 24px -8px rgba(15,15,20,0.18)",
        ring:   "0 0 0 6px rgba(242,58,95,0.12)",
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-out",
        "slide-up":   "slideUp 0.35s ease-out",
        "shimmer":    "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn:  { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { transform: "translateY(8px)", opacity: "0" },
                   "100%": { transform: "translateY(0)", opacity: "1" } },
        shimmer: { "0%":   { backgroundPosition: "-200% 0" },
                   "100%": { backgroundPosition: "200% 0" } },
      },
      backgroundImage: {
        "story-ring": "conic-gradient(from 0deg, #f23a5f, #fbbf24, #f23a5f)",
      },
    },
  },
  plugins: [],
};
