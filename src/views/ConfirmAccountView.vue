<script setup>
import {ref, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {accountService} from '@/api/accountService';

const route = useRoute();
const router = useRouter();

// Estados de la vista
const status = ref('verifying'); // verifying, success, error
const errorMessage = ref('');

const confirmAccount = async () => {
	// Usamos esto para extraer los parametros que vienen despues del signo ? en la URL
	const userId = route.query.userId;
	const token = route.query.token;

	if (!userId || !token) {
		status.value = 'error';
		errorMessage.value =
			'El enlace de confirmacion es invalido o esta incompleto.';
		return;
	}

	try {
		// Llamada al endpoint
		await accountService.confirmAccount(userId, token);
		status.value = 'success';
	} catch (error) {
		status.value = 'error';
		if (error.response && error.response.data) {
			errorMessage.value = error.response.data.detail; // || 'El token ha expirado o es invalido.';
		} else {
			errorMessage.value = 'Error de conexion con el servidor.';
		}
	}
};

onMounted(() => {
	confirmAccount();
});
</script>

<template>
	<div class="d-flex justify-content-center align-items-center vh-100 bg-light">
		<div
			class="card shadow-sm p-5 text-center"
			style="width: 500px; border-radius: 16px"
		>
			<div v-if="status === 'verifying'">
				<div class="spinner-border text-dark mb-3" role="status">
					<span class="visually-hidden">Cargando...</span>
				</div>
				<h4 class="fw-bold">Verificando tu cuenta</h4>
				<p class="text-muted">
					Por favor, espera un momento mientras procesamos tu solicitud.
				</p>
			</div>

			<div v-if="status === 'success'">
				<div class="mb-3">
					<i
						class="bi bi-check-circle-fill text-success"
						style="font-size: 4rem"
					></i>
				</div>
				<h4 class="fw-bold">¡Cuenta Confirmada!</h4>
				<p class="text-muted">
					Tu correo ha sido verificado con éxito. Ahora puedes disfrutar de
					todas las funciones de Earthbnb.
				</p>
				<RouterLink to="/login" class="btn btn-dark w-100 mt-3"
					>Iniciar Sesión</RouterLink
				>
			</div>

			<div v-if="status === 'error'">
				<div class="mb-3">
					<i
						class="bi bi-x-circle-fill text-danger"
						style="font-size: 4rem"
					></i>
				</div>
				<h4 class="fw-bold">Error de Verificación</h4>
				<p class="text-danger mb-4">{{ errorMessage }}</p>

				<div class="d-grid gap-2">
					<RouterLink to="/login" class="btn btn-dark"
						>Volver al Login</RouterLink
					>
					<RouterLink to="/register" class="btn btn-outline-secondary"
						>Crear una nueva cuenta</RouterLink
					>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.card {
	border: none;
}
</style>
