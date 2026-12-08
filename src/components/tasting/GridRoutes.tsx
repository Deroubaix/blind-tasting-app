'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { gridOf } from '../../data/grids';
import { WhenSheetRestored, useTastingContext } from './TastingContext';
import SightTastingClient from '../sight/SightTastingClient';
import NoseTastingClient from '../nose/NoseTastingClient';
import PalateTastingClient from '../palate/PalateTastingClient';
import InitialConclusionTastingClient from './InitialConclusionTastingClient';
import FinalConclusionTastingClient from './FinalConclusionTastingClient';
import WsetAppearanceClient from '../wset/WsetAppearanceClient';
import WsetNoseClient from '../wset/WsetNoseClient';
import WsetPalateClient from '../wset/WsetPalateClient';
import WsetConclusionsClient from '../wset/WsetConclusionsClient';

// Each phase route serves whichever grid the tasting in progress follows. The grid lives in the
// client-side tasting context, so the choice is made here, not in the server page shells.

type Props = { wineType: 'red' | 'white' };

const useWset = () => gridOf(useTastingContext().tastingData.grid) === 'wset';

function Sight({ wineType }: Props) {
	return useWset() ? <WsetAppearanceClient wineType={wineType} /> : <SightTastingClient wineType={wineType} />;
}

function Nose({ wineType }: Props) {
	return useWset() ? <WsetNoseClient wineType={wineType} /> : <NoseTastingClient wineType={wineType} />;
}

function Palate({ wineType }: Props) {
	return useWset() ? <WsetPalateClient wineType={wineType} /> : <PalateTastingClient wineType={wineType} />;
}

/** The SAT has no initial conclusion: a WSET tasting that lands here goes on to Conclusions. */
function InitialConclusion({ wineType }: Props) {
	const wset = useWset();
	const router = useRouter();
	useEffect(() => {
		if (wset) {
			router.replace(`/tastings/final-conclusion?wineType=${wineType}`);
		}
	}, [wset, router, wineType]);
	return wset ? null : <InitialConclusionTastingClient wineType={wineType} />;
}

function FinalConclusion({ wineType }: Props) {
	return useWset() ? (
		<WsetConclusionsClient wineType={wineType} />
	) : (
		<FinalConclusionTastingClient wineType={wineType} />
	);
}

// Each waits for the stored sheet, so a reload opens on the right grid with its answers in place.
const gated = (Route: (props: Props) => React.ReactNode) =>
	function GatedRoute(props: Props) {
		return (
			<WhenSheetRestored>
				<Route {...props} />
			</WhenSheetRestored>
		);
	};

export const SightRoute = gated(Sight);
export const NoseRoute = gated(Nose);
export const PalateRoute = gated(Palate);
export const InitialConclusionRoute = gated(InitialConclusion);
export const FinalConclusionRoute = gated(FinalConclusion);
