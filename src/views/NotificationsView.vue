<script setup>
import {ref, onMounted} from 'vue';
import {useRouter} from 'vue-router';
import {notificationService} from '@/api/notificationService';
import {useToast} from 'vue-toastification';
import NotificationItem from '@/components/NotificationItem.vue';

const notifications = ref([]);
const loading = ref(true);
const toast = useToast();
const router = useRouter();

const fetchNotifications = async () => {
	loading.value = true;
	try {
		const {data} = await notificationService.getAll();
		notifications.value = data;
	} catch (error) {
		handleApiError(error, 'No se pudieron cargar las notificaciones');
	} finally {
		loading.value = false;
	}
};

const handleMarkAsRead = async (id) => {
	try {
		await notificationService.markAsRead(id);
		const item = notifications.value.find((n) => n.id === id);
		if (item) item.isRead = true;
	} catch (error) {
		handleApiError(error);
	}
};

const handleMarkAllRead = async () => {
	try {
		await notificationService.markAllAsRead();
		notifications.value.forEach((n) => (n.isRead = true));
		toast.success('Todas marcadas como leídas');
	} catch (error) {
		handleApiError(error);
	}
};

const handleApiError = (error, defaultMsg = 'Error en la operación') => {
	if (error.response) {
		const {status, data} = error.response;

		if (data.Message) {
			toast.error(data.Message);
			if (status === 401) router.push({name: 'login'});
			return;
		}

		if (data.detail) {
			toast.error(data.detail);
			return;
		}
	}
	toast.error(defaultMsg);
};

onMounted(fetchNotifications);
</script>

<template>
	<div class="container py-5" style="max-width: 800px">
		<div
			class="d-flex justify-content-between align-items-center mb-5 border-bottom border-dark pb-3"
		>
			<h2
				class="fw-bold text-dark m-0 text-uppercase"
				style="letter-spacing: -1px"
			>
				Notificaciones
			</h2>

			<button
				@click="handleMarkAllRead"
				class="btn btn-outline-dark btn-sm fw-bold px-4 rounded-0"
				:disabled="!notifications.some((n) => !n.isRead)"
			>
				MARCAR TODO COMO LEIDO
			</button>
		</div>

		<div v-if="loading" class="text-center py-5">
			<div
				class="spinner-border text-dark spinner-border-sm"
				role="status"
			></div>
		</div>

		<div v-else-if="notifications.length > 0">
			<NotificationItem
				v-for="n in notifications"
				:key="n.id"
				:notification="n"
				@read="handleMarkAsRead"
			/>
		</div>

		<div v-else class="text-center py-5 border border-dark rounded-0 bg-light">
			<p class="text-dark fw-bold m-0">No tienes notificaciones pendientes.</p>
			<RouterLink to="/" class="text-dark small">Volver al inicio</RouterLink>
		</div>
	</div>
</template>
