/** Asks the author, through the browser, to confirm losing the texts they changed. */
export function confirmDiscardEdits(): boolean {
  return window.confirm(
    "Vos modifications seront perdues. Générer une nouvelle aventure ?",
  );
}
