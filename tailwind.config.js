/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        tesla: {
          'electric-blue': "hsl(var(--tesla-electric-blue))",
          'cyber-blue': "hsl(var(--tesla-cyber-blue))",
          'neon-green': "hsl(var(--tesla-neon-green))",
          'energy-orange': "hsl(var(--tesla-energy-orange))",
          'deep-space': "hsl(var(--tesla-deep-space))",
          'carbon-fiber': "hsl(var(--tesla-carbon-fiber))",
          'metallic-silver': "hsl(var(--tesla-metallic-silver))",
          'platinum': "hsl(var(--tesla-platinum))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        "tesla-glow": {
          "0%": { 
            boxShadow: "0 0 20px hsl(var(--tesla-electric-blue) / 0.15)" 
          },
          "100%": { 
            boxShadow: "0 0 35px hsl(var(--tesla-electric-blue) / 0.3)" 
          },
        },
        "tesla-pulse": {
          "0%, 100%": { 
            opacity: "1",
            transform: "scale(1)" 
          },
          "50%": { 
            opacity: "0.8",
            transform: "scale(1.02)" 
          },
        },
        "counter-up": {
          "0%": { 
            opacity: "0",
            transform: "translateY(10px)" 
          },
          "100%": { 
            opacity: "1",
            transform: "translateY(0)" 
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "tesla-glow": "tesla-glow 2s ease-in-out infinite alternate",
        "tesla-pulse": "tesla-pulse 1.5s ease-in-out infinite",
        "counter-up": "counter-up 0.8s cubic-bezier(0.23, 1, 0.32, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}