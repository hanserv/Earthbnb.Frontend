<script setup>
import {reactive} from 'vue';

const emit = defineEmits(['filter']);

const filters = reactive({
	location: '',
	startDate: '',
	endDate: '',
	capacity: null,
	maxPrice: null,
});

const handleSearch = () => {
	emit('filter', {...filters});
};
</script>

<template>
	<div class="card shadow-sm border-0 p-3 mb-4" style="border-radius: 12px">
		<div class="row g-2 align-items-end">
			<div class="col-md-3">
				<label class="form-label small fw-bold">Ubicación</label>
				<input
					v-model="filters.location"
					type="text"
					class="form-control"
					placeholder="¿A dónde vas?"
				/>
			</div>
			<div class="col-md-2">
				<label class="form-label small fw-bold">Inicio</label>
				<input v-model="filters.startDate" type="date" class="form-control" />
			</div>
			<div class="col-md-2">
				<label class="form-label small fw-bold">Fin</label>
				<input v-model="filters.endDate" type="date" class="form-control" />
			</div>
			<div class="col-md-2">
				<label class="form-label small fw-bold">Capacidad</label>
				<input
					v-model="filters.capacity"
					type="number"
					class="form-control"
					placeholder="Personas"
				/>
			</div>
			<div class="col-md-2">
				<label class="form-label small fw-bold">Precio Máx</label>
				<input
					v-model="filters.maxPrice"
					type="number"
					class="form-control"
					placeholder="DOP"
				/>
			</div>
			<div class="col-md-1">
				<button @click="handleSearch" class="btn btn-dark w-100">
					<i class="bi bi-search"></i>
				</button>
			</div>
		</div>
	</div>
</template>
