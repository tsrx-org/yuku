declare function dec(...args: unknown[]): any;
declare const count: number;
declare const key: string;
@dec class Store {
	[ key ]() {}
}
export const checked = count satisfies number;
