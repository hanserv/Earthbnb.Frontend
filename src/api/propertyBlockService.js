import apiClient from './client';

export const propertyBlockService = {
	getByPropertyId(propertyId) {
		return apiClient.get(`/property/${propertyId}/propertyblocks`);
	},
	create(propertyId, data) {
		return apiClient.post(`/properties/${propertyId}/blocks`, data);
	},
	delete(id) {
		return apiClient.delete(`/propertyblocks/${id}`);
	},
};
