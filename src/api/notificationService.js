import apiClient from './client';

export const notificationService = {
	getAll(onlyUnread = false) {
		return apiClient.get('/notifications', {params: {onlyUnread}});
	},
	markAsRead(id) {
		return apiClient.patch(`/notifications/${id}/read`);
	},
	markAllAsRead() {
		return apiClient.post('/notifications/mark-all-read');
	},
};
