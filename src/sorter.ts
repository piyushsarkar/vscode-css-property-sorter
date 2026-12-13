import cssDeclarationSorter from "css-declaration-sorter";
import postcss, { type Plugin } from "postcss";
import * as postcssLess from "postcss-less";
import * as postcssScss from "postcss-scss";

export type SortOrder = "alphabetical" | "concentric-css" | "smacss" | "frakto";
export type SortingStrategy = SortOrder | "manual";
type SortFunction = (propertyNameA: string, propertyNameB: string) => -1 | 0 | 1;

type Order = SortOrder | SortFunction | undefined;

export const getSortOrders = (
  strategy: SortingStrategy | undefined,
  manualOrder: string[] = [],
): Order[] => {
  if (!Array.isArray(manualOrder) || !manualOrder.length) {
    return strategy === "manual" ? [] : [strategy];
  }

  const ranks = new Map<string, number>();
  for (const name of manualOrder) {
    if (!ranks.has(name)) ranks.set(name, ranks.size);
  }

  // Keep the strategy's order for unlisted properties and repeated declarations.
  const pinFirst: SortFunction = (a, b) => {
    // Keep Sass assignments before their references.
    if (a.includes("$") || b.includes("$")) return 0;
    const left = ranks.get(a) ?? ranks.size;
    const right = ranks.get(b) ?? ranks.size;
    return left === right ? 0 : left < right ? -1 : 1;
  };

  // Move pinned variables out of the way first. Built-in strategies cannot
  // sort across unknown names. Restore the pins after the strategy runs.
  return strategy === "manual" ? [pinFirst] : [pinFirst, strategy, pinFirst];
};

export const getPostcssSyntax = (languageId?: string) => {
  switch (languageId) {
    case "scss":
    case "sass":
      return postcssScss;
    case "less":
      return postcssLess;
    default:
      return undefined;
  }
};

// A moved // comment can swallow the next declaration or a closing brace.
const protectLineComments = (newline: string): Plugin => ({
  postcssPlugin: "sortcss-line-comments",
  OnceExit(root) {
    root.walkComments((comment) => {
      if (!comment.raws.inline && !("inline" in comment && comment.inline)) return;
      const next = comment.next();
      if (next) {
        const before = next.raws.before ?? "";
        if (!before.includes("\n")) next.raws.before = newline + before;
      } else if (comment.parent && comment.parent.type !== "root") {
        const after = comment.parent.raws.after ?? "";
        if (!after.includes("\n")) comment.parent.raws.after = newline + after;
      }
    });
  },
});

export const sorter = async (
  text: string,
  order: Order | Order[],
  language: string | undefined,
  range?: { start: number; end: number },
) => {
  try {
    const syntax = getPostcssSyntax(language);
    const orders = Array.isArray(order) ? order : [order];
    if (!orders.length) return { output: text, originalOutput: text, range };
    const plugins = orders.map((pass) => cssDeclarationSorter({ order: pass }));
    if (syntax && text.includes("//")) {
      plugins.push(protectLineComments(text.includes("\r\n") ? "\r\n" : "\n"));
    }
    const { css } = await postcss(plugins).process(text, {
      from: undefined,
      syntax,
    });
    return {
      output: css,
      originalOutput: text,
      range,
    };
  } catch {
    /* unparsable css is expected while editing, so fall back to the untouched text */
    return {
      output: text,
      originalOutput: text,
      range,
    };
  }
};
