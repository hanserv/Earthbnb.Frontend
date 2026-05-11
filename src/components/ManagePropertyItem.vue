<script setup>
import {RouterLink} from 'vue-router';
defineProps({
	property: {type: Object, required: true},
});
</script>

<template>
	<div class="card border-0 property-card h-100">
		<div class="position-relative">
			<img
				:src="property.imageUrls[0] || 'https://via.placeholder.com/300x200'"
				class="card-img-top rounded-4"
				alt="Property Image"
				style="height: 250px; object-fit: cover"
			/>
			<div class="position-absolute top-0 end-0 p-2">
				<span class="badge bg-light text-dark shadow-sm">
					<i class="bi bi-star-fill text-warning"></i>
					{{ property.averageRating }}
				</span>
			</div>
		</div>

		<div class="card-body px-1">
			<div class="d-flex justify-content-between align-items-start">
				<h6 class="fw-bold mb-0 text-truncate" style="max-width: 80%">
					{{ property.title }}
				</h6>
				<span class="text-dark small">{{ property.propertyTypeName }}</span>
			</div>
			<p class="text-muted small mb-1">
				{{ property.city }}, {{ property.country }}
			</p>
			<p class="text-muted small mb-2">
				{{ property.bedrooms }} habitaciones • {{ property.bathrooms }} baños
			</p>
			<div class="d-flex justify-content-between align-items-center">
				<p class="mb-0">
					<span class="fw-bold"
						>RD$ {{ property.costByNight.toLocaleString() }}</span
					>
					<span class="text-muted"> / dia</span>
				</p>
				<RouterLink
					:to="{name: 'property-manage-detail', params: {id: property.id}}"
					class="btn btn-dark btn-sm rounded-pill px-4 fw-bold shadow-sm"
				>
					Gestionar
				</RouterLink>
			</div>
		</div>
	</div>
</template>

<style scoped>
.property-card {
	cursor: pointer;
	transition: transform 0.2s;
}
.property-card:hover {
	transform: scale(1.02);
}
</style>
