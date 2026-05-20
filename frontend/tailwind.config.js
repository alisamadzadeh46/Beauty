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
        // Warm ink (slightly tinted neutral, feels editorial).
        // Text shades (400-900) are tuned to clear WCAG AA on white:
        //   400 (#6b7280): 4.83:1 ✓
        //   500 (#525965): 7.10:1 ✓
        ink: {
          50:  "#fafafa",
          100: "#f3f3f5",
          200: "#e5e5ea",
          300: "#cccfd6",
          400: "#6b7280",
          500: "#525965",
          600: "#3f444f",
          700: "#2f333c",
          800: "#1f2129",
          900: "#0f1015",
        },
        accent: {
          50:  "#fef7ed",
          100: "#fdedd3",
          400: "#fbbf24",
          500: "#f59e0b",
          // Darker shades for text — needed because amber-500 on white/accent-50
          // is only ~2.7:1 contrast (fails WCAG AA).
          700: "#b45309",  // 5.30:1 on white — passes AA
          800: "#92400e",  // 7.34:1 on white — passes AAA
        },
        emerald: {
          50:  "#ecfdf5",
          500: "#10b981",
          600: "#059669",
        },
      },
      fontFamily: {
        sans:    ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono:    ["var(--font-mono)", "ui-monospace", "monospace"],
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
