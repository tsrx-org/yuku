const t = <style>
	.a:global(.b c).d, .e:global(.f > g).h { color: red; }
	.k:global(.x, .y z).m { color: red; }
	.n:global(.x i, .y).o { color: red; }
	.p:global(.q r):global(.s > t).u { color: red; }
	.v:global(.w x):global(::before, .y).z { color: red; }
	.aa:global(.bb cc):global(.dd, ::after).ee { color: red; }
</style>;