import type { Story } from "inkjs/full";

export type InkCompilation =
  | { readonly ok: true; readonly story: Story }
  | { readonly ok: false; readonly errors: readonly string[] };

/** Compiles an Ink text. Returns the errors as a value instead of an exception. */
export interface InkCompiler {
  compile(source: string): Promise<InkCompilation>;
}

/**
 * Compiler of inkjs. The compiler is large: it is loaded on the first compilation
 * (dynamic import), so the page does not pay for it until the author exports or plays.
 */
export class InkjsCompiler implements InkCompiler {
  async compile(source: string): Promise<InkCompilation> {
    const { Compiler, CompilerOptions } = await import("inkjs/full");
    // countAllVisits: every knot keeps a visit count, which StoryExplorer reads (F8)
    const compiler = new Compiler(source, new CompilerOptions(null, [], true));
    try {
      const story = compiler.Compile();
      return compiler.errors.length > 0
        ? { ok: false, errors: compiler.errors }
        : { ok: true, story };
    } catch (error) {
      // inkjs throws on errors; their details are in compiler.errors
      const errors =
        compiler.errors.length > 0
          ? compiler.errors
          : [error instanceof Error ? error.message : String(error)];
      return { ok: false, errors };
    }
  }
}
