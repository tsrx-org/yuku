export async function App() @{
	const value = await load();
	<p>{value}</p>
}