/**
 * Daily AI limit, counted in the browser. It is a courtesy limit: the real cap
 * on spending is the prepaid fal.ai balance.
 *
 * To lift it in your own browser, run this in the console:
 *   localStorage.setItem("ecover:ai-unlimited", "1")
 */
const DAILY_LIMIT = 10;
const USAGE_KEY = "ecover:ai-usage";
const UNLIMITED_KEY = "ecover:ai-unlimited";

const today = () => new Date().toLocaleDateString("en-CA");

const usedToday = () => {
  try {
    const usage = JSON.parse(localStorage.getItem(USAGE_KEY) ?? "null");
    return usage?.day === today() ? Number(usage.count) || 0 : 0;
  } catch {
    return 0;
  }
};

/** Uses left today, or Infinity when the limit is lifted. */
export const aiUsesLeft = () => {
  try {
    if (localStorage.getItem(UNLIMITED_KEY)) return Infinity;
  } catch {
    // Storage is blocked: fall through to the regular limit.
  }
  return Math.max(0, DAILY_LIMIT - usedToday());
};

export const recordAiUse = () => {
  try {
    const usage = { day: today(), count: usedToday() + 1 };
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  } catch {
    // Storage is blocked: nothing to record.
  }
};
