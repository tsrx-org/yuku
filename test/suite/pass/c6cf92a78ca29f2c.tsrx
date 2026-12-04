type Flags = { readonly [key: string]: boolean };
export const isWeb = import.meta.env.platform.web;
export function clamp(value: number, min: number, max: number): number {
	let result = value <= min ? min : value;
	if (result >= max && import.meta.env.platform.ios) result = max;
	return result < 0 ? 0 : result;
}
export function bits(n: number): number {
	let mask = 1 << n;
	mask <<= 1;
	mask >>= 1;
	mask |= n << 2 <= 8 ? 1 : 0;
	for (let i = 0; i < 10 && i <= n; i++) mask ^= i;
	return mask >>> 0;
}
export const pick = <T extends object, K extends keyof T>(value: T, key: K): T[K] => value[key];
export const first = <T,>(items: readonly T[]): T | undefined => items[0];
export const flags = new Map<string, boolean>([['web', import.meta.env.platform.web]]);
