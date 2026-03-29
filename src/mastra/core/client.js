const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";

/**
 * Remove trailing slashes from a URL string.
 *
 * @param {string} value
 * @returns {string}
 */
function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

/**
 * Resolve the Dodo Payments API base URL from the environment.
 *
 * @returns {string}
 */
function getDodoBaseUrl() {
  if (process.env.DODO_PAYMENTS_BASE_URL) {
    return trimTrailingSlash(process.env.DODO_PAYMENTS_BASE_URL);
  }

  const environment = (process.env.DODO_PAYMENTS_ENVIRONMENT || "test").toLowerCase();
  return environment === "live" || environment === "production" ? LIVE_BASE_URL : TEST_BASE_URL;
}

/**
 * Read the Dodo Payments API key from the environment.
 *
 * @returns {string | undefined}
 */
function getApiKey() {
  return process.env.DODO_PAYMENTS_API_KEY;
}

/**
 * Build a URL query string from a plain object.
 *
 * @param {Record<string, unknown>} [params={}]
 * @returns {string}
 */
function buildQuery(params = {}) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    query.set(key, String(value));
  }

  return query.toString();
}

/**
 * Make a GET request to the Dodo Payments API.
 *
 * @param {string} path
 * @param {Record<string, unknown>} [params={}]
 * @param {AbortSignal} [abortSignal]
 * @returns {Promise<unknown>}
 */
async function dodoRequest(path, params = {}, abortSignal) {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error(
      "Missing DODO_PAYMENTS_API_KEY. Add it to your .env to enable Dodo Payments tools."
    );
  }

  const url = new URL(`${getDodoBaseUrl()}${path}`);
  const query = buildQuery(params);

  if (query) {
    url.search = query;
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    signal: abortSignal,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const details = typeof payload === "string" ? payload : JSON.stringify(payload);
    throw new Error(`Dodo Payments request failed (${response.status}): ${details}`);
  }

  return payload;
}

/**
 * Fetch a paginated Dodo resource and normalize item extraction.
 *
 * @param {string} path
 * @param {Record<string, unknown>} [params={}]
 * @param {AbortSignal} [abortSignal]
 * @returns {Promise<{ items: unknown[], raw: unknown }>}
 */
async function listDodoResource(path, params = {}, abortSignal) {
  const data = await dodoRequest(path, params, abortSignal);

  return {
    items: Array.isArray(data?.items) ? data.items : Array.isArray(data?.data) ? data.data : [],
    raw: data,
  };
}

/**
 * Fetch a customer by customer ID.
 *
 * @param {string} customerId
 * @param {AbortSignal} [abortSignal]
 * @returns {Promise<unknown>}
 */
function getCustomerById(customerId, abortSignal) {
  return dodoRequest(`/customers/${encodeURIComponent(customerId)}`, {}, abortSignal);
}

/**
 * Find the first customer that matches an email address.
 *
 * @param {string} email
 * @param {AbortSignal} [abortSignal]
 * @returns {Promise<unknown | null>}
 */
async function findCustomerByEmail(email, abortSignal) {
  const { items } = await listDodoResource(
    "/customers",
    { email, page_size: 10, page_number: 0 },
    abortSignal
  );

  return items[0] || null;
}

/**
 * Collect multiple pages from a Dodo list endpoint.
 *
 * @param {string} path
 * @param {Record<string, unknown>} [params={}]
 * @param {{ abortSignal?: AbortSignal, maxPages?: number, pageSize?: number }} [options={}]
 * @returns {Promise<unknown[]>}
 */
async function fetchAllPages(path, params = {}, options = {}) {
  const { abortSignal, maxPages = 5, pageSize = 100 } = options;
  const items = [];

  for (let pageNumber = 0; pageNumber < maxPages; pageNumber += 1) {
    const { items: pageItems } = await listDodoResource(
      path,
      { ...params, page_size: pageSize, page_number: pageNumber },
      abortSignal
    );

    items.push(...pageItems);

    if (pageItems.length < pageSize) {
      break;
    }
  }

  return items;
}

export {
  dodoRequest,
  fetchAllPages,
  findCustomerByEmail,
  getCustomerById,
  getDodoBaseUrl,
  listDodoResource,
};
