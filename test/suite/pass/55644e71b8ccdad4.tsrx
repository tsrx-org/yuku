class B {
	#m(): void;
	#m(a?: number) {}
	n() {
		return this.#m();
	}
}