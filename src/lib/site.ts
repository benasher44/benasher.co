// Single source of truth for site identity, used by layouts, components,
// feed, sitemap, and astro.config.
export const SITE_URL = 'https://benasher.co';
export const SITE_NAME = 'Ben Asher';
export const SITE_AUTHOR = 'Ben Asher';
export const SITE_DESCRIPTION = "Ben Asher's personal website and blog";
export const OG_IMAGE = `${SITE_URL}/img/og.png`;
// social cards are 1.91:1; the previous 1000x1000 square was cropped by every
// platform that previews a link
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const MASTODON_URL = 'https://mastodon.social/@benasher44';
export const MASTODON_HANDLE = '@benasher44@mastodon.social';
export const REPO_URL = 'https://github.com/benasher44/benasher.co';
