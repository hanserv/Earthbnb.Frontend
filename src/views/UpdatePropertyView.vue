<script setup>
import {ref, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {propertyService} from '@/api/propertyService';
import {useToast} from 'vue-toastification';
import {useApiError} from '@/helpers/useApiError';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const {handleError} = useApiError();

const loading = ref(true);
const saving = ref(false);

const form = ref({
	title: '',
	description: '',
	costByNight: 0,
	capacity: 1,
	type: 1,
	bedrooms: 1,
	bathrooms: 1,
	address: {
		street: '',
		city: '',
		country: '',
	},
});

const propertyTypeMap = {
	House: 1,
	Apartment: 2,
	Villa: 3,
};

const fetchData = async () => {
	loading.value = true;
	try {
		const {data} = await propertyService.getById(route.params.id);

		form.value = {
			title: data.title,
			description: data.description || '',
			costByNight: data.costByNight,
			capacity: data.capacity,
			type: propertyTypeMap[data.propertyTypeName],
			bedrooms: data.bedrooms,
			bathrooms: data.bathrooms,
			address: {
				street: data.street || '',
				city: data.city || '',
				country: data.country || '',
			},
		};
	} catch (error) {
		handleError(error, 'Error al obtener los datos.');
		router.back();
	} finally {
		loading.value = false;
	}
};

const handleSubmit = async () => {
	saving.value = true;

	try {
		await propertyService.update(route.params.id, form.value);
		toast.success('Cambios guardados correctamente.');
		router.push({name: 'manage-properties'});
	} catch (error) {
		handleError(error, 'No se pudo actualizar la propiedad.');
	} finally {
		saving.value = false;
	}
};

onMounted(fetchData);
</script>

<template>
	<div class="container py-5" style="max-width: 850px">
		<div v-if="loading" class="text-center py-5">
			<div class="spinner-border text-primary" role="status"></div>
			<p class="mt-3 text-muted">Cargando informacion de la propiedad...</p>
		</div>

		<template v-else>
			<header class="mb-5">
				<h2 class="fw-bold m-0">Editar Propiedad</h2>
				<p class="text-muted">
					Actualiza la información detallada de tu propiedad.
				</p>
			</header>

			<form @submit.prevent="handleSubmit" class="row g-4">
				<div class="col-12">
					<div class="card border-0 shadow-sm rounded-4 p-4">
						<h5 class="fw-bold mb-4">Informacion General</h5>
						<div class="mb-3">
							<label class="form-label small fw-bold text-muted">TÍTULO</label>
							<input
								v-model="form.title"
								type="text"
								class="form-control rounded-3"
								required
							/>
						</div>
						<div class="mb-0">
							<label class="form-label small fw-bold text-muted"
								>DESCRIPCION</label
							>
							<textarea
								v-model="form.description"
								class="form-control rounded-3"
								rows="4"
							></textarea>
						</div>
					</div>
				</div>

				<div class="col-12">
					<div class="card border-0 shadow-sm rounded-4 p-4">
						<h5 class="fw-bold mb-4">Ubicacion</h5>
						<div class="row g-3">
							<div class="col-12">
								<label class="form-label small fw-bold text-muted"
									>CALLE / SECTOR</label
								>
								<input
									v-model="form.address.street"
									type="text"
									class="form-control rounded-3"
									required
								/>
							</div>
							<div class="col-md-6">
								<label class="form-label small fw-bold text-muted"
									>CIUDAD</label
								>
								<input
									v-model="form.address.city"
									type="text"
									class="form-control rounded-3"
									required
								/>
							</div>
							<div class="col-md-6">
								<label class="form-label small fw-bold text-muted">PAIS</label>
								<input
									v-model="form.address.country"
									type="text"
									class="form-control rounded-3"
									required
								/>
							</div>
						</div>
					</div>
				</div>

				<div class="col-md-7">
					<div class="card border-0 shadow-sm rounded-4 p-4 h-100">
						<h5 class="fw-bold mb-4">Capacidad y Tipo</h5>
						<div class="row g-3">
							<div class="col-6">
								<label class="form-label small fw-bold text-muted"
									>HUESPEDES</label
								>
								<input
									v-model="form.capacity"
									type="number"
									min="1"
									class="form-control rounded-3"
									required
								/>
							</div>
							<div class="col-6">
								<label class="form-label small fw-bold text-muted">TIPO</label>
								<select v-model="form.type" class="form-select rounded-3">
									<option :value="1">Casa</option>
									<option :value="2">Apartamento</option>
									<option :value="3">Villa</option>
								</select>
							</div>
							<div class="col-6">
								<label class="form-label small fw-bold text-muted"
									>HABITACIONES</label
								>
								<input
									v-model="form.bedrooms"
									type="number"
									min="1"
									class="form-control rounded-3"
									required
								/>
							</div>
							<div class="col-6">
								<label class="form-label small fw-bold text-muted">BAÑOS</label>
								<input
									v-model="form.bathrooms"
									type="number"
									min="1"
									class="form-control rounded-3"
									required
								/>
							</div>
						</div>
					</div>
				</div>

				<div class="col-md-5">
					<div class="card border-0 shadow-sm rounded-4 p-4 h-100">
						<h5 class="fw-bold mb-4">Precio</h5>
						<div class="mb-3">
							<label class="form-label small fw-bold text-muted"
								>COSTO POR DIA</label
							>
							<div class="input-group">
								<span class="input-group-text bg-white border-end-0">RD$</span>
								<input
									v-model="form.costByNight"
									type="number"
									step="0.01"
									class="form-control border-start-0"
									required
								/>
							</div>
						</div>
					</div>
				</div>

				<div class="col-12 text-end mt-4">
					<button
						type="button"
						@click="router.back()"
						class="btn btn-link text-decoration-none text-dark me-3 fw-bold"
					>
						Volver
					</button>
					<button
						type="submit"
						:disabled="saving"
						class="btn btn-dark px-5 py-3 rounded-pill fw-bold"
					>
						<span
							v-if="saving"
							class="spinner-border spinner-border-sm me-2"
						></span>
						Actualizar Propiedad
					</button>
				</div>
			</form>
		</template>
	</div>
</template>

<style scoped>
.form-control,
.form-select {
	border: 1px solid #dee2e6;
}
.form-control:focus,
.form-select:focus {
	border-color: #212529;
	box-shadow: none;
}
</style>
