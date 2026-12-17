import tokensJson from "./tokens.json";

export const tokens = tokensJson;
export type Tokens = typeof tokensJson;
export {
  DESIGN_SYSTEMS,
  getDesignSystem,
  type DesignSystemId,
  type DesignSystemSpec,
} from "./design-systems";

/** CSS custom properties generated from tokens (single source of truth bridge). */
export function tokensToCssVariables(): string {
  const lines: string[] = [":root {"];
  const flatten = (obj: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(obj)) {
      const name = `--is-${prefix}-${key}`;
      if (typeof value === "object" && value !== null) {
        flatten(value as Record<string, unknown>, `${prefix}-${key}`);
      } else {
        lines.push(`  ${name}: ${String(value)};`);
      }
    }
  };
  flatten(tokens as Record<string, unknown>, "");
  lines.push("}");
  return lines.join("\n");
}
