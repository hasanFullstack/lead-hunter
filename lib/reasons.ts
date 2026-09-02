/**
 * Turns the semicolon-separated `audit.reasons` string from the Python
 * pipeline (see leads/audit.py) into plain-English copy for prospects.
 * Reasons that carry a dynamic suffix (a status code, a WordPress version,
 * a PageSpeed score) are matched by prefix; anything unrecognised is shown
 * as-is rather than dropped.
 */

interface ReasonRule {
  test: (reason: string) => boolean;
  explain: string;
}

const REASON_RULES: ReasonRule[] = [
  {
    test: (r) => r === "not mobile responsive (no viewport meta)",
    explain:
      "Doesn't adapt to phone screens. Visitors have to pinch and zoom, and most give up.",
  },
  {
    test: (r) => r.startsWith("PageSpeed mobile"),
    explain:
      "Slow to load on mobile data. Google ranks slow sites lower in local search.",
  },
  {
    test: (r) => r === "no HTTPS",
    explain: 'Chrome shows "Not secure" next to your address bar.',
  },
  {
    test: (r) => r === "invalid SSL certificate",
    explain:
      "Browsers show a full-page security warning before anyone reaches your site.",
  },
  {
    test: (r) => r.startsWith("copyright"),
    explain: "The footer year makes the business look closed or inactive.",
  },
  {
    test: (r) => r.startsWith("old WordPress"),
    explain:
      "Running an outdated version, which is the most common way small business sites get hacked.",
  },
  {
    test: (r) => r === "mixed content",
    explain: "Some parts load insecurely, which browsers flag or block.",
  },
  {
    test: (r) =>
      r.startsWith("unreachable") ||
      r.startsWith("page error") ||
      r.startsWith("server error"),
    explain: "The site didn't load at all when we checked.",
  },
  {
    test: (r) =>
      ["uses Flash", "uses framesets", "legacy HTML tags", "table-based layout", "legacy site builder"].some(
        (prefix) => r.startsWith(prefix)
      ),
    explain: "Built on technology that modern browsers no longer support well.",
  },
];

/** Plain-English explanation for one `; `-delimited reason, or the raw text if unmatched. */
export function explainReason(reason: string): string {
  const trimmed = reason.trim();
  return REASON_RULES.find((rule) => rule.test(trimmed))?.explain ?? trimmed;
}

/** Splits `audit.reasons` into individual reason strings. */
export function parseReasons(reasons: string | undefined): string[] {
  if (!reasons) return [];
  return reasons
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);
}
