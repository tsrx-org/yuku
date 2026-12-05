module server {
	export const value = 1;
}
import { value } from 'server';
function f() {
	if (import.meta.env.platform.web) {
		return value;
	}
	return 0;
}
