import {useAuthStore} from '@/stores/auth';
import ConfirmAccountView from '@/views/ConfirmAccountView.vue';
import CreatePropertyView from '@/views/CreatePropertyView.vue';
import HomeView from '@/views/HomeView.vue';
import LoginView from '@/views/LoginView.vue';
import ManagePropertyDetailView from '@/views/ManagePropertyDetailView.vue';
import MyBookingsView from '@/views/MyBookingsView.vue';
import MyPropertiesView from '@/views/MyPropertiesView.vue';
import NotificationsView from '@/views/NotificationsView.vue';
import ProfileView from '@/views/ProfileView.vue';
import PropertyDetailView from '@/views/PropertyDetailView.vue';
import RegisterView from '@/views/RegisterView.vue';
import UpdatePropertyView from '@/views/UpdatePropertyView.vue';
import {createRouter, createWebHistory} from 'vue-router';

const router = createRouter({
	history: createWebHistory(),
	routes: [
		{
			path: '/login',
			name: 'login',
			component: LoginView,
		},
		{
			path: '/register',
			name: 'register',
			component: RegisterView,
		},
		{
			path: '/',
			name: 'home',
			component: HomeView,
			meta: {requiresAuth: true},
		},
		{
			path: '/accounts/confirm-email',
			name: 'confirm-email',
			component: ConfirmAccountView,
		},
		{
			path: '/profile',
			name: 'profile',
			component: ProfileView,
			meta: {requiresAuth: true},
		},
		{
			path: '/properties/:id',
			name: 'property-detail',
			component: PropertyDetailView,
			meta: {requiresAuth: true},
		},
		{
			path: '/properties/create',
			name: 'create-property',
			component: CreatePropertyView,
			meta: {requiresAuth: true, role: 'Host'},
		},
		{
			path: '/properties/update/:id',
			name: 'update-property',
			component: UpdatePropertyView,
			meta: {requiresAuth: true, role: 'Host'},
		},
		{
			path: '/my-bookings',
			name: 'my-bookings',
			component: MyBookingsView,
			meta: {requiresAuth: true, role: 'Guest'},
		},
		{
			path: '/notifications',
			name: 'notifications',
			component: NotificationsView,
			meta: {requiresAuth: true},
		},
		{
			path: '/manage-properties',
			name: 'manage-properties',
			component: MyPropertiesView,
			meta: {requiresAuth: true, role: 'Host'},
		},
		{
			path: '/manage-properties/:id',
			name: 'property-manage-detail',
			component: ManagePropertyDetailView,
			meta: {requiresAuth: true, role: 'Host'},
		},
	],
});

router.beforeEach((to, from, next) => {
	const auth = useAuthStore(); // Accedemos al estado de autenticación

	// Si esta logeado e intenta ir al login, register o confirmar cuenta lo redirecciona al home
	if (
		auth.isAuthenticated &&
		(to.name === 'login' ||
			to.name === 'register' ||
			to.name === 'confirm-email')
	) {
		return next({name: 'home'});
	}

	// Si la ruta requiere estar logueado y no hay token
	if (to.meta.requiresAuth && !auth.isAuthenticated) {
		return next({name: 'login'});
	}

	// Si la ruta requiere un rol expecifico
	// Verificamos si el rol solicitado esta dentro del array de roles del usuario
	if (to.meta.role && !auth.user?.roles?.includes(to.meta.role)) {
		// Si no tiene el rol, lo mandamos al home
		return next({name: 'home'});
	}
	// Si todo esta bien, permitimos el paso
	next();
});

export default router;
