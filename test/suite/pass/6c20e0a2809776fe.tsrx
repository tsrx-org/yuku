export class Store {
	value = 1;
}

export function double(n: number) {
	if (n > 1) {
		for (const x of [n]) {}
	}
	return n * 2;
}

export function App(props: { name: string }) {
	return <div class="greeting">{props.name}</div>;
}
