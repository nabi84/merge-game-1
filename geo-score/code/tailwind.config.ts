import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        mist: "#E2E8F0",
        sand: "#F8F5EE",
        coral: "#EB6A4B",
        teal: "#0F766E",
        gold: "#B8891F",
      },
      boxShadow: {
        panel: "0 22px 50px rgba(15, 23, 42, 0.08)",
      },
      borderRadius: {
        xl2: "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
