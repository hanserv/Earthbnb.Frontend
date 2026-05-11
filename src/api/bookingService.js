import apiClient from './client';

export const bookingService = {
	getBookingSummary(bookingData) {
		return apiClient.post('/bookings/summary', bookingData);
	},
	create(bookingData) {
		return apiClient.post('/bookings', bookingData);
	},
	getUserBookings() {
		return apiClient.get('/bookings/my-bookings');
	},
	getPropertyBookings(propertyId) {
		return apiClient.get(`/property/${propertyId}/bookings`);
	},
	cancel(id) {
		return apiClient.patch(`/bookings/${id}/cancel`);
	},
	complete(id) {
		return apiClient.patch(`/bookings/${id}/complete`);
	},
};
