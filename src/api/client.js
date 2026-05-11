import axios from 'axios';

const apiClient = axios.create({
	baseURL: 'https://localhost:7063/api',
	headers: {},
});

// Interceptor para añadir el token si existe
apiClient.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

export default apiClient;
