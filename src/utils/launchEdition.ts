/** The limited Swedish and English part of the game, used until both languages are finished. */
export const LAUNCH_PATH = "/dela/svenska/engelska";
const FROM = "sv-en";

export const isLaunchPath = (pathname: string) => pathname.replace(/\/$/, "") === LAUNCH_PATH;

/** The address for players. Everything there is Swedish and English; the other languages say that they are coming. */
const PLAYER_HOST = "bkse.pages.dev";
export const isPlayerHost = (hostname: string) => hostname === PLAYER_HOST;

/** Whether only Swedish and English may be chosen here. */
export const isLaunchEdition = ({ hostname, pathname }: { hostname: string; pathname: string }) => isPlayerHost(hostname) || isLaunchPath(pathname);

/** Teacher mode link that remembers when it was opened from the limited part. */
export const teacherPath = (language: string, launchEdition = false) =>
  `/larare?lang=${language}${launchEdition ? `&from=${FROM}` : ""}`;

/** Where teacher mode returns. Only the known value is accepted, never an address from the URL. */
export const teacherReturnPath = (language: string, search: string) =>
  `${new URLSearchParams(search).get("from") === FROM ? LAUNCH_PATH : "/"}?lang=${language}`;

/** Teacher mode for players, or opened from the limited part: only Swedish and English. */
export const isLaunchTeacher = ({ hostname, search }: { hostname: string; search: string }) =>
  isPlayerHost(hostname) || new URLSearchParams(search).get("from") === FROM;
