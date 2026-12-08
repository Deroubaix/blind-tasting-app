import { errorResponse, jsonResponse, logServerError, readJson } from '../../../../utils/ApiUtils';
import { getLang } from '../../../../i18n/server';
import ServerServices from '../../../../services/server/ServerServices';
import AuthService from '../../../../services/server/AuthService';
import { clientIp } from '../../../../utils/RateLimitUtils';
import { forgotPasswordSchema } from '../../../../schemas/auth';

/** Always OK, whether or not the address has an account. */
export async function POST(request: Request) {
	try {
		const { email } = forgotPasswordSchema.parse(await readJson(request));
		await ServerServices.getClass(AuthService).requestPasswordReset(email, clientIp(request), await getLang());
		return jsonResponse({ ok: true });
	} catch (error) {
		logServerError('POST /api/auth/forgot-password', error);
		return errorResponse(error, await getLang());
	}
}
