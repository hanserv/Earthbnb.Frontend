<script setup>
import Header from './components/Header.vue';
import {useAuthStore} from './stores/auth';

const auth = useAuthStore();
</script>

<template>
	<Header v-if="auth.isAuthenticated" />
	<RouterView />
</template>

<style scoped></style>
