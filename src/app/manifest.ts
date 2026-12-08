import type { MetadataRoute } from 'next';
import { BRAND } from '../data/brand';
import { layoutText } from '../i18n/layout';

// What a phone uses when the app is added to the home screen. One file for both languages.
export default function manifest(): MetadataRoute.Manifest {
	return {
		name: BRAND.name,
		short_name: BRAND.shortName,
		description: layoutText.en.meta.description,
		start_url: '/',
		display: 'standalone',
		background_color: '#fbfaf6',
		theme_color: '#fbfaf6',
		icons: [
			{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
			{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
			// The mark sits well inside the safe zone, so Android can crop the same file to its own shape.
			{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
		],
	};
}
