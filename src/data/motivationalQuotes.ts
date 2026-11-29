export interface MotivationalQuote {
  id: number;
  quote: string;
  author: string;
  category: 'Vision' | 'Discipline' | 'Learning' | 'Leadership' | 'Project';
}

export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  // Vision, Ambition & Innovation
  { id: 1, quote: "The secret of getting ahead is getting started.", author: "Mark Twain", category: "Vision" },
  { id: 2, quote: "Stay hungry. Stay foolish.", author: "Steve Jobs", category: "Vision" },
  { id: 3, quote: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs", category: "Vision" },
  { id: 4, quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", category: "Vision" },
  { id: 5, quote: "It always seems impossible until it's done.", author: "Nelson Mandela", category: "Vision" },
  { id: 6, quote: "The best way to predict the future is to invent it.", author: "Alan Kay", category: "Vision" },
  { id: 7, quote: "Dream big and dare to fail.", author: "Norman Vaughan", category: "Vision" },
  { id: 8, quote: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh", category: "Vision" },
  { id: 9, quote: "Ideas are easy. Implementation is hard.", author: "Guy Kawasaki", category: "Vision" },
  { id: 10, quote: "Well done is better than well said.", author: "Benjamin Franklin", category: "Vision" },

  // Discipline, Hard Work & Execution
  { id: 11, quote: "Genius is one percent inspiration and ninety-nine percent perspiration.", author: "Thomas Edison", category: "Discipline" },
  { id: 12, quote: "Without hard work, nothing grows but weeds.", author: "Gordon B. Hinckley", category: "Discipline" },
  { id: 13, quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", category: "Discipline" },
  { id: 14, quote: "Great things are not done by impulse, but by a series of small things brought together.", author: "Vincent van Gogh", category: "Discipline" },
  { id: 15, quote: "The only place where success comes before work is in the dictionary.", author: "Vidal Sassoon", category: "Discipline" },
  { id: 16, quote: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt", category: "Discipline" },
  { id: 17, quote: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky", category: "Discipline" },
  { id: 18, quote: "Action is the foundational key to all success.", author: "Pablo Picasso", category: "Discipline" },
  { id: 19, quote: "Perseverance is not a long race; it is many short races one after the other.", author: "Walter Elliot", category: "Discipline" },
  { id: 20, quote: "Either you run the day or the day runs you.", author: "Jim Rohn", category: "Discipline" },

  // Learning, Technology & Growth
  { id: 21, quote: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi", category: "Learning" },
  { id: 22, quote: "Anyone who has never made a mistake has never tried anything new.", author: "Albert Einstein", category: "Learning" },
  { id: 23, quote: "The beautiful thing about learning is that nobody can take it away from you.", author: "B.B. King", category: "Learning" },
  { id: 24, quote: "Once you stop learning, you start dying.", author: "Albert Einstein", category: "Learning" },
  { id: 25, quote: "Failure is simply the opportunity to begin again, this time more intelligently.", author: "Henry Ford", category: "Learning" },
  { id: 26, quote: "The expert in anything was once a beginner.", author: "Helen Hayes", category: "Learning" },
  { id: 27, quote: "It is not that I'm so smart, but I stay with problems longer.", author: "Albert Einstein", category: "Learning" },
  { id: 28, quote: "Develop a passion for learning. If you do, you will never cease to grow.", author: "Anthony J. D'Angelo", category: "Learning" },
  { id: 29, quote: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein", category: "Learning" },
  { id: 30, quote: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Learning" },

  // Leadership, Responsibility & Business Success
  { id: 31, quote: "The function of leadership is to produce more leaders, not more followers.", author: "Ralph Nader", category: "Leadership" },
  { id: 32, quote: "Management is doing things right; leadership is doing the right things.", author: "Peter Drucker", category: "Leadership" },
  { id: 33, quote: "Quality means doing it right when no one is looking.", author: "Henry Ford", category: "Leadership" },
  { id: 34, quote: "Great things in business are never done by one person. They're done by a team of people.", author: "Steve Jobs", category: "Leadership" },
  { id: 35, quote: "Coming together is a beginning; keeping together is progress; working together is success.", author: "Henry Ford", category: "Leadership" },
  { id: 36, quote: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau", category: "Leadership" },
  { id: 37, quote: "The way to get started is to quit talking and begin doing.", author: "Walt Disney", category: "Leadership" },
  { id: 38, quote: "Efficiency is doing better what is already being done.", author: "Peter Drucker", category: "Leadership" },
  { id: 39, quote: "A leader is one who knows the way, goes the way, and shows the way.", author: "John C. Maxwell", category: "Leadership" },
  { id: 40, quote: "Great leaders are willing to sacrifice their own personal interests for the good of the team.", author: "John C. Maxwell", category: "Leadership" },

  // Original Project-Focused Quotes
  { id: 41, quote: "Turn data into decisions, and decisions into achievements.", author: "ChatGPT Original", category: "Project" },
  { id: 42, quote: "Don't just build a dashboard; build a culture of accountability.", author: "ChatGPT Original", category: "Project" },
  { id: 43, quote: "Every line of code is a step toward your vision.", author: "ChatGPT Original", category: "Project" },
  { id: 44, quote: "Make performance visible, responsibility clear, and growth measurable.", author: "ChatGPT Original", category: "Project" },
  { id: 45, quote: "Build something that makes your team's success impossible to overlook.", author: "ChatGPT Original", category: "Project" },
  { id: 46, quote: "A red indicator is not a failure; it is an opportunity to rise.", author: "ChatGPT Original", category: "Project" },
  { id: 48, quote: "Your first version doesn't need to be perfect; it needs to be real.", author: "ChatGPT Original", category: "Project" },
  { id: 49, quote: "Technology is your instrument; your vision is your masterpiece.", author: "ChatGPT Original", category: "Project" },
  { id: 50, quote: "Today you build a website. Tomorrow you build a legacy.", author: "ChatGPT Original", category: "Project" }
];
