<script setup>
import {ref, onMounted} from 'vue';
import PropertyFilter from '@/components/PropertyFilter.vue';
import PropertyCard from '@/components/PropertyCard.vue';
import {propertyService} from '@/api/propertyService';

const properties = ref([]);
const loading = ref(true);

const loadProperties = async (filters = {}) => {
	loading.value = true;
	try {
		const {data} = await propertyService.getAll(filters);
		properties.value = data;
	} catch (error) {
		console.error('Error cargando propiedades: ', error);
	} finally {
		loading.value = false;
	}
};

onMounted(() => loadProperties());
</script>

<template>
	<main class="container mt-4">
		<PropertyFilter @filter="loadProperties" />

		<div v-if="loading" class="text-center py-5">
			<div class="spinner-border text-dark" role="status"></div>
		</div>

		<div
			v-else
			class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4"
		>
			<div v-for="prop in properties" :key="prop.id" class="col">
				<PropertyCard
					:property="prop"
					@click="$router.push(`/properties/${prop.id}`)"
				/>
			</div>
		</div>

		<div v-if="!loading && properties.length === 0" class="text-center py-5">
			<i class="bi bi-search" style="font-size: 3rem; color: #ccc"></i>
			<h5 class="mt-3">No encontramos propiedades con esos filtros</h5>
			<button @click="loadProperties" class="btn btn-link text-dark">
				Limpiar filtros
			</button>
		</div>
	</main>
</template>
