function Body({ user }) @{ user.name }
const Arrow = ({ user }) => @{ user.name };
class Card { render() @{ this.props } }
const value = @{ x };
function Returned() { return @{ x }; }
const attribute = <A title={@{ x }} />;
const argument = f(@{ x });
function Nested() @{
	@{ x }
}
function Directives({ c, items, k }) @{
	<>
		@if (c) { @{ c } }
		@for (const item of items) { @{ item } }
		@switch (k) { @case 1: { @{ k } } }
		@try { @{ c } } @catch (e) { @{ e } }
	</>
}