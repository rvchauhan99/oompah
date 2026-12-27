/* The only file that talks to a game portal or ad SDK. This one does nothing: it is for sites without ads.
 * Portals get their own version from platforms/, swapped in by tools/build.sh. */
window.BandPlatform = {
  init() {},             // receives { pause, resume, mute } from the game
  gameplayStart() {},
  gameplayStop() {},
  celebrate() {},
  fail() {},
  ads: () => false,      // true when ads can be offered
  breakAd: async () => false, // an ad between levels
  rewardAd: async () => false,  // an ad the player chose; true earns the reward
  shareSheet: true,      // false where a phone's own share sheet is not welcome
};
