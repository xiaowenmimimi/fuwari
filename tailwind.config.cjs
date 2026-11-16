/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme");

// 带主题色调的灰阶：明度沿用 Tailwind 默认 gray，加入少量 --hue 色度，
// 让 gray-* / neutral-* 与页面整体色调一致
const tintedGray = Object.fromEntries(
	[
		[50, 0.985, 0.006],
		[100, 0.967, 0.01],
		[200, 0.928, 0.012],
		[300, 0.872, 0.014],
		[400, 0.705, 0.016],
		[500, 0.551, 0.018],
		[600, 0.446, 0.02],
		[700, 0.373, 0.02],
		[800, 0.278, 0.018],
		[900, 0.21, 0.016],
		[950, 0.13, 0.012],
	].map(([step, l, c]) => [
		step,
		`oklch(${l} ${c} var(--hue-neutral, var(--hue, 0)) / <alpha-value>)`,
	]),
);
module.exports = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
	darkMode: "class", // allows toggling dark mode manually
	theme: {
		extend: {
			// 让 text-black/75、bg-black/5、text-white/50 等带上一点色调（亮色跟随主色，暗色为星夜靛紫），
			// 与带色背景更融合
			colors: {
				black: "oklch(0.2 0.02 var(--hue-neutral, var(--hue, 0)) / <alpha-value>)",
				white: "oklch(0.995 0.004 var(--hue-neutral, var(--hue, 0)) / <alpha-value>)",
				gray: tintedGray,
				neutral: tintedGray,
			},
			fontFamily: {
				sans: ["Roboto", "sans-serif", ...defaultTheme.fontFamily.sans],
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
