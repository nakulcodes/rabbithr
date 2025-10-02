export const REFERRAL_CONSTANTS = {
  /**
   * Points awarded per successful patient referral
   * This value is configurable and can be updated as needed
   */
  POINTS_PER_REFERRAL: 100,

  /**
   * Maximum number of search results to return for referrer selection
   */
  SEARCH_LIMIT: 10,

  /**
   * Minimum search query length for patient search
   */
  MIN_SEARCH_LENGTH: 2,

  /**
   * Maximum search query length for patient search
   */
  MAX_SEARCH_LENGTH: 100,
} as const;
