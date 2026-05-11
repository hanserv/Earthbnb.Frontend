<script setup>
import {ref, onMounted, computed} from 'vue';
import {useRouter} from 'vue-router';
import {useAuthStore} from '@/stores/auth';
import {accountService} from '@/api/accountService';
import {useToast} from 'vue-toastification';

const auth = useAuthStore();
const router = useRouter();
const toast = useToast();

const user = ref(null);
const loading = ref(true);
const actionLoading = ref(false); // Estado para el boton de become host

const fetchUserData = async () => {
	try {
		const {data} = await accountService.getCurrentUser();
		user.value = data;
	} catch (error) {
		console.error('Error al obtener perfil: ', error);
	} finally {
		loading.value = false;
	}
};

const handleBecomeHost = async () => {
	actionLoading.value = true;
	try {
		const {data} = await accountService.becomeHost();

		// Actualizamos la sesion en Pinia con el nuevo token que incluye los roles actualizados
		auth.setSession(data);

		// Refrescamos los datos del usuario en la vista
		await fetchUserData();

		toast.success('¡Felicidades! Ahora eres Host.');
	} catch (error) {
		toast.error('No se pudo procesar la solicitud.');
	} finally {
		actionLoading.value = false;
	}
};

const handleLogout = () => {
	auth.logout();
	toast.success('Has cerrado sesion exitosamente.');
	router.push({name: 'login'});
};

// Verificamos si el usuario ya es Host
const isHost = computed(() => user.value?.roles.includes('Host'));

onMounted(() => {
	fetchUserData();
});
</script>

<template>
	<div class="container mt-5">
		<div v-if="loading" class="text-center mt-5">
			<div class="spinner-border text-dark" role="status"></div>
		</div>

		<div v-else-if="user" class="row justify-content-center">
			<div class="col-md-6">
				<div
					class="card shadow-sm border-0 p-4 mb-4"
					style="border-radius: 15px"
				>
					<div class="text-center mb-4">
						<img
							:src="user.profilePhotoUrl || 'https://via.placeholder.com/150'"
							alt="Foto de perfil"
							class="rounded-circle shadow-sm border"
							style="width: 120px; height: 120px; object-fit: cover"
						/>
						<h3 class="fw-bold mt-3 mb-1">{{ user.fullName }}</h3>
						<span
							class="badge bg-dark px-3 py-2 m-1"
							v-for="role in user.roles"
							:key="role"
						>
							{{ role }}
						</span>
					</div>

					<hr class="text-muted" />

					<div class="mt-3">
						<label class="text-muted small d-block">ID de Usuario</label>
						<p class="fw-medium">{{ user.id }}</p>

						<label class="text-muted small d-block">Correo Electrónico</label>
						<p class="fw-medium">{{ user.email }}</p>
					</div>
				</div>
			</div>

			<div class="col-md-4">
				<div class="card shadow-sm border-0 p-4" style="border-radius: 15px">
					<h5 class="fw-bold mb-4">Acciones</h5>

					<div class="d-grid gap-3">
						<button
							v-if="!isHost"
							@click="handleBecomeHost"
							class="btn btn-outline-dark py-2 d-flex align-items-center justify-content-center gap-2"
							:disabled="actionLoading"
						>
							<span
								v-if="actionLoading"
								class="spinner-border spinner-border-sm"
							></span>
							<i v-else class="bi bi-house-heart"></i>
							{{ actionLoading ? 'Procesando...' : 'Convertirse en Host' }}
						</button>

						<button
							@click="handleLogout"
							class="btn btn-danger py-2 d-flex align-items-center justify-content-center gap-2"
						>
							<i class="bi bi-box-arrow-right"></i>
							Cerrar Sesión
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.card {
	background-color: white;
}
.badge {
	font-size: 0.8rem;
	text-transform: uppercase;
	letter-spacing: 1px;
}
</style>
