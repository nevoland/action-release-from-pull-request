/**
 * Escapes the data of a workflow command, such as the message of `::error::`, so that it stays on a single line of the log, since the runner reads each line as a new command.
 *
 * @param data The data of the command.
 * @returns The data, with its percent signs, carriage returns and line feeds escaped as the runner expects.
 */
export function escapeCommandData(data: string): string {
  return data
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
}
