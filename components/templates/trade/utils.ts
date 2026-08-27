/** Converts a display phone number like "0406 398 769" into a tel: href. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function currentYear(): number {
  return new Date().getFullYear();
}
