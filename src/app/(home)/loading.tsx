import Header from '../../components/layout/Header';
import { commonText } from '../../i18n/common';
import { getLang } from '../../i18n/server';

// Shown at once on a tap, while the dashboard's queries run.
export default async function HomeLoading() {
	const common = commonText[await getLang()];
	return (
		<>
			<Header />
			<main className="home">
				<div className="empty-state">{common.loading}</div>
			</main>
		</>
	);
}
