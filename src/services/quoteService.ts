import { MOTIVATIONAL_QUOTES, MotivationalQuote } from '../data/motivationalQuotes';

const STORAGE_KEY_ORDER = 'aurametrics_quote_order';
const STORAGE_KEY_INDEX = 'aurametrics_quote_index';

// Fisher-Yates shuffle algorithm
function shuffleArray(array: number[]): number[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Retrieves the next non-repeating quote for the current cycle.
 * Guarantees all 50 quotes are shown in a randomized order before starting a new cycle.
 */
export function getDailyInspirationQuote(): MotivationalQuote {
  const total = MOTIVATIONAL_QUOTES.length; // 50 quotes
  const allIds = MOTIVATIONAL_QUOTES.map((q) => q.id);

  let currentOrder: number[] = [];
  let currentIndex = 0;

  try {
    const storedOrder = localStorage.getItem(STORAGE_KEY_ORDER);
    const storedIndex = localStorage.getItem(STORAGE_KEY_INDEX);

    if (storedOrder) {
      currentOrder = JSON.parse(storedOrder);
    }

    if (storedIndex !== null) {
      currentIndex = parseInt(storedIndex, 10);
    }
  } catch {
    // Fallback if localStorage is disabled or unavailable
  }

  // If order is not initialized or cycle is finished (>= 50), start a brand new randomized cycle
  if (!currentOrder || currentOrder.length !== total || currentIndex >= total) {
    currentOrder = shuffleArray(allIds);
    currentIndex = 0;
  }

  // Get current quote id
  const targetId = currentOrder[currentIndex];
  const selectedQuote = MOTIVATIONAL_QUOTES.find((q) => q.id === targetId) || MOTIVATIONAL_QUOTES[0];

  // Advance index for the next visit / refresh and save to localStorage
  try {
    localStorage.setItem(STORAGE_KEY_ORDER, JSON.stringify(currentOrder));
    localStorage.setItem(STORAGE_KEY_INDEX, (currentIndex + 1).toString());
  } catch {
    // Fallback silently
  }

  return selectedQuote;
}
