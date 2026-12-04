export const SITE_URL = "https://dontsleep.denpo.dev";
export const GITHUB_URL = "https://github.com/silverbullet-apps/dont-sleep";

/** Server route that counts the download and redirects to the DMG. */
export const DOWNLOAD_PATH = "/download";

/** GitHub redirects this to the newest release, so the site never hardcodes a version. */
export const RELEASE_DMG_URL = `${GITHUB_URL}/releases/latest/download/DontSleep-Installer.dmg`;
