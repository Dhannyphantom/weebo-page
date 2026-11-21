/**
 * Tiny external store for the in-page Terms / Privacy sheets.
 * The URL hash (#terms, #privacy) stays in sync so the sheets can be linked and shared.
 */
export type LegalId = "terms" | "privacy";

let current: LegalId | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const getLegal = () => current;
export const subscribeLegal = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

export const openLegal = (id: LegalId) => {
  if (current === id) return;
  current = id;
  history.replaceState(null, "", "#" + id);
  emit();
};

export const closeLegal = () => {
  if (!current) return;
  current = null;
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  emit();
};

/** Opens a sheet from the current URL hash, if it names one. */
export const syncLegalFromHash = () => {
  const h = location.hash.slice(1);
  if (h === "terms" || h === "privacy") {
    if (current !== h) {
      current = h;
      emit();
    }
  } else if (current) {
    current = null;
    emit();
  }
};
