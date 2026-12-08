'use client';

import { useText } from '../i18n/LanguageProvider';
import { layoutText } from '../i18n/layout';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
	const { error: t, notFound } = useText(layoutText);
	return (
		<main className="not-found">
			<h1>{t.heading}</h1>
			<p>{t.body}</p>
			<div className="not-found__links">
				<button type="button" className="btn-primary" onClick={reset}>
					{t.retry}
				</button>
				{/* A full load, in case the app's own state is what broke. */}
				{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
				<a href="/" className="btn-quiet">
					{notFound.home}
				</a>
			</div>
		</main>
	);
}
