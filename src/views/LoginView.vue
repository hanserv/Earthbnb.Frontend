<script setup>
import {ref} from 'vue';
import Header from '@/components/Header.vue';
import {useAuthStore} from '@/stores/auth';
import {useRouter} from 'vue-router';
import {useToast} from 'vue-toastification';
import {accountService} from '@/api/accountService';

const router = useRouter();
const auth = useAuthStore();

const toast = useToast();

const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');
const resending = ref(false);
const showResendButton = ref(false); // Controla la visibilidad del boton de reenviar confirmacion

// Handlers
const handleLogin = async () => {
	if (!email.value || !password.value) return;

	loading.value = true;
	errorMessage.value = '';

	try {
		const {data} = await accountService.login({
			email: email.value,
			password: password.value,
		});

		// Guardamos en el store, esto actualiza localStorage auto
		auth.setSession(data);

		// Redigir al home
		router.push({name: 'home'});
		toast.success('Has iniciado sesion, bienvenido.');
	} catch (error) {
		console.error('Login Error:', error);

		if (error.response && error.response.data) {
			const data = error.response.data;
			const detail = data.detail || '';

			// Detectamos si el mensaje indica cuenta no activa
			if (detail.includes('no esta activa')) {
				showResendButton.value = true;
			}

			if (data.errors && data.errors.length > 0) {
				errorMessage.value = data.errors[0]; // Mostramos el primer error de la lista que envia el backend
			}

			// Si no hay lista, usamos el detail general
			else if (data.detail) {
				errorMessage.value = data.detail;
			} else {
				errorMessage.value = 'Ocurrio un error inesperado.';
			}
		}
	} finally {
		loading.value = false;
	}
};

const handleResendEmail = async () => {
	resending.value = true;
	try {
		const {data} = await accountService.resendVerificationEmail(email.value);
		toast.info(data.message || 'Correo de verificación reenviado.');
		showResendButton.value = false; // Ocultamos el boton tras completar
	} catch (error) {
		toast.error('No se pudo reenviar el correo.');
	} finally {
		resending.value = false;
	}
};
</script>

<template>
	<div class="d-flex justify-content-center align-items-center vh-100 bg-light">
		<div class="card shadow-sm p-4" style="width: 400px; border-radius: 12px">
			<h4 class="fw-bold mb-1">Earthbnb | Account</h4>
			<p class="text-muted mb-4">Ingrese a nuestra aplicación</p>

			<div
				v-if="errorMessage"
				class="alert alert-danger p-2 small border-0 mb-3"
			>
				<div class="d-flex flex-column gap-2">
					<span>{{ errorMessage }}</span>
					<button
						v-if="showResendButton"
						@click="handleResendEmail"
						class="btn btn-sm btn-outline-danger border-0 text-decoration-underline p-0 w-fit-content text-start"
						:disabled="resending"
					>
						{{
							resending ? 'Reenviando...' : 'Reenviar correo de verificación'
						}}
					</button>
				</div>
			</div>

			<form @submit.prevent="handleLogin">
				<div class="mb-3">
					<label class="form-label">Correo</label>
					<input
						v-model="email"
						type="email"
						class="form-control"
						placeholder="mail@ejemplo.com"
						required
					/>
				</div>

				<div class="mb-3">
					<label class="form-label">Contraseña</label>
					<input
						v-model="password"
						type="password"
						class="form-control"
						placeholder="Contraseña"
						required
					/>
				</div>

				<button
					type="submit"
					class="btn btn-dark w-100 mb-3"
					:disabled="loading"
				>
					{{ loading ? 'Iniciando...' : 'Ingresar' }}
				</button>
			</form>

			<p class="text-center text-muted mb-0">
				¿No tienes cuenta?
				<RouterLink to="/register" class="fw-semibold text-dark"
					>Crea una</RouterLink
				>
			</p>
		</div>
	</div>
</template>

<style scoped>
.card {
	border: none;
}
.w-fit-content {
	width: fit-content;
}
</style>
