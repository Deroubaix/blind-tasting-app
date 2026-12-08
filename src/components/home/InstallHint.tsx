'use client';

import { useState, useSyncExternalStore } from 'react';
import { useText } from '../../i18n/LanguageProvider';
import { homeText } from '../../i18n/home';

const DISMISSED_KEY = 'ledger:install-hint-dismissed';

/** An iPhone or iPad browser, not yet opened from the home screen, where the hint wasn't dismissed. */
function canInstall() {
	try {
		// iPadOS reports itself as a Mac; the touch points give it away.
		const ios =
			/iPhone|iPad|iPod/.test(navigator.userAgent) ||
			(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
		const installed =
			(navigator as { standalone?: boolean }).standalone === true ||
			window.matchMedia('(display-mode: standalone)').matches;
		return ios && !installed && !window.localStorage.getItem(DISMISSED_KEY);
	} catch {
		return false;
	}
}

const noSubscription = () => () => {};

/** iOS has no install prompt, so this says where "Add to Home Screen" is. Android offers its own. */
export default function InstallHint() {
	const d = useText(homeText).dashboard;
	const show = useSyncExternalStore(noSubscription, canInstall, () => false);
	const [dismissed, setDismissed] = useState(false);
	if (!show || dismissed) {
		return null;
	}
	const dismiss = () => {
		setDismissed(true);
		try {
			window.localStorage.setItem(DISMISSED_KEY, '1');
		} catch {
			// Not remembered: it shows again next visit.
		}
	};
	return (
		<p className="install-hint">
			{d.installHint}
			<button type="button" className="btn-quiet btn-quiet--sm" onClick={dismiss}>
				{d.installDismiss}
			</button>
		</p>
	);
}
