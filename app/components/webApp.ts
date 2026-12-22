// Where the Fundora web app lives (fundora-webapp), e.g. http://localhost:3000 locally or the app domain once it exists.
// NEXT_PUBLIC_ values are fixed at build time, so changing it needs a rebuild. Unset means "no web app yet": Log in then
// falls back to the app download modal, and the web app shows as "Coming Soon" wherever the site lists the platforms.
export const WEBAPP_URL = process.env.NEXT_PUBLIC_WEBAPP_URL?.trim().replace(/\/+$/, "") || null;

export const WEBAPP_SIGN_IN_URL = WEBAPP_URL ? `${WEBAPP_URL}/sign-in` : null;
