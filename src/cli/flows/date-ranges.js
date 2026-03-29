/**
 * Set a date instance to the beginning of its day.
 *
 * @param {Date} date
 * @returns {Date}
 */
function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/**
 * Set a date instance to the end of its day.
 *
 * @param {Date} date
 * @returns {Date}
 */
function endOfDay(date) {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}

/**
 * Convert a date into an ISO string.
 *
 * @param {Date} date
 * @returns {string}
 */
function toIso(date) {
  return date.toISOString();
}

/**
 * Build a date range from a preset menu choice.
 *
 * @param {string} preset
 * @returns {{ label: string, createdAtGte?: string, createdAtLte?: string }}
 */
function createDateRangeFromPreset(preset) {
  const now = new Date();

  if (preset === "today") {
    return {
      label: "today",
      createdAtGte: toIso(startOfDay(now)),
      createdAtLte: toIso(endOfDay(now)),
    };
  }

  if (preset === "last-7-days") {
    return {
      label: "last 7 days",
      createdAtGte: toIso(startOfDay(new Date(now.getTime() - 6 * 86400000))),
      createdAtLte: toIso(endOfDay(now)),
    };
  }

  if (preset === "last-30-days") {
    return {
      label: "last 30 days",
      createdAtGte: toIso(startOfDay(new Date(now.getTime() - 29 * 86400000))),
      createdAtLte: toIso(endOfDay(now)),
    };
  }

  if (preset === "this-month") {
    return {
      label: "this month",
      createdAtGte: toIso(startOfDay(new Date(now.getFullYear(), now.getMonth(), 1))),
      createdAtLte: toIso(endOfDay(now)),
    };
  }

  if (preset === "previous-month") {
    return {
      label: "previous month",
      createdAtGte: toIso(startOfDay(new Date(now.getFullYear(), now.getMonth() - 1, 1))),
      createdAtLte: toIso(endOfDay(new Date(now.getFullYear(), now.getMonth(), 0))),
    };
  }

  return { label: "all time", createdAtGte: undefined, createdAtLte: undefined };
}

/**
 * Build a date range from a relative number of days.
 *
 * @param {number} days
 * @returns {{ label: string, createdAtGte: string, createdAtLte: string }}
 */
function createDateRangeFromDays(days) {
  const now = new Date();
  const safeDays = Math.max(1, days);

  return {
    label: `last ${safeDays} days`,
    createdAtGte: toIso(startOfDay(new Date(now.getTime() - (safeDays - 1) * 86400000))),
    createdAtLte: toIso(endOfDay(now)),
  };
}

export { createDateRangeFromDays, createDateRangeFromPreset };
