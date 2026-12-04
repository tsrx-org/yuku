function Plain({ user }) {
	return <p>@{user.name}</p>;
}
function Template({ user }) @{
	<p>Hi @{user.name}!</p>
}
const fragment = <>@{user.name}</>;
const mail = <a>name@{domain}</a>;