/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		'./App.tsx',
		'./components/**/*.{js,jsx,ts,tsx}',
		'./app/**/*.{js,jsx,ts,tsx}',
	],
	presets: [require('nativewind/preset')],

	theme: {
		extend: {
			colors: {
				// Custom GeoSnap Color Palette
				'geo-primary': '#000080', // A narvy blue for main actions (Capture/Save)
				'geo-secondary': '#FFC107', // A warm yellow for accents or warnings
			},
			fontFamily: {
				sans: ['Inter', 'ui-sans-serif'],
				mono: ['SpaceMono', 'ui-monospace'],
			},
		},
	},
	plugins: [],
};
