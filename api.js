/**
 * api.js
 * -----------------------------------------------------------------------
 * Handles all communication with the live Hotel Search API.
 *
 * API docs : https://demohotelsapi.pythonanywhere.com/
 * Endpoint : https://demohotelsapi.pythonanywhere.com/hotels/
 *
 * Note: the API's own query-string filters (location, price, rating,
 * search, sort, pagination) do not actually filter server-side - the
 * endpoint always returns the full data set regardless of parameters.
 * Because of this, all filtering / sorting / searching in this project
 * is done client-side in app.js, using the full data set fetched once.
 *
 * The API also does not send CORS headers, so a direct browser fetch()
 * can be blocked. This module tries a direct connection first and
 * automatically falls back to a public CORS proxy if that fails.
 * -----------------------------------------------------------------------
 */

const HotelAPI = (function () {

  const BASE_URL = "https://demohotelsapi.pythonanywhere.com/hotels/";

  // Order of connection attempts: direct first, then proxies as fallback.
  const CONNECTION_STRATEGIES = [
    (url) => url,
    (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`
  ];

  /**
   * Fetches the full hotel list from the live API.
   * Tries a direct connection, then falls back to CORS proxies.
   *
   * @param {function(string):void} [onProgress] optional callback fired
   *        with a human-readable status message before each attempt.
   * @returns {Promise<Array>} array of hotel objects
   * @throws {Error} if every connection attempt fails
   */
  async function fetchAllHotels(onProgress) {
    let lastError = null;

    for (let i = 0; i < CONNECTION_STRATEGIES.length; i++) {
      const url = CONNECTION_STRATEGIES[i](BASE_URL);

      if (onProgress) {
        onProgress(
          i === 0
            ? "Connecting to Hotel Search API…"
            : `Direct connection blocked, retrying via proxy (${i}/${CONNECTION_STRATEGIES.length - 1})…`
        );
      }

      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`API responded with status ${response.status}`);
        }

        const json = await response.json();
        const hotels = json.data || [];

        if (!Array.isArray(hotels) || hotels.length === 0) {
          throw new Error("API returned no hotel data.");
        }

        return hotels;

      } catch (err) {
        console.warn(`Connection attempt ${i + 1} failed:`, err);
        lastError = err;
        // continue to next strategy
      }
    }

    throw lastError || new Error("Unable to reach the Hotel Search API.");
  }

  return { fetchAllHotels };

})();
