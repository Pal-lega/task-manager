export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: DailyQuote[] = [
  {
    text: 'Small, unhurried steps taken every morning quietly build the work you are proud of.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'Focus is a matter of deciding what things you are not going to do today.',
    author: 'John Carmack',
  },
  {
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
  },
  {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    author: 'John Maeda',
  },
  {
    text: 'You do not rise to the level of your goals. You fall to the level of your systems.',
    author: 'James Clear',
  },
  {
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
  },
  {
    text: 'Calmness of mind is one of the beautiful jewels of wisdom.',
    author: 'James Allen',
  },
  {
    text: 'Order your day before your day orders you.',
    author: 'Seneca',
  },
];

export function getQuoteOfTheDay(offset = 0): DailyQuote {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const index = (dayOfYear + offset) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}
