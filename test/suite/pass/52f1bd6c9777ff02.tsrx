class Base { get x() { return 1; } }
export class C extends Base {
	y = 2;
	m() {
		return <p>{this .y}{super .x}</p>;
	}
}
