<script setup>
import {ref, onMounted} from 'vue';
import {useRoute, useRouter, RouterLink} from 'vue-router';
import {propertyService} from '@/api/propertyService';
import {reviewService} from '@/api/reviewService';
import {bookingService} from '@/api/bookingService';
import {propertyBlockService} from '@/api/propertyBlockService';
import {useToast} from 'vue-toastification';
import {useApiError} from '@/helpers/useApiError';
import BookingItem from '@/components/BookingItem.vue';
import {Modal} from 'bootstrap';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const {handleError} = useApiError();

const property = ref(null);
const reviews = ref([]);
const loading = ref(true);
const mainImage = ref('');

const bookings = ref([]);
const loadingBookings = ref(false);
const deleting = ref(false);

const showBlocksMenu = ref(false);
const blocking = ref(false);
const loadingBlocks = ref(false);
const blocks = ref([]);
const newBlock = ref({
	startDate: '',
	endDate: '',
});

const formatDate = (dateString) => {
	return new Date(dateString).toLocaleDateString('es-DO', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
	});
};

const fetchBlocks = async () => {
	loadingBlocks.value = true;
	try {
		const response = await propertyBlockService.getByPropertyId(
			route.params.id,
		);
		blocks.value = response.data || [];
	} catch (e) {
		console.error('No se pudieron cargar las fechas bloqueadas:', e);
	} finally {
		loadingBlocks.value = false;
	}
};

const fetchData = async () => {
	loading.value = true;
	try {
		const [pRes, rRes] = await Promise.all([
			propertyService.getById(route.params.id),
			reviewService.getByPropertyId(route.params.id),
		]);
		property.value = pRes.data;
		reviews.value = rRes.data || [];
		if (pRes.data.imageUrls?.length > 0)
			mainImage.value = pRes.data.imageUrls[0];

		await fetchBlocks();
	} catch (e) {
		handleError(e, 'Error al cargar la información de la propiedad.');
	} finally {
		loading.value = false;
	}
};

const handleCreateBlock = async () => {
	if (!newBlock.value.startDate || !newBlock.value.endDate) return;

	blocking.value = true;
	try {
		await propertyBlockService.create(route.params.id, {
			startDate: newBlock.value.startDate,
			endDate: newBlock.value.endDate,
		});

		toast.success('Fechas bloqueadas correctamente.');
		newBlock.value = {startDate: '', endDate: ''};
		await fetchBlocks();
	} catch (e) {
		handleError(e, 'No se pudieron bloquear las fechas.');
	} finally {
		blocking.value = false;
	}
};

const handleDeleteBlock = async (blockId) => {
	try {
		await propertyBlockService.delete(blockId);
		toast.success('Bloqueo eliminado.');
		await fetchBlocks();
	} catch (e) {
		handleError(e, 'No se pudo eliminar el bloqueo.');
	}
};

const openBookingsModal = async () => {
	const modalEl = document.getElementById('bookingsModal');
	Modal.getOrCreateInstance(modalEl).show();

	loadingBookings.value = true;
	try {
		const {data} = await bookingService.getPropertyBookings(route.params.id);
		bookings.value = data || [];
	} catch (e) {
		handleError(e, 'Error al cargar las reservas.');
	} finally {
		loadingBookings.value = false;
	}
};

const openDeleteModal = () => {
	Modal.getOrCreateInstance(document.getElementById('deleteModal')).show();
};

const handleDelete = async () => {
	deleting.value = true;
	try {
		await propertyService.delete(route.params.id);
		Modal.getInstance(document.getElementById('deleteModal'))?.hide();
		toast.success('Propiedad eliminada.');
		router.push({name: 'manage-properties'});
	} catch (e) {
		handleError(e, 'No se pudo eliminar la propiedad.');
	} finally {
		deleting.value = false;
	}
};

const handleCancel = async (id) => {
	try {
		await bookingService.cancel(id);
		toast.success('Reserva cancelada.');
		const {data} = await bookingService.getPropertyBookings(route.params.id);
		bookings.value = data || [];
	} catch (e) {
		handleError(e, 'No se pudo cancelar la reserva.');
	}
};

