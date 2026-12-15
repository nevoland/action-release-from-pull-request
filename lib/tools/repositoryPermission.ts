import { github } from "./github.ts";

/**
 * Reads the permission of an account on the repository of the workflow, with the GitHub API, which needs a token with push access.
 *
 * @param login The login of the account.
 * @returns A promise of the permission: `admin`, `write`, `read` or `none`, also `none` for an account that GitHub does not find, such as some bots.
 * @throws If the request fails for another reason.
 */
export async function repositoryPermission(login: string): Promise<string> {
  try {
    return (
      await github<{ permission: string }>(
        `/collaborators/${encodeURIComponent(login)}/permission`,
      )
    ).data.permission;
  } catch (error) {
    if ((error as { status?: unknown }).status === 404) {
      return "none";
    }
    throw error;
  }
}
