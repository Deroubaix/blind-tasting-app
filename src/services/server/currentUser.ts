import { cache } from 'react';
import ServerServices from './ServerServices';
import SessionService from './SessionService';
import UserService from './UserService';

/** The signed-in user for this request, or null. Cached, so the layout and the page share one lookup. */
export const currentUser = cache(async () => {
	const userId = await ServerServices.getClass(SessionService).currentUserId();
	return userId ? ServerServices.getClass(UserService).me(userId) : null;
});
