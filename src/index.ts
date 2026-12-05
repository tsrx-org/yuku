import { tsrx } from "#core";
import {
  type Core,
  parse as parseYuku,
  print as printYuku,
  type Node,
  type ParseOptions,
  type PrintOptions,
  type PrintResult,
  type SourceFile,
} from "yuku";

export type * from "./ast";

/** The TSRX core, for Yuku APIs that take one, such as `new Project({ core })`. */
export const core: Core = tsrx;

/**
 * Parses TSRX into an ESTree program with TSRX's own nodes, and with `analyze`, its scopes,
 * bindings, references, imports, and exports.
 */
export function parse(
  source: string | Uint8Array,
  options: Omit<ParseOptions, "lang" | "core"> = {},
): SourceFile {
  return parseYuku(source, { preserveParens: false, ...options, core: tsrx });
}

/** Prints a TSRX file, or any node in one, back to source. */
export function print(
  target: SourceFile | Node,
  options: Omit<PrintOptions, "core"> = {},
): PrintResult {
  return printYuku(target, { ...options, core: tsrx });
}
