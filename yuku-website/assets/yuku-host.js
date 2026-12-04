// Loads @tsrx/yuku in this tab and times each call.
let modulePromise = null

export function ready() {
  modulePromise ??= import(
    new URL('./yuku-tsrx.js', import.meta.url)
  )
  return modulePromise
}

function countNodes(root) {
  let count = 0
  const stack = [root]
  while (stack.length > 0) {
    const value = stack.pop()
    if (value === null || typeof value !== 'object') continue
    if (Array.isArray(value)) {
      for (const item of value) stack.push(item)
      continue
    }
    if (typeof value.type !== 'string') continue
    count += 1
    for (const key in value) {
      if (key !== 'comments') stack.push(value[key])
    }
  }
  return count
}

export async function parse(source, options) {
  const yuku = await ready()
  const started = performance.now()
  const file = yuku.parse(source, options)
  const program = file.program
  const ms = performance.now() - started
  return { file, program, diagnostics: file.diagnostics, nodeCount: countNodes(program), ms }
}

export async function analyze(source, options) {
  const yuku = await ready()
  return yuku.parse(source, { ...options, analyze: true })
}

export async function print(file, options) {
  const yuku = await ready()
  return yuku.print(file, options)
}

export async function bindingFlags() {
  return (await ready()).BindingFlags
}
