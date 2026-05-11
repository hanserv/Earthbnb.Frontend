import apiClient from './client';

export const reviewService = {
	// Obtener todas las reseñas de una propiedad especifica
	getByPropertyId(propertyId) {
		return apiClient.get(`/properties/${propertyId}/reviews`);
	},

	// Crear una nueva reseña
	create(propertyId, reviewData) {
		return apiClient.post(`/properties/${propertyId}/reviews`, reviewData);
	},
};
