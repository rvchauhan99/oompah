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
  /* Goes with a shared score. Only on our own page and on itch.io: other sites, also those that show our page in a frame, allow no links. */
  link: /(^|\.)itch\.(io|zone)$/.test(location.hostname) || (location.hostname === 'rvchauhan99.github.io' && window === window.top) ? 'https://rvchauhan99.github.io/oompah/' : '',
};
