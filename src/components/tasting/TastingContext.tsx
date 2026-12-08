'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { type TastingData } from '../../types/TastingData';

type TastingContextValue = {
	tastingData: Partial<TastingData>;
	/** Merges `updates` in. Pass a function when the update depends on the current data. */
	updateTastingData: (
		updates: Partial<TastingData> | ((current: Partial<TastingData>) => Partial<TastingData>),
	) => void;
	resetTastingData: () => void;
	/**
	 * The label photo, resized and ready to upload. Held here rather than on the save page so it
	 * survives the log-in detour that page makes for a signed-out taster, and kept out of
	 * `tastingData` because that object is sent to the API as JSON, which a Blob does not survive.
	 */
	labelPhoto: LabelPhoto | null;
	setLabelPhoto: (photo: LabelPhoto | null) => void;
	/** False until this browser's stored sheet has been looked for, on the first render after a load. */
	restored: boolean;
};

/**
 * The sheet in progress, kept in this browser so a reload, a dropped connection or a phone
 * closing the tab behind the camera doesn't lose it. The photo is not kept: too big, and a Blob.
 */
const SHEET_KEY = 'ledger:sheet';
// A day: long enough for any tasting, short enough that last week's doesn't come back.
const SHEET_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function readSheet(): Partial<TastingData> | null {
	try {
		const stored = JSON.parse(window.localStorage.getItem(SHEET_KEY) ?? 'null') as {
			savedAt?: number;
			data?: Partial<TastingData>;
		} | null;
		const fresh = typeof stored?.savedAt === 'number' && Date.now() - stored.savedAt < SHEET_MAX_AGE_MS;
		return fresh && stored?.data?.wineType ? stored.data : null;
	} catch {
		return null;
	}
}

function writeSheet(data: Partial<TastingData>) {
	try {
		if (Object.keys(data).length) {
			window.localStorage.setItem(SHEET_KEY, JSON.stringify({ savedAt: Date.now(), data }));
		} else {
			window.localStorage.removeItem(SHEET_KEY);
		}
	} catch {
		// Storage blocked or full: the sheet then lives in memory only, as it used to.
	}
}

/** The upload-ready JPEG and a data URL of it to preview, made once when the photo is picked. */
export type LabelPhoto = { blob: Blob; preview: string };

const TastingContext = createContext<TastingContextValue | undefined>(undefined);

export const TastingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [tastingData, setTastingData] = useState<Partial<TastingData>>({});
	const [labelPhoto, setLabelPhoto] = useState<LabelPhoto | null>(null);
	const [restored, setRestored] = useState(false);

	// After the first render, not during it: the server has no storage, and the two must match.
	useEffect(() => {
		const saved = readSheet();
		if (saved) {
			// Storage can only be read once the page is in the browser, which is exactly here.
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setTastingData(saved);
		}
		setRestored(true);
	}, []);

	useEffect(() => {
		if (restored) {
			writeSheet(tastingData);
		}
	}, [restored, tastingData]);

	// Stable, so pages can list it as an effect dependency.
	const updateTastingData = useCallback<TastingContextValue['updateTastingData']>((updates) => {
		setTastingData((prev) => ({ ...prev, ...(typeof updates === 'function' ? updates(prev) : updates) }));
	}, []);

	const resetTastingData = () => {
		setTastingData({});
		setLabelPhoto(null);
	};

	return (
		<TastingContext.Provider
			value={{ tastingData, updateTastingData, resetTastingData, labelPhoto, setLabelPhoto, restored }}
		>
			{children}
		</TastingContext.Provider>
	);
};

/** Holds a phase page back until the stored sheet is in, so it never starts from an empty one. */
export function WhenSheetRestored({ children }: { children: React.ReactNode }) {
	return useTastingContext().restored ? <>{children}</> : null;
}

export const useTastingContext = () => {
	const context = useContext(TastingContext);
	if (!context) {
		throw new Error('useTastingContext must be used within a TastingProvider');
	}
	return context;
};
