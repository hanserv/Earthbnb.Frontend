import {useToast} from 'vue-toastification';
import {useRouter} from 'vue-router';

export function useApiError() {
	const toast = useToast();
	const router = useRouter();

	const handleError = (
		error,
		fallbackMessage = 'Ocurrio un error inesperado.',
	) => {
		if (!error.response) {
			toast.error('No hay conexion con el servidor. Intentalo más tarde.');
			return;
		}

		const {status, data} = error.response;

		if (status === 401) {
			toast.info('Tu sesion ha expirado. Por favor, inicia sesion de nuevo.');
			router.push({name: 'login'});
			return;
		}

		if (status === 403) {
			toast.error(
				data?.Message || 'No tienes permisos para realizar esta accion.',
			);
			return;
		}

		const errorMessage = data?.Message || data?.detail || fallbackMessage;

		toast.error(errorMessage);
	};

	return {handleError};
}
