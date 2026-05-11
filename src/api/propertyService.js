import apiClient from './client';

export const propertyService = {
	getAll(filters) {
		return apiClient.get('/properties', {params: filters});
	},
	create(formData) {
		return apiClient.post('/properties', formData);
	},
	update(id, updatePropertyDto) {
		return apiClient.put(`/properties/${id}`, updatePropertyDto);
	},
	getById(id) {
		return apiClient.get(`/properties/${id}`);
	},
	getOwned() {
		return apiClient.get('/properties/owned');
	},
	delete(id) {
		return apiClient.delete(`/properties/${id}`);
	},
};
