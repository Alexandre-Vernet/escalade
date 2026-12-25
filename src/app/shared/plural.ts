/** « 1 voie », « 3 voies » : le pluriel dès 2 (le 0 reste au singulier, comme en français). */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}
