<script setup>
import {ref, onMounted} from 'vue';
import {propertyService} from '@/api/propertyService';
import {useToast} from 'vue-toastification';
import {useRouter} from 'vue-router';

// Componentes
import ManagePropertyItem from '@/components/ManagePropertyItem.vue';

const properties = ref([]);
const loading = ref(true);
const toast = useToast();
const router = useRouter();

const fetchMyProperties = async () => {
	loading.value = true;
	try {
		const {data} = await propertyService.getOwned();
		properties.value = data;
	} catch (error) {
		handleApiError(error, 'Error al cargar tus propiedades');
	} finally {
		loading.value = false;
	}
};

const handleApiError = (error, defaultMsg) => {
	if (error.response?.data?.Message) {
		toast.error(error.response.data.Message);
		if (error.response.status === 401) router.push({name: 'login'});
	} else {
		toast.error(error.response?.data?.detail || defaultMsg);
	}
};

onMounted(fetchMyProperties);
</script>

<template>
	<div class="container py-5">
		<header class="d-flex justify-content-between align-items-end mb-5">
			<div>
				<h2 class="fw-bold text-dark m-0 text-uppercase">Mis Propiedades</h2>
				<p class="text-muted m-0 small">
					Gestiona tus propiedades y reservaciones
				</p>
			</div>
			<RouterLink
				to="/properties/create"
				class="btn btn-dark fw-bold px-4 rounded-pill shadow-sm"
			>
				<i class="bi bi-plus-lg me-2"></i>Publicar nueva
			</RouterLink>
		</header>

		<div v-if="loading" class="text-center py-5">
			<div class="spinner-border text-dark" role="status"></div>
		</div>

		<div v-else-if="properties.length > 0" class="row g-4">
			<div
				v-for="prop in properties"
				:key="prop.id"
				class="col-12 col-sm-6 col-lg-4 col-xl-3"
			>
				<ManagePropertyItem :property="prop" />
			</div>
		</div>

		<div
			v-else
			class="text-center py-5 rounded-4 border-2 border-dashed bg-light"
		>
			<i class="bi bi-house-add fs-1 text-muted mb-3 d-block"></i>
			<h5 class="fw-bold text-dark">Aun no tienes propiedades</h5>
			<RouterLink
				to="/properties/create"
				class="btn btn-dark px-4 rounded-pill"
			>
				Crear propiedad
			</RouterLink>
		</div>
	</div>
</template>

<style scoped>
.border-dashed {
	border-style: dashed !important;
	border-color: #dee2e6 !important;
}
</style>
