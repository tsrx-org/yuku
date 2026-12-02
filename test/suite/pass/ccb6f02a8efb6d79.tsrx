declare function Box(props: { fn: <T extends () => void>(x: T) => T }): any;
export const node = <Box fn={<T extends () => void,>(x: T) => x} />;