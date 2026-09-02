import type { DemoDocument } from "@/lib/types";
import { TradeTemplate } from "./trade/TradeTemplate";

/**
 * Maps a demo's `template` field to the component that renders it.
 * Add new templates here as they're built (e.g. "salon", "cafe").
 */
export const TEMPLATE_REGISTRY: Record<
  string,
  (props: { demo: DemoDocument; bare?: boolean }) => JSX.Element
> = {
  trade: TradeTemplate,
};

export function getTemplateComponent(templateName: string) {
  return TEMPLATE_REGISTRY[templateName] ?? TEMPLATE_REGISTRY.trade;
}
