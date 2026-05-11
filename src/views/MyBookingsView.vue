<script setup>
import {ref, onMounted} from 'vue';
import {bookingService} from '@/api/bookingService';
import {useToast} from 'vue-toastification';
import BookingItem from '@/components/BookingItem.vue';

const bookings = ref([]);
const loading = ref(true);
const toast = useToast();

const loadBookings = async () => {
	loading.value = true;
	try {
		const {data} = await bookingService.getUserBookings();
		bookings.value = data;
	} catch (error) {
		toast.error('Error al obtener reservas.');
	} finally {
		loading.value = false;
	}
};

const handleCancel = async (id) => {
	try {
		await bookingService.cancel(id);
		toast.success('Reserva cancelada.');
		loadBookings();
	} catch (e) {
		if (e.response) {
			const {status, data} = e.response;

			if (data.Message) {
				toast.error(data.Message);
				if (status === 401) router.push({name: 'login'});
				return;
			}

			if (data.detail) {
				toast.error(data.detail);
				return;
			}

			toast.error('No se pudo cancelar.');
		}
	}
};

const handleComplete = async (id) => {
	try {
		await bookingService.complete(id);
		toast.success('Reserva completada.');
		loadBookings();
	} catch (e) {
		if (e.response) {
			const {status, data} = e.response;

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

		toast.error('No se pudo completar.');
	}
};

onMounted(loadBookings);
</script>

<template>
	<div class="container py-5" style="max-width: 900px">
		<div class="d-flex justify-content-between align-items-center mb-5">
			<h2
				class="fw-bold text-dark m-0 text-uppercase"
				style="letter-spacing: -1px"
			>
				Mis reservas
			</h2>
			<RouterLink
				to="/"
				class="btn btn-outline-dark btn-sm rounded-pill px-3 fw-bold"
			>
				<i class="bi bi-plus-lg me-1"></i> Nueva Reserva
			</RouterLink>
		</div>

		<div v-if="loading" class="text-center py-5">
			<div class="spinner-border text-dark" role="status"></div>
		</div>

		<div
			v-else-if="bookings.length > 0"
			class="animate__animated animate__fadeIn"
		>
			<BookingItem
				v-for="b in bookings"
				:key="b.id"
				:booking="b"
				@cancel="handleCancel"
				@complete="handleComplete"
			/>
		</div>

		<div
			v-else
			class="text-center py-5 border border-2 border-dark border-dashed rounded-4 bg-light"
		>
			<i class="bi bi-calendar-x fs-1 text-muted mb-3 d-block"></i>
			<p class="text-dark fw-bold h5">Aun no tienes ninguna reserva.</p>
			<p class="text-muted mb-4">¡Encuentra tu proximo destino en Earthbnb!</p>
			<RouterLink
				to="/"
				class="btn btn-dark fw-bold px-5 py-2 rounded-pill shadow"
			>
				Explorar propiedades
			</RouterLink>
		</div>
	</div>
</template>
