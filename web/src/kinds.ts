// Game types from the design boards. Each sets the art and the starting question.
export type KindDef = { name: string; kind: 'pick' | 'number' | 'reveal'; prompt: string; options: string[]; icons?: string[]; hint: string; photo: string };
export const KINDS: Record<string, KindDef> = {
  card: { name: 'Pick a card', kind: 'pick', prompt: 'What suit did I pull?', options: ['Spades', 'Hearts', 'Diamonds', 'Clubs'], icons: ['♠', '♥', '♦', '♣'], hint: 'Everyone who picks the right suit gets this when time is up.', photo: 'Photo of your card, face down' },
  outfit: { name: 'What color am I wearing', kind: 'pick', prompt: 'What color is my hoodie?', options: ['Pink', 'Black', 'White', 'Red', 'Purple', 'Blue'], hint: 'Everyone who picks the right color gets this when time is up.', photo: 'Teaser photo, color hidden' },
  draw: { name: 'What am I drawing', kind: 'reveal', prompt: 'What am I drawing?', options: [], hint: 'Everyone who names the drawing gets this when time is up.', photo: 'Your drawing, paused halfway' },
  pong: { name: 'Can I do it?', kind: 'pick', prompt: 'Will I make the shot?', options: ['Yes', 'No'], hint: 'Everyone who calls it right gets this when time is up.', photo: 'Photo of the challenge' },
  hunt: { name: 'Spot the difference', kind: 'pick', prompt: 'How many changes in the second photo?', options: ['3', '4', '5', '6'], hint: 'Everyone who counts right gets this when time is up.', photo: 'Your two photos side by side' },
  number: { name: 'Choose a number', kind: 'pick', prompt: 'Which number am I thinking of?', options: ['1–25', '26–50', '51–75', '76–100'], hint: 'Everyone who picks the right range gets this when time is up.', photo: 'Photo of the hidden number' },
  lie: { name: '2 truths and a lie', kind: 'pick', prompt: 'Which one is the lie?', options: ['', '', ''], hint: 'Everyone who spots the lie gets this when time is up.', photo: 'A photo for the game' },
  about: { name: 'About me', kind: 'pick', prompt: 'How do I take my coffee?', options: ['', '', '', ''], hint: 'Everyone who knows you gets this when time is up.', photo: 'A photo for the game' },
};
export const kindOf = (k?: string | null) => (k && KINDS[k] ? k : 'card');
