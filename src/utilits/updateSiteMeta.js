// One brand for the whole site: every route - the public pages and the admin
// pages after login - shows the Parv tab title and favicon.
// /parv-favicon.png lives in the project's public/ folder.
const FAVICON = "/parv-favicon.png";
const TITLE = "Parv";

// The argument is ignored; kept so existing callers
// (updateSiteMeta(isPrivate) in App.jsx) keep working unchanged.
export const updateSiteMeta = () => {
  document.title = TITLE;

  let favicon = document.querySelector('link[rel="icon"]');

  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }

  favicon.type = "image/png";
  favicon.href = FAVICON;
};