import Header from '../../components/layout/Header';
import { commonText } from '../../i18n/common';
import { getLang } from '../../i18n/server';

export default async function ProgressLoading() {
	const common = commonText[await getLang()];
	return (
		<div className="site-page">
			<Header />
			<main className="site-main page-container">
				<div className="empty-state">{common.loading}</div>
			</main>
		</div>
	);
}
