import {defineStore} from 'pinia';
import {computed, ref} from 'vue';

export const useAuthStore = defineStore('auth', () => {
	// Estado
	const token = ref(localStorage.getItem('token') || null);
	const user = ref(JSON.parse(localStorage.getItem('user')) || null);
	const expiration = ref(localStorage.getItem('expiration') || null);

	// Getters
	const isAuthenticated = computed(() => !!token.value);

	const isHost = computed(() => user.value?.roles?.includes('Host'));
	const isGuest = computed(() => user.value?.roles?.includes('Guest'));

	const hasRole = (role) => user.value?.roles?.includes(role);

	function setSession(authData) {
		token.value = authData.token;
		user.value = authData.user;
		localStorage.setItem('token', authData.token);
		localStorage.setItem('user', JSON.stringify(authData.user));
	}

	function logout() {
		token.value = null;
		user.value = null;
		localStorage.clear();
	}

	return {
		token,
		user,
		isAuthenticated,
		isHost,
		isGuest,
		hasRole,
		setSession,
		logout,
	};
});
