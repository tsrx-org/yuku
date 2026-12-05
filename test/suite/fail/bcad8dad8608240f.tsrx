declare global { var { a, b: [c] }: { a: 1; b: [2] }; }
export { a, c };