import apiClient from './client';

export const accountService = {
	login(credentials) {
		// credentials = { email, password }
		return apiClient.post('/accounts/login', credentials);
	},
	register(formData) {
		// formData debe ser una instancia de FormData
		return apiClient.post('/accounts/register', formData);
	},
	resendVerificationEmail(email) {
		return apiClient.post('/accounts/resend-verification-email', null, {
			params: {email}, // Esto lo envia como ?email=...
		});
	},
	confirmAccount(userId, token) {
		return apiClient.post('/accounts/confirm-account', null, {
			params: {userId, token},
		});
	},
	getCurrentUser() {
		return apiClient.get('/accounts/current-user');
	},
	becomeHost() {
		return apiClient.post('/accounts/become-host');
	},
};
