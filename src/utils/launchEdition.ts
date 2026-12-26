/** The limited Swedish and English part of the game, used until both languages are finished. */
export const LAUNCH_PATH = "/dela/svenska/engelska";
const FROM = "sv-en";

export const isLaunchPath = (pathname: string) => pathname.replace(/\/$/, "") === LAUNCH_PATH;

/** Teacher mode link that remembers when it was opened from the limited part. */
export const teacherPath = (language: string, launchEdition = false) =>
  `/larare?lang=${language}${launchEdition ? `&from=${FROM}` : ""}`;

/** Where teacher mode returns. Only the known value is accepted, never an address from the URL. */
export const teacherReturnPath = (language: string, search: string) =>
  `${new URLSearchParams(search).get("from") === FROM ? LAUNCH_PATH : "/"}?lang=${language}`;
