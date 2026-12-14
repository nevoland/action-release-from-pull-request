/**
 * Computes the version of the next preview of a pull request, such as `0.0.0-pr.12.3`. It predicts no release, so other merges never make it misleading.
 *
 * @param number The number of the pull request.
 * @param versions The versions of the package already published.
 * @returns The preview version, numbered one more than the highest preview of the pull request.
 */
export function previewVersion(number: number, versions: string[]): string {
  const prefix = `0.0.0-pr.${number}.`;
  const count = versions
    .filter((version) => version.startsWith(prefix))
    .map((version) => Number(version.slice(prefix.length)))
    .filter((index) => Number.isInteger(index))
    .reduce((highest, index) => Math.max(highest, index), 0);
  return `${prefix}${count + 1}`;
}
