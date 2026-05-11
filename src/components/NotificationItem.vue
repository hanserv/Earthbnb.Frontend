<script setup>
const props = defineProps({
	notification: {type: Object, required: true},
});

const emit = defineEmits(['read']);
</script>

<template>
	<div
		class="card mb-3 border-dark rounded-0 transition-all"
		:class="
			notification.isRead ? 'bg-white border-opacity-25' : 'bg-white border-2'
		"
	>
		<div class="card-body d-flex align-items-start gap-3 p-3">
			<div v-if="!notification.isRead" class="mt-1">
				<div
					class="bg-dark rounded-circle"
					style="width: 12px; height: 12px"
				></div>
			</div>

			<div class="flex-grow-1">
				<div class="d-flex justify-content-between align-items-center mb-1">
					<h6
						class="fw-bold m-0 text-uppercase small"
						style="letter-spacing: 1px"
					>
						{{ notification.title }}
					</h6>
					<span class="text-muted" style="font-size: 11px">
						{{ new Date(notification.createdAt).toLocaleString() }}
					</span>
				</div>
				<p class="mb-0 text-dark small lh-sm">{{ notification.message }}</p>
			</div>

			<button
				v-if="!notification.isRead"
				@click="emit('read', notification.id)"
				class="btn btn-sm btn-dark rounded-0 px-2 py-0"
				style="font-size: 10px"
			>
				MARCAR COMO LEIDA
			</button>
		</div>
	</div>
</template>

<style scoped>
.transition-all {
	transition: all 0.15s ease-in-out;
}
.card:hover {
	border-color: #000 !important;
}
</style>
