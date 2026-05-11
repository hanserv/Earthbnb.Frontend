<script setup>
import {ref, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {propertyService} from '@/api/propertyService';
import {bookingService} from '@/api/bookingService';
import {reviewService} from '@/api/reviewService';
import {useToast} from 'vue-toastification';

const route = useRoute();
const toast = useToast();
const router = useRouter();

const property = ref(null);
const loading = ref(true);
const mainImage = ref('');
const reviews = ref([]);

const calculating = ref(false);
const summary = ref(null);
const bookingForm = ref({
	propertyId: route.params.id,
	startDate: '',
	endDate: '',
});
const bookingInProgress = ref(false);

const submittingReview = ref(false);
const newReview = ref({rating: 5, body: ''});

const handleCreateBooking = async () => {
	if (!bookingForm.value.startDate || !bookingForm.value.endDate) {
		toast.warning('Por favor, selecciona las fechas primero.');
		return;
	}

	bookingInProgress.value = true;

	try {
		const {data} = await bookingService.create(bookingForm.value);

		toast.success('Reserva creada con exito.');

		router.push({name: 'my-bookings'});
	} catch (error) {
		if (error.response) {
			const status = error.response.status;
			const data = error.response.data;

			if (status === 403) {
				toast.error(data.Message);
			} else if (status === 401) {
				toast.info('Debes iniciar sesion para realizar una reserva.');
				router.push('/login');
			} else if (data.detail) {
				toast.error(data.detail);
			} else {
				toast.error('Error al procesar la reserva.');
			}
		} else {
			toast.error('Error de conexion con el servidor.');
		}
	} finally {
		bookingInProgress.value = false;
	}
};

const fetchData = async () => {
	try {
		const [pRes, rRes] = await Promise.all([
			propertyService.getById(route.params.id),
			reviewService.getByPropertyId(route.params.id),
		]);
		property.value = pRes.data;
		reviews.value = rRes.data || [];
		if (pRes.data.imageUrls?.length > 0)
			mainImage.value = pRes.data.imageUrls[0];
	} catch (e) {
		toast.error('Error al cargar la informacion de la propiedad.');
	} finally {
		loading.value = false;
	}
};

const handleCalculatePrice = async () => {
	if (!bookingForm.value.startDate || !bookingForm.value.endDate) {
		toast.warning('Selecciona las fechas de entrada y salida.');
		return;
	}
	calculating.value = true;
	try {
		const {data} = await bookingService.getBookingSummary(bookingForm.value);
		summary.value = data;
	} catch (error) {
		summary.value = null;
		if (error.response && error.response.status === 403) {
			toast.error(error.response.data.Message);
		} else if (error.response?.data?.detail) {
			toast.error(error.response.data.detail);
		} else {
			toast.error('No se pudo calcular el precio.');
		}
	} finally {
		calculating.value = false;
	}
};

const handleSubmitReview = async () => {
	if (!newReview.value.body.trim()) {
		toast.warning('El comentario no puede estar vacio.');
		return;
	}

	submittingReview.value = true;
	try {
		await reviewService.create(route.params.id, newReview.value);
		toast.success('Has dejado una reseña.');
		newReview.value = {rating: 5, body: ''};
		const {data} = await reviewService.getByPropertyId(route.params.id);
		reviews.value = data;
	} catch (error) {
		if (error.response && error.response.status === 403) {
			toast.error(error.response.data.detail);
		} else if (error.response?.data?.detail) {
			toast.error(error.response.data.detail);
		} else {
			toast.error('Hubo un problema al publicar tu reseña.');
		}
	} finally {
		submittingReview.value = false;
	}
};

onMounted(fetchData);
</script>

<template>
	<main v-if="loading" class="text-center py-5">
		<div class="spinner-border text-dark" role="status"></div>
	</main>

	<main v-else-if="property" class="container mt-4 mb-5">
		<div class="mb-4">
			<h2 class="fw-bold mb-1">{{ property.title }}</h2>
			<p class="text-muted small">
				<i class="bi bi-geo-alt"></i> {{ property.city }},
				{{ property.country }}
			</p>
		</div>

		<div class="row g-5">
			<div class="col-md-8">
				<div class="mb-4">
					<div
						class="rounded-4 overflow-hidden shadow-sm mb-3"
						style="height: 450px"
					>
						<img
							:src="mainImage"
							class="w-100 h-100 object-fit-cover"
							alt="Property"
						/>
					</div>
					<div class="d-flex gap-2 overflow-auto pb-2">
						<img
							v-for="img in property.imageUrls"
							:key="img"
							:src="img"
							@click="mainImage = img"
							class="rounded-2 border cursor-pointer thumbnail"
							:class="mainImage === img ? 'border-dark' : 'opacity-75'"
						/>
					</div>
				</div>

				<div class="py-3 border-bottom mb-4">
					<h5 class="fw-bold fw-bold">Detalles</h5>
					<p class="text-muted small">
						{{ property.capacity }} huespedes •
						{{ property.bedrooms }} habitaciones •
						{{ property.bathrooms }} baños
					</p>
				</div>

				<div class="mb-5">
					<h5 class="fw-bold mb-3">Sobre este lugar</h5>

					<div
						class="d-flex align-items-center gap-3 mb-4 p-3 bg-light rounded-4 border"
					>
						<img
							:src="
								property.hostProfilePhotoUrl || 'https://via.placeholder.com/60'
							"
							class="rounded-circle border object-fit-cover shadow-sm"
							width="60"
							height="60"
							alt="Dueño"
						/>
						<div>
							<h6
								class="fw-bold mb-1 text-uppercase text-muted"
								style="font-size: 12px; letter-spacing: 1px"
							>
								Dueño
							</h6>
							<p class="fs-5 fw-semibold mb-0 text-dark">
								{{ property.hostName }}
							</p>
						</div>
					</div>
					<p class="lead-sm text-secondary">{{ property.description }}</p>
				</div>

				<hr />

				<section class="reviews-section py-4">
					<h4 class="fw-bold mb-4">Reseñas ({{ reviews.length }})</h4>

					<div class="border rounded-4 p-4 mb-5 bg-white shadow-sm">
						<h6 class="fw-bold mb-3">Deja un comentario</h6>
						<div class="row g-3">
							<div class="col-md-3">
								<label class="form-label small fw-bold">Puntuacion</label>
								<select
									v-model="newReview.rating"
									class="form-select shadow-none"
								>
									<option v-for="n in 5" :key="n" :value="n">
										{{ n }} de 5
									</option>
								</select>
							</div>
							<div class="col-md-9">
								<label class="form-label small fw-bold">Tu opinion</label>
								<textarea
									v-model="newReview.body"
									class="form-control shadow-none"
									rows="2"
									placeholder="Comparte tu experiencia..."
								></textarea>
							</div>
						</div>
						<div class="text-end mt-3">
							<button
								@click="handleSubmitReview"
								:disabled="submittingReview"
								class="btn btn-dark px-4 fw-bold"
							>
								<span
									v-if="submittingReview"
									class="spinner-border spinner-border-sm me-1"
								></span>
								Publicar
							</button>
						</div>
					</div>

					<div v-if="reviews.length > 0">
						<div v-for="r in reviews" :key="r.id" class="review-item mb-4">
							<div class="d-flex align-items-center gap-3 mb-2">
								<img
									:src="r.guestProfileImage || 'https://via.placeholder.com/40'"
									class="rounded-circle border object-fit-cover"
									width="40"
									height="40"
								/>
								<div>
									<span class="fw-bold d-block"
										>{{ r.guestName }}
										<span class="text-muted fw-normal small"
											>({{ r.rating }}/5)</span
										></span
									>
								</div>
							</div>
							<div class="ms-5">
								<p class="mb-1 text-dark">{{ r.body }}</p>
								<small class="text-muted d-block" style="font-size: 11px">
									{{ new Date(r.publicationDate).toLocaleDateString() }}
								</small>
							</div>
							<hr class="mt-4 text-muted opacity-25" />
						</div>
					</div>
					<p v-else class="text-muted small italic">
						Aun no hay opiniones sobre esta propiedad.
					</p>
				</section>
			</div>

			<div class="col-md-4">
				<div
					class="card border p-4 rounded-4 sticky-top shadow-sm"
					style="top: 100px"
				>
					<div class="mb-4">
						<span class="fs-3 fw-bold fw-bold"
							>RD$ {{ property.costByNight.toLocaleString() }}</span
						>
						<span class="text-muted"> / dia</span>
					</div>

					<form @submit.prevent="handleCalculatePrice">
						<div class="border rounded-3 overflow-hidden mb-3">
							<div class="row g-0">
								<div class="col-6 border-end p-2">
									<label class="x-small-label">ENTRADA</label>
									<input
										v-model="bookingForm.startDate"
										type="date"
										class="form-control border-0 p-0 shadow-none bg-transparent"
									/>
								</div>
								<div class="col-6 p-2">
									<label class="x-small-label">SALIDA</label>
									<input
										v-model="bookingForm.endDate"
										type="date"
										class="form-control border-0 p-0 shadow-none bg-transparent"
									/>
								</div>
							</div>
						</div>

						<button
							type="submit"
							class="btn btn-outline-dark w-100 fw-bold mb-2 py-2"
							:disabled="calculating"
						>
							<span
								v-if="calculating"
								class="spinner-border spinner-border-sm me-1"
							></span>
							Ver precio
						</button>
						<button
							type="button"
							@click="handleCreateBooking"
							:disabled="bookingInProgress || calculating"
							class="btn btn-dark w-100 fw-bold py-2"
						>
							<span
								v-if="bookingInProgress"
								class="spinner-border spinner-border-sm me-1"
							></span>
							{{ bookingInProgress ? 'Procesando...' : 'Reservar ahora' }}
						</button>
					</form>

					<div
						v-if="summary"
						class="mt-4 border-top pt-3 animate__animated animate__fadeIn"
					>
						<div class="d-flex justify-content-between mb-2 small">
							<span>Subtotal</span>
							<span>RD$ {{ summary.subTotal.toLocaleString() }}</span>
						</div>
						<div class="d-flex justify-content-between mb-2 small">
							<span>Gastos de gestión</span>
							<span>RD$ {{ summary.serviceFee.toLocaleString() }}</span>
						</div>
						<div
							class="d-flex justify-content-between fw-bold fs-5 fs-5 mt-3 pt-2 border-top"
						>
							<span>Total</span>
							<span>RD$ {{ summary.total.toLocaleString() }}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</main>
</template>

<style scoped>
.cursor-pointer {
	cursor: pointer;
}
.object-fit-cover {
	object-fit: cover;
}
.sticky-top {
	z-index: 1020;
}

.thumbnail {
	width: 80px;
	height: 60px;
	object-fit: cover;
	transition: all 0.2s;
}

.x-small-label {
	display: block;
	font-size: 10px;
	font-weight: 800;
	color: #6c757d;
	margin-bottom: 2px;
}

.form-control:focus,
.form-select:focus {
	border-color: #212529;
}
</style>
