/**
 * @file Random utility functions not tied to any particular file
 * @date 2025-10-31
 * @author Bryan Gillis
 */

const ORCID_URL_BASE = "https://orcid.org/";

/**
 * Clamps a value between an allowed minimum and maximum
 * @param {number} x The value to be clamped
 * @param {number} min The minimum allowed value
 * @param {number} max The maximum allowed value
 * @returns {number} The clamped value
 */
export function clamp(x, min, max) {
  return Math.min(Math.max(x, min), max);
}

let webkitMode = null;

/**
 * Get whether or not a WebKit-based browser such as Safari is being used
 * @returns {boolean}
 */
export function getWebKitMode() {
  if (webkitMode === null) {
    if (typeof window.webkitConvertPointFromNodeToPage === 'function')
      webkitMode = true;
    else
      webkitMode = false;
  }
  return webkitMode;
}

/**
 * Convert a forename into initials, e.g. John -> "J.", "Ann Marie" -> "A.M."
 * @param {String} forename 
 * @returns {String}
 */
export function forenameToInitials(forename) {
  let initials = "";
  const forenameSegments = forename.split(/\s+/u);
  forenameSegments.forEach((s) => {
    initials += `${s[0].toUpperCase()}.`;
  });
  return initials;
}

/**
 * Capitalize a surname as best as we can guess how it should be, e.g. SMITH -> Smith, O'FLANNERY -> O'Flannery,
 * MACDONALD -> MacDonald, MACKENZIE -> Mackenzie
 * @param {String} surname The surname to try to capitalize
 * @returns {String}
 */
export function surnameToCapitalized(s) {
  // Start by making the string all lowercase except the first letter, which should be upper case
  s = s[0].toUpperCase() + s.slice(1).toLowerCase();

  // Check for prefixes which commonly indicate the letter afterwards will be capitalised, and do so
  if (s.match(/^(Mc|O')/ui) && s.length > 2) {
    // "Mc" and "O'" prefixes are almost universally followed by another capital letter, so capitalize whatever the
    // next letter is
    s = s.slice(0, 2) + s[2].toUpperCase() + s.slice(3);
  } else if (s.startsWith("Mac") && !s.startsWith("Mack") && s.length > 3) {
    // "Mac" is usually but not always followed a capital letter, e.g. "MacDonald" but not "Mackenzie". The best
    // rule here is to capitalize after "Mac" but not "Mack"
    s = s.slice(0, 3) + s[3].toUpperCase() + s.slice(4);
  }

  return s;
}

/**
 * Check how a string is formatted to see if it's an ORCID - if it matches an ORCID format, convert it to a URL,
 * otherwise leave it as entered
 * @param {String} s
 * @returns {String}
 */
export function formatORCIDUrl(s) {
  const orcIdMatch = s.match(/^(\d\d\d\d)-?(\d\d\d\d)-?(\d\d\d\d)-?(\d\d\d[\dX])$/);
  if (orcIdMatch)
    s = `${ORCID_URL_BASE}${orcIdMatch[1]}-${orcIdMatch[2]}-${orcIdMatch[3]}-${orcIdMatch[4]}`;
  return s;
}

/**
 * In cases where a URL for an asset needs to be used with JS code, we need to do a bit of work to ensure it's correct
 * both on the deployed site and in local test builds, as the deployed site has an extra segment in all URLs. This
 * function gets the qualified URL for the site in either case, to which you can add e.g. "static/fonts/Arial.ttf" to
 * get the absolute URL of an asset
 * @returns {String}
 */
export function getSiteUrl() {
  // Load fonts for the PDF renderer. We need to provide the absolute web address to them, so we figure that out
  // relative to the page URL
  let url = window.location.href, hash = window.location.hash, search = window.location.search;

  if (hash && url.endsWith(hash))
    url = url.slice(0, -hash.length);

  if (search && url.endsWith(search))
    url = url.slice(0, -search.length);

  // If the last segment of the URL contains a ., that implies it isn't a folder, so strip it from the URL
  let lastUrlSegment = url.split("/").at(-1);
  if (lastUrlSegment.includes(".")) {
    // We use a regex here to ensure we replace at the end of the URL and not anywhere else the string appears. This
    // shouldn't be an issue, but playing it safe here
    url = url.replace(new RegExp(lastUrlSegment.replaceAll(".", "\.") + "$"), "");
  }

  return url + "/";
}