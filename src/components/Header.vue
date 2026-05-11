<script setup>
import {useAuthStore} from '@/stores/auth';

const auth = useAuthStore();
</script>

<template>
	<header>
		<nav class="navbar navbar-expand-sm navbar-dark border-bottom bg-dark mb-0">
			<div class="container-fluid">
				<RouterLink to="/" class="navbar-brand d-flex align-items-center gap-2">
					<img
						src="../assets/logo.png"
						alt="Logo"
						height="40"
						class="d-inline-block align-text-top"
					/>
					<span class="fs-4 fw-medium font-primary text-white">Earthbnb</span>
				</RouterLink>

				<button
					type="button"
					class="navbar-toggler"
					data-bs-toggle="collapse"
					data-bs-target="#navbarSupportedContent"
				>
					<span class="navbar-toggler-icon"></span>
				</button>

				<div
					class="collapse navbar-collapse justify-content-between"
					id="navbarSupportedContent"
				>
					<ul class="navbar-nav ms-auto align-items-center gap-3">
						<template v-if="auth.isAuthenticated">
							<template v-if="auth.isGuest">
								<!-- Guest -->
								<li class="nav-item">
									<RouterLink to="/" class="nav-link text-white font-secundary"
										>Home</RouterLink
									>
								</li>
								<li class="nav-item">
									<RouterLink
										to="/my-bookings"
										class="nav-link text-white font-secundary"
										>Mis Reservas</RouterLink
									>
								</li>
							</template>
							<!-- Host -->
							<template v-if="auth.isHost">
								<li class="nav-item">
									<RouterLink
										to="/manage-properties"
										class="nav-link text-white font-secundary"
										>Gestionar Propiedades</RouterLink
									>
								</li>
							</template>
							<!-- Global - Autenticado -->
							<li class="nav-item">
								<RouterLink
									to="/notifications"
									class="nav-link text-white d-flex align-items-center"
								>
									<i class="bi bi-bell fs-5"></i>
								</RouterLink>
							</li>
							<li class="nav-item">
								<RouterLink
									to="/profile"
									class="nav-link text-white font-secundary d-flex align-items-center gap-2"
								>
									<img
										:src="
											auth.user?.profilePhotoUrl ||
											'https://via.placeholder.com/30'
										"
										alt="Perfil"
										class="rounded-circle"
										style="width: 30px; height: 30px; object-fit: cover"
									/>
									{{ auth.user?.fullName }}
								</RouterLink>
							</li>
						</template>
					</ul>
				</div>
			</div>
		</nav>
	</header>
</template>

<style scoped></style>
