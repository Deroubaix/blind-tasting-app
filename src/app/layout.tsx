import '../styles/main.scss';
import React, { type ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Libre_Caslon_Text, Source_Sans_3 } from 'next/font/google';
import { BRAND } from '../data/brand';
import { AuthProvider } from '../components/auth/AuthProvider';
import ToastProvider from '../components/toast/ToastProvider';
import ModalProvider from '../components/modal/ModalProvider';
import { TastingProvider } from '../components/tasting/TastingContext';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { layoutText } from '../i18n/layout';
import { LOCALES } from '../i18n';
import { getLang } from '../i18n/server';
import { getTheme } from '../theme/server';
import { ThemeProvider } from '../theme/ThemeProvider';
import { currentUser } from '../services/server/currentUser';
import { logServerError } from '../utils/ApiUtils';

export const dynamic = 'force-dynamic';

const sourceSans = Source_Sans_3({
	subsets: ['latin'],
	variable: '--font-source-sans',
	weight: ['400', '600'],
	style: ['normal', 'italic'],
	display: 'swap',
});

const caslon = Libre_Caslon_Text({
	subsets: ['latin'],
	variable: '--font-caslon',
	weight: ['400', '700'],
	style: ['normal', 'italic'],
	display: 'swap',
});

const plexMono = IBM_Plex_Mono({
	subsets: ['latin'],
	variable: '--font-plex-mono',
	weight: ['400', '500'],
	display: 'swap',
});

// One name everywhere. Pages set only their own part of the title; the template adds the rest.
export async function generateMetadata(): Promise<Metadata> {
	const lang = await getLang();
	return {
		title: { default: BRAND.name, template: `%s — ${BRAND.name}` },
		description: layoutText[lang].meta.description,
		// Added to an iPhone's home screen, it opens full screen under this name.
		appleWebApp: { capable: true, title: BRAND.shortName, statusBarStyle: 'default' },
	};
}

// `cover` is what makes the safe-area insets non-zero on iPhones, for the fixed footers.
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export type RootLayoutProps = {
	children: ReactNode;
};

export default async function RootLayout({ children }: RootLayoutProps) {
	const lang = await getLang();
	const theme = await getTheme();
	// Known before the page is sent, so signed-in pages needn't ask again. Undefined if the lookup
	// failed: the browser then asks for itself, and public pages still render. Passed as JSON
	// (dates as strings), the shape /api/user/me gives the browser.
	const user = await currentUser().catch((error) => {
		logServerError('layout (current user)', error);
		return undefined;
	});
	return (
		<html
			lang={LOCALES[lang]}
			data-theme={theme}
			className={`${sourceSans.variable} ${caslon.variable} ${plexMono.variable}`}
		>
			<head>
				<meta charSet="utf-8" />
			</head>
			<body>
				<LanguageProvider lang={lang}>
					<ThemeProvider theme={theme}>
						<AuthProvider initialUser={user && JSON.parse(JSON.stringify(user))}>
							<ToastProvider>
								<ModalProvider>
									<TastingProvider>{children}</TastingProvider>
								</ModalProvider>
							</ToastProvider>
						</AuthProvider>
					</ThemeProvider>
				</LanguageProvider>
			</body>
		</html>
	);
}
