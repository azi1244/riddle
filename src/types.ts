export interface Riddle {
  id: string;
  question: string;
  answer: string; // The correct exact answer (e.g., "Pencil", "Dog")
  category: string; // e.g., 'animals', 'classroom', 'nature', 'food'
  hints: string[]; // Progression of 2-3 helpful clues
  options: string[]; // Multi-choice alternatives (usually 4 options total, including correct answer)
  funFact: string; // Small educational/funny bite shown after victory
  difficulty: 'easy' | 'medium';
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Emoji representing category
  color: string; // Tailwind color class prefix (e.g., 'emerald', 'amber')
  lightColor: string; // Tailwind light tint (e.g., 'bg-emerald-50')
  darkBorder: string; // Tailwind border styling
  textColor: string; // Tailwind text styling
  description: string;
}

export interface UserProgress {
  solvedIds: string[];
  starsCount: number;
  unlockedCategories: string[];
  streak: number;
  lastPlayedDate: string | null;
}

export interface CustomRiddle {
  id: string;
  question: string;
  answer: string;
  category: string;
  hint: string;
  options?: string[];
}
