/**
 * Branch that releases versions.
 */
export type Branch = {
  /**
   * npm dist-tag of the versions released from the branch.
   */
  distTag: string;
  /**
   * Major version that a maintenance branch is limited to.
   */
  major?: number;
  /**
   * Minor version that a maintenance branch is limited to.
   */
  minor?: number;
  /**
   * Name of the branch.
   */
  name: string;
};
