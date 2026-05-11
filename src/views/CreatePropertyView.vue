<script setup>
import {ref} from 'vue';
import {useRouter} from 'vue-router';
import {propertyService} from '@/api/propertyService';
import {useToast} from 'vue-toastification';
import {useApiError} from '@/helpers/useApiError';

const router = useRouter();
const toast = useToast();
const {handleError} = useApiError();
const loading = ref(false);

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
		state: '',
		country: '',
		zipCode: '',
	},
});

const selectedImages = ref([]);
const imagePreviews = ref([]);

const handleFileChange = (e) => {
	const newFiles = Array.from(e.target.files);
	selectedImages.value = [...selectedImages.value, ...newFiles];
	const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
	imagePreviews.value = [...imagePreviews.value, ...newPreviews];
	e.target.value = '';
};

const removeImage = (index) => {
	URL.revokeObjectURL(imagePreviews.value[index]);
	selectedImages.value.splice(index, 1);
	imagePreviews.value.splice(index, 1);
};

const handleSubmit = async () => {
	loading.value = true;

	const formData = new FormData();
	formData.append('Title', form.value.title);
	formData.append('Description', form.value.description);
	formData.append('CostByNight', form.value.costByNight);
	formData.append('Capacity', form.value.capacity);
	formData.append('Type', form.value.type);
	formData.append('Bedrooms', form.value.bedrooms);
	formData.append('Bathrooms', form.value.bathrooms);

	formData.append('Address.Street', form.value.address.street);
	formData.append('Address.City', form.value.address.city);
	formData.append('Address.State', form.value.address.state);
	formData.append('Address.Country', form.value.address.country);
	formData.append('Address.ZipCode', form.value.address.zipCode);

	selectedImages.value.forEach((file) => {
		formData.append('Images', file);
	});

	try {
		await propertyService.create(formData);
		toast.success('Propiedad publicada con exito.');
		router.push({name: 'manage-properties'});
	} catch (error) {
		handleError(error, 'Error al crear la propiedad.');
	} finally {
		loading.value = false;
	}
};
</script>

<template>
	<div class="container py-5" style="max-width: 850px">
		<header class="mb-5">
			<h2 class="fw-bold m-0 text-dark">Publicar nueva propiedad</h2>
			<p class="text-muted">
				Completa los detalles para empezar a recibir huespedes.
			</p>
		</header>

		<form @submit.prevent="handleSubmit" class="row g-4">
			<div class="col-12">
				<div class="card border-0 shadow-sm rounded-4 p-4">
					<h5 class="fw-bold mb-4">Informacion General</h5>

					<div class="mb-3">
						<label class="form-label small fw-bold text-muted"
							>TITULO DE LA PROPIEDAD</label
						>
						<input
							v-model="form.title"
							type="text"
							class="form-control rounded-3"
							placeholder="Ej: Villa moderna frente al mar"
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
							placeholder="Describe lo que hace único a tu espacio..."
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
							<label class="form-label small fw-bold text-muted">CIUDAD</label>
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

			<div class="col-md-6">
				<div class="card border-0 shadow-sm rounded-4 p-4 h-100">
					<h5 class="fw-bold mb-4">Capacidad y Detalles</h5>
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
							/>
						</div>
						<div class="col-6">
							<label class="form-label small fw-bold text-muted">BAÑOS</label>
							<input
								v-model="form.bathrooms"
								type="number"
								min="1"
								class="form-control rounded-3"
							/>
						</div>
					</div>
				</div>
			</div>

			<div class="col-md-6">
				<div class="card border-0 shadow-sm rounded-4 p-4 h-100">
					<h5 class="fw-bold mb-4">Precio</h5>
					<div class="mb-4">
						<label class="form-label small fw-bold text-muted"
							>COSTO POR DÍA (RD$)</label
						>
						<div class="input-group">
							<span
								class="input-group-text bg-white border-end-0 rounded-start-3"
								>RD$</span
							>
							<input
								v-model="form.costByNight"
								type="number"
								class="form-control border-start-0 rounded-end-3"
								required
							/>
						</div>
					</div>
					<div class="p-3 bg-light rounded-3">
						<small class="text-muted">
							Este es el precio base que verán los huéspedes al buscar tu
							propiedad.
						</small>
					</div>
				</div>
			</div>

			<div class="col-12">
				<div class="card border-0 shadow-sm rounded-4 p-4">
					<div class="d-flex align-items-center justify-content-between mb-3">
						<h5 class="fw-bold mb-0">Fotos</h5>
						<label
							for="fileInput"
							class="btn btn-outline-dark btn-sm rounded-pill px-3 fw-bold cursor-pointer mb-0"
						>
							<i class="bi bi-plus me-1"></i> Añadir fotos
						</label>
						<input
							type="file"
							multiple
							@change="handleFileChange"
							class="d-none"
							id="fileInput"
							accept="image/*"
						/>
					</div>

					<p v-if="imagePreviews.length === 0" class="text-muted small mb-0">
						Aún no has añadido fotos.
					</p>

					<div v-else class="d-flex flex-wrap gap-2">
						<div
							v-for="(img, index) in imagePreviews"
							:key="index"
							class="position-relative"
						>
							<img
								:src="img"
								class="rounded-3 object-fit-cover shadow-sm"
								style="width: 110px; height: 80px"
							/>
							<button
								type="button"
								@click="removeImage(index)"
								class="btn btn-dark btn-sm position-absolute top-0 end-0 rounded-circle p-0 remove-btn"
								style="
									width: 20px;
									height: 20px;
									font-size: 10px;
									transform: translate(40%, -40%);
								"
							>
								<i class="bi bi-x"></i>
							</button>
						</div>
					</div>
				</div>
			</div>

			<div class="col-12 text-end mt-4">
				<button
					type="button"
					@click="router.back()"
					class="btn btn-light px-5 py-3 rounded-pill fw-bold me-2"
				>
					Cancelar
				</button>
				<button
					type="submit"
					:disabled="loading"
					class="btn btn-dark px-5 py-3 rounded-pill fw-bold shadow"
				>
					<span
						v-if="loading"
						class="spinner-border spinner-border-sm me-2"
					></span>
					Publicar Propiedad
				</button>
			</div>
		</form>
	</div>
</template>

<style scoped>
.cursor-pointer {
	cursor: pointer;
}
.object-fit-cover {
	object-fit: cover;
}
.remove-btn {
	line-height: 1;
}
.form-control:focus,
.form-select:focus {
	border-color: #212529;
	box-shadow: none;
}
</style>
