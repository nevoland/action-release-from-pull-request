import type { Channel } from "../types.ts";

/**
 * Prerelease channels, from the lowest to the highest version precedence.
 */
export const CHANNEL_LIST: Channel[] = ["alpha", "beta", "rc"];
