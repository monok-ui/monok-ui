/** Whether a drag carries files, and not text or a link. */
export const dragsFiles = (data: DataTransfer | null): boolean => Boolean(data && Array.from(data.types).includes('Files'));

/**
 * The files of a paste. Word processors and spreadsheets put a picture of the text next to the text:
 * there the text is meant, so this gives none.
 */
export function pastedFiles(data: DataTransfer | null): File[] {
  const files = Array.from(data?.files ?? []);
  const picture = files.length === 1 && files[0]!.type.startsWith('image/');
  if (!data || !picture) return files;
  const hasText = data.getData('text/plain').trim() !== '';
  const html = data.getData('text/html');
  return hasText && html.trim() !== '' && !/<img\b/i.test(html) ? [] : files;
}
