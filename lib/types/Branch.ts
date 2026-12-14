import type { Channel } from "./Channel.ts";

/**
 * Branch that releases versions.
 */
export type Branch = {
  /**
   * npm dist-tag of the versions released from the branch.
   */
  distTag: string;
  /**
   * Major version that a maintenance or prerelease branch is limited to.
   */
  major?: number;
  /**
   * Minor version that a maintenance or prerelease branch is limited to.
   */
  minor?: number;
  /**
   * Name of the branch.
   */
  name: string;
  /**
   * Version that a prerelease branch prepares, and its channel.
   */
  prerelease?: { channel: Channel; version: string };
};
