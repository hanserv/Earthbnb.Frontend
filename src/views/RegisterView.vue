<script setup>
import {ref} from 'vue';
import {useRouter} from 'vue-router';
import {accountService} from '@/api/accountService';

const firstName = ref('');
const lastName = ref('');
const email = ref('');
const password = ref('');
const profilePhoto = ref(null);

// Estado de la UI
const loading = ref(false);
const errorMessage = ref('');
const isRegistered = ref(false); // Para mostrar el mensaje del correo

const handleFileChange = (e) => {
	profilePhoto.value = e.target.files[0];
};

const handleRegister = async () => {
	loading.value = true;
	errorMessage.value = '';

	// Creamos el FormData para el [FromForm] del backend
	const formData = new FormData();
	formData.append('FirstName', firstName.value);
	formData.append('LastName', lastName.value);
	formData.append('Email', email.value);
	formData.append('Password', password.value);

	if (profilePhoto.value) {
		formData.append('ProfilePhoto', profilePhoto.value);
	}

	try {
		await accountService.register(formData);

		// Si llegamos aqui, el registro fue exitoso
		isRegistered.value = true;
	} catch (error) {
		console.error('Login Error:', error);

		if (error.response && error.response.data) {
			const data = error.response.data;

			if (data.errors && typeof data.errors === 'object') {
				// Convertimos el objeto en una lista de mensajes
				// ej data.errors['Email'] => ["The Email field is required."]
				const errorMessages = Object.values(data.errors).flat();
				errorMessage.value = errorMessages[0]; // Tomamos el primero
			} else if (data.detail) {
				errorMessage.value = data.detail;
			} else {
				errorMessage.value = 'Ocurrió un error inesperado.';
			}
		} else {
			errorMessage.value = 'No hay conexion con el servidor.';
		}
	} finally {
		loading.value = false;
	}
};
</script>

<template>
	<div class="d-flex justify-content-center align-items-center vh-100 bg-light">
		<div class="card shadow-sm p-4" style="width: 400px; border-radius: 12px">
			<div v-if="isRegistered" class="text-center">
				<div class="mb-3">
					<i
						class="bi bi-envelope-check text-success"
						style="font-size: 3rem"
					></i>
				</div>
				<h4 class="fw-bold">¡Casi listo!</h4>
				<p class="text-muted">
					Hemos enviado un enlace de verificación a <strong>{{ email }}</strong
					>. Por favor, confirma tu cuenta para poder iniciar sesión.
				</p>
				<RouterLink to="/login" class="btn btn-dark w-100"
					>Ir al Login</RouterLink
				>
			</div>

			<div v-else>
				<h4 class="fw-bold mb-1">Earthbnb | Register</h4>
				<p class="text-muted mb-4">Crea tu cuenta</p>

				<div v-if="errorMessage" class="alert alert-danger p-2 small">
					{{ errorMessage }}
				</div>

				<form @submit.prevent="handleRegister">
					<div class="row">
						<div class="col-6 mb-3">
							<label class="form-label">Nombre</label>
							<input
								v-model="firstName"
								type="text"
								class="form-control"
								placeholder="Nombre"
								required
							/>
						</div>
						<div class="col-6 mb-3">
							<label class="form-label">Apellido</label>
							<input
								v-model="lastName"
								type="text"
								class="form-control"
								placeholder="Apellido"
								required
							/>
						</div>
					</div>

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

					<div class="mb-3">
						<label class="form-label">Foto de perfil</label>
						<input
							type="file"
							class="form-control"
							@change="handleFileChange"
							accept="image/*"
						/>
					</div>

					<button
						type="submit"
						class="btn btn-dark w-100 mb-3"
						:disabled="loading"
					>
						{{ loading ? 'Creando cuenta...' : 'Registrarse' }}
					</button>
				</form>

				<p class="text-center text-muted mb-0">
					¿Ya tienes cuenta?
					<RouterLink to="/login" class="fw-semibold text-dark"
						>Inicia sesión</RouterLink
					>
				</p>
			</div>
		</div>
	</div>
</template>

<style scoped>
.card {
	border: none;
}
</style>