const handleComplete = async (id) => {
	try {
		await bookingService.complete(id);
		toast.success('Reserva completada.');
		const {data} = await bookingService.getPropertyBookings(route.params.id);
		bookings.value = data || [];
	} catch (e) {
		handleError(e, 'No se pudo completar la reserva.');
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
			<div class="d-flex justify-content-between align-items-start">
				<div>
					<h2 class="fw-bold mb-1">{{ property.title }}</h2>
					<p class="text-muted small">
						<i class="bi bi-geo-alt"></i> {{ property.city }},
						{{ property.country }}
					</p>
				</div>
				<RouterLink
					to="/manage-properties"
					class="btn btn-outline-dark btn-sm rounded-pill px-3 fw-bold"
				>
					<i class="bi bi-arrow-left me-1"></i> Volver
				</RouterLink>
			</div>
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
					<h5 class="fw-bold">Detalles</h5>
					<p class="text-muted small">
						{{ property.capacity }} huéspedes •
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
									<span class="fw-bold d-block">
										{{ r.guestName }}
										<span class="text-muted fw-normal small">
											({{ r.rating }}/5)</span
										>
									</span>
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
					<p v-else class="text-muted small fst-italic">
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
						<span class="fs-3 fw-bold"
							>RD$ {{ property.costByNight.toLocaleString() }}</span
						>
						<span class="text-muted"> / día</span>
					</div>

					<div class="d-grid gap-3">
						<RouterLink
							:to="{name: 'update-property', params: {id: property.id}}"
							class="btn btn-dark py-2 rounded-3 fw-bold"
						>
							<i class="bi bi-pencil-square me-2"></i> Editar Propiedad
						</RouterLink>

						<button
							class="btn btn-outline-dark py-2 rounded-3 fw-bold"
							@click="openBookingsModal"
						>
							<i class="bi bi-journal-text me-2"></i> Ver Reservas
						</button>

						<button
							class="btn btn-outline-dark py-2 rounded-3 fw-bold"
							:class="{'active ': showBlocksMenu}"
							@click="showBlocksMenu = !showBlocksMenu"
						>
							<i class="bi bi-calendar-x me-2"></i> Bloquear Fechas
						</button>

						<div
							v-if="showBlocksMenu"
							class="bg-light border rounded-4 p-3 animate-fade"
						>
							<form @submit.prevent="handleCreateBlock" class="mb-4">
								<div class="row g-2 mb-3">
									<div class="col-6">
										<label class="form-label small fw-bold text-muted mb-1"
											>Inicio</label
										>
										<input
											v-model="newBlock.startDate"
											type="date"
											class="form-control form-control-sm rounded-3 shadow-none"
											required
										/>
									</div>
									<div class="col-6">
										<label class="form-label small fw-bold text-muted mb-1"
											>Fin</label
										>
										<input
											v-model="newBlock.endDate"
											type="date"
											class="form-control form-control-sm rounded-3 shadow-none"
											required
										/>
									</div>
								</div>
								<button
									type="submit"
									class="btn btn-dark btn-sm w-100 rounded-3 fw-bold"
									:disabled="blocking"
								>
									<span
										v-if="blocking"
										class="spinner-border spinner-border-sm me-2"
									></span>
									Guardar Bloqueo
								</button>
							</form>

							<h6 class="fw-bold mb-2 small text-uppercase text-muted">
								Bloqueos actuales
							</h6>

							<div v-if="loadingBlocks" class="text-center py-3">
								<div
									class="spinner-border spinner-border-sm text-secondary"
								></div>
							</div>

							<div
								v-else-if="blocks.length === 0"
								class="text-muted small fst-italic py-2 text-center bg-white border rounded-3"
							>
								No hay fechas bloqueadas.
							</div>

							<div
								v-else
								class="d-flex flex-column gap-2 overflow-auto"
								style="max-height: 200px"
							>
								<div
									v-for="block in blocks"
									:key="block.id"
									class="d-flex justify-content-between align-items-center bg-white p-2 border rounded-3 shadow-sm"
								>
									<div class="small lh-sm">
										<span class="fw-bold text-dark d-block">{{
											formatDate(block.startDate)
										}}</span>
										<span class="text-muted" style="font-size: 11px"
											>al {{ formatDate(block.endDate) }}</span
										>
									</div>
									<button
										@click="handleDeleteBlock(block.id)"
										class="btn btn-sm btn-link text-danger p-0"
									>
										<i class="bi bi-x-circle-fill fs-5"></i>
									</button>
								</div>
							</div>
						</div>

						<div class="mt-3 pt-3 border-top text-center">
							<button
								class="btn btn-link text-danger fw-bold text-decoration-none w-100 p-0"
								@click="openDeleteModal"
							>
								<i class="bi bi-trash3 me-1"></i> Eliminar propiedad
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</main>

	<div class="modal fade" id="bookingsModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-lg modal-dialog-scrollable">
			<div class="modal-content rounded-4 border-0 shadow">
				<div class="modal-header border-bottom px-4 pt-4 pb-3">
					<div>
						<h5 class="modal-title fw-bold mb-0">Reservas de la propiedad</h5>
						<p class="text-muted small mb-0 mt-1">{{ property?.title }}</p>
					</div>
					<button
						type="button"
						class="btn-close shadow-none"
						data-bs-dismiss="modal"
					></button>
				</div>
				<div class="modal-body px-4 py-4">
					<div v-if="loadingBookings" class="text-center py-5">
						<div class="spinner-border text-dark"></div>
					</div>
					<div
						v-else-if="bookings.length === 0"
						class="text-center py-5 text-muted"
					>
						<i class="bi bi-calendar-x fs-1 d-block mb-3 opacity-25"></i>
						<p class="small fst-italic mb-0">
							Esta propiedad aún no tiene reservas.
						</p>
					</div>
					<div v-else>
						<BookingItem
							v-for="booking in bookings"
							:key="booking.id"
							:booking="booking"
							@cancel="handleCancel"
							@complete="handleComplete"
						/>
					</div>
				</div>
			</div>
		</div>
	</div>

	<div class="modal fade" id="deleteModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-dialog-centered">
			<div class="modal-content rounded-4 border-0 shadow">
				<div class="modal-header border-0 px-4 pt-4 pb-0">
					<h5 class="modal-title fw-bold">¿Eliminar propiedad?</h5>
					<button
						type="button"
						class="btn-close shadow-none"
						data-bs-dismiss="modal"
					></button>
				</div>
				<div class="modal-body px-4 py-3">
					<p class="text-muted mb-0">
						Estas a punto de eliminar <strong>{{ property?.title }}</strong
						>. Esta accion no se puede deshacer.
					</p>
				</div>
				<div class="modal-footer border-0 px-4 pb-4 pt-2 gap-2">
					<button
						type="button"
						class="btn btn-light fw-bold rounded-3 px-4"
						data-bs-dismiss="modal"
					>
						Cancelar
					</button>
					<button
						type="button"
						class="btn btn-danger fw-bold rounded-3 px-4"
						@click="handleDelete"
						:disabled="deleting"
					>
						<span
							v-if="deleting"
							class="spinner-border spinner-border-sm me-1"
						></span>
						Eliminar
					</button>
				</div>
			</div>
		</div>
	</div>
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
.thumbnail:hover {
	transform: scale(1.05);
}
.animate-fade {
	animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
