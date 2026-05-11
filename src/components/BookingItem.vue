<script setup>
import {computed} from 'vue';

const props = defineProps({
	booking: {type: Object, required: true},
});

const emit = defineEmits(['cancel', 'complete']);

const statusInfo = computed(() => {
	const map = {
		1: {label: 'Confirmada', class: 'border-dark text-muted'},
		2: {label: 'Cancelada', class: 'border-danger text-danger'},
		3: {label: 'Completada', class: 'border-success text-success'},
	};
	return (
		map[props.booking.status] || {
			label: 'Desconocido',
			class: 'border-secondary',
		}
	);
});
</script>

<template>
	<div
		class="card bg-white text-dark border-dark mb-4 rounded-4 shadow-sm overflow-hidden"
	>
		<div class="row g-0 align-items-center p-3">
			<div class="col-md-3">
				<img
					:src="
						booking.propertyMainImageUrl ||
						'https://via.placeholder.com/400x250'
					"
					class="img-fluid rounded-3 object-fit-cover w-100"
					style="height: 110px"
					alt="Vista de la propiedad"
				/>
			</div>

			<div class="col-md-6 px-4 py-2">
				<h5
					class="fw-bold mb-1 text-uppercase small"
					style="letter-spacing: 1px"
				>
					{{ booking.propertyName }}
				</h5>
				<div class="text-muted small mb-2">
					{{ new Date(booking.startDate).toLocaleDateString() }} —
					{{ new Date(booking.endDate).toLocaleDateString() }}
				</div>
				<div class="fw-bold fs-5">RD$ {{ booking.total.toLocaleString() }}</div>

				<div v-if="booking.status === 1" class="mt-3 d-flex gap-2">
					<button
						@click="emit('cancel', booking.id)"
						class="btn btn-sm btn-outline-dark px-3 rounded-0 fw-bold shadow-none"
					>
						CANCELAR
					</button>
					<button
						@click="emit('complete', booking.id)"
						class="btn btn-sm btn-dark px-3 rounded-0 fw-bold shadow-none"
					>
						COMPLETAR
					</button>
				</div>
			</div>

			<div class="col-md-3 text-md-end text-start mt-3 mt-md-0">
				<span
					:class="['badge border px-3 py-2 fw-bold', statusInfo.class]"
					style="font-size: 10px"
				>
					{{ statusInfo.label.toUpperCase() }}
				</span>
			</div>
		</div>
	</div>
</template>

<style scoped>
.object-fit-cover {
	object-fit: cover;
}
.card {
	border-width: 2px;
	transition: all 0.2s ease;
}
.card:hover {
	border-color: #000;
	box-shadow: 8px 8px 0px rgba(0, 0, 0, 0.05) !important;
}
</style>
