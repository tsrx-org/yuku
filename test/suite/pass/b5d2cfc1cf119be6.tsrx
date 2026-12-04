function A({ user }) @{
	<>
		<p>@{const name = user.name; <b>{name}</b>}</p>
		<p>@{log(user); user.name}</p>
		<p>@{const name = user.name}</p>
		<p>@{if (user) log(user)}</p>
		<p>@{ }</p>
		<p>{`@${user.name}`}</p>
		<p>&#64;{user.name}</p>
	</>
}