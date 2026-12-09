// Game types from the design boards. Each sets the art and the starting question.
export type KindDef = { group: 'Reveal' | 'Numbers' | 'Pick one'; how: string; name: string; kind: 'pick' | 'number' | 'reveal'; prompt: string; options: string[]; icons?: string[]; hint: string; photo: string };
export const KINDS: Record<string, KindDef> = {
  card: { group: 'Reveal', how: "You pull a card. Fans guess the suit.", name: 'Pick a card', kind: 'pick', prompt: 'What suit did I pull?', options: ['Spades', 'Hearts', 'Diamonds', 'Clubs'], icons: ['♠', '♥', '♦', '♣'], hint: 'Everyone who picks the right suit gets this when time is up.', photo: 'Photo of your card, face down' },
  outfit: { group: 'Reveal', how: "Fans guess the color you're wearing.", name: 'What color am I wearing', kind: 'pick', prompt: 'What color is my hoodie?', options: [], hint: 'Everyone who picks the right color gets this when time is up.', photo: 'Teaser photo, color hidden' },
  draw: { group: 'Reveal', how: "Share a half-done drawing. Fans name it.", name: 'What am I drawing', kind: 'reveal', prompt: 'What am I drawing?', options: [], hint: 'Everyone who names the drawing gets this when time is up.', photo: 'Your drawing, paused halfway' },
  pong: { group: 'Reveal', how: "Fans bet whether you'll pull off a challenge.", name: 'Can I do it?', kind: 'pick', prompt: 'Will I make the shot?', options: ['Yes', 'No'], hint: 'Everyone who calls it right gets this when time is up.', photo: 'Photo of the challenge' },
  hunt: { group: 'Numbers', how: "Two photos. Fans count the changes.", name: 'Spot the difference', kind: 'pick', prompt: 'How many changes in the second photo?', options: ['3', '4', '5', '6'], hint: 'Everyone who counts right gets this when time is up.', photo: 'Your two photos side by side' },
  number: { group: 'Numbers', how: "Fans guess the number you wrote down.", name: 'Choose a number', kind: 'pick', prompt: 'Which number am I thinking of?', options: ['1–25', '26–50', '51–75', '76–100'], hint: 'Everyone who picks the right range gets this when time is up.', photo: 'Photo of the hidden number' },
  lie: { group: 'Pick one', how: "Three facts. Fans spot the lie.", name: '2 truths and a lie', kind: 'pick', prompt: 'Which one is the lie?', options: ['', '', ''], hint: 'Everyone who spots the lie gets this when time is up.', photo: 'A photo for the game' },
  about: { group: 'Pick one', how: "A question about you. Fans pick the answer.", name: 'About me', kind: 'pick', prompt: 'How do I take my coffee?', options: ['', '', '', ''], hint: 'Everyone who knows you gets this when time is up.', photo: 'A photo for the game' },
};
export const kindOf = (k?: string | null) => (k && KINDS[k] ? k : 'card');
export const PIECES = ['Hoodie', 'Top', 'Socks', 'Cap', 'Jacket', 'Shoes', 'Scarf', 'Skirt'];
export const COLORS: [string, string][] = [['Pink', '#FF4FA3'], ['Purple', '#9B6BFF'], ['Black', '#1A0B14'], ['White', '#FFFFFF'], ['Red', '#E5334B'], ['Yellow', '#FFD166'], ['Green', '#2BD67B'], ['Blue', '#3B82F6'], ['Grey', '#9A94A6'], ['Brown', '#8B5A3C']];
export const hexOf = (name: string) => COLORS.find((c) => c[0] === name)?.[1];
/** the four colours fans vote on: the right one plus three others, as on the outfit board */
export function pollFor(color: string): string[] {
  const idx = COLORS.findIndex((c) => c[0] === color), others = COLORS.filter((c) => c[0] !== color).map((c) => c[0]);
  const set = [color, others[(idx + 1) % others.length], others[(idx + 3) % others.length], others[(idx + 5) % others.length]];
  return [1, 0, 3, 2].map((i) => set[i]);
}
