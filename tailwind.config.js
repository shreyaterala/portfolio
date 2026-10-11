/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                paper: "rgb(var(--color-paper) / <alpha-value>)",
                ink: "rgb(var(--color-ink) / <alpha-value>)",
                accent: "rgb(var(--color-accent) / <alpha-value>)",
                sun: "rgb(var(--color-sun) / <alpha-value>)",
                dusk: "rgb(var(--color-dusk) / <alpha-value>)",
                twilight: "rgb(var(--color-twilight) / <alpha-value>)",
                clay: "rgb(var(--color-clay) / <alpha-value>)",
                surface: "rgb(var(--color-surface) / <alpha-value>)",
                muted: "rgb(var(--color-muted) / <alpha-value>)",
                hairline: "rgb(var(--color-hairline) / <alpha-value>)",
            },
            fontFamily: {
                sans: ["var(--font-sans)", "system-ui", "sans-serif"],
                serif: ["var(--font-serif)", "Georgia", "serif"],
                hand: ["var(--font-hand)", "cursive"],
                mono: ["var(--font-mono)", "ui-monospace", "monospace"],
            },
            animation: {
                marquee: "marquee 40s linear infinite",
                "rise-in": "rise-in 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both",
            },
            keyframes: {
                marquee: {
                    from: { transform: "translateX(0)" },
                    to: { transform: "translateX(-50%)" },
                },
                "rise-in": {
                    from: { opacity: 0, translate: "0 16px" },
                    to: { opacity: 1, translate: "0 0" },
                },
            },
        },
    },
    plugins: [],
};
