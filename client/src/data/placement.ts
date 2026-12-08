export interface PlacementQuestion {
  id: number;
  level: "A1" | "A2" | "B1";
  q: string;
  options: string[];
  answer: string;
  hint?: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  { id: 1, level: "A1", q: "Hello! What ___ your name?", options: ["is", "are", "am", "be"], answer: "is" },
  { id: 2, level: "A1", q: "She ___ coffee every morning.", options: ["drinks", "drink", "drinking", "drank"], answer: "drinks" },
  { id: 3, level: "A1", q: "I have ___ apple and a banana.", options: ["an", "a", "the", "two"], answer: "an" },
  { id: 4, level: "A1", q: "They ___ not like spicy food.", options: ["do", "does", "is", "are"], answer: "do" },
  { id: 5, level: "A1", q: "We go to school ___ Monday.", options: ["on", "in", "at", "to"], answer: "on" },
  { id: 6, level: "A2", q: "Yesterday I ___ to the night market.", options: ["went", "go", "going", "gone"], answer: "went" },
  { id: 7, level: "A2", q: "Listen! Someone ___ singing outside.", options: ["is", "are", "was", "do"], answer: "is" },
  { id: 8, level: "A2", q: "This laptop is ___ than my old one.", options: ["faster", "fast", "fastest", "more fast"], answer: "faster" },
  { id: 9, level: "A2", q: "You look sick. You ___ see a doctor.", options: ["should", "mustn't", "did", "are"], answer: "should" },
  { id: 10, level: "A2", q: "Please send the report to ___.", options: ["me", "I", "my", "mine"], answer: "me" },
  { id: 11, level: "B1", q: "I ___ never been to Japan before.", options: ["have", "has", "did", "was"], answer: "have" },
  { id: 12, level: "B1", q: "It was raining heavily, ___ we took a taxi.", options: ["so", "because", "although", "if"], answer: "so" },
  { id: 13, level: "B1", q: "We finally ___ out how to fix the bug.", options: ["figured", "looked", "gave", "turned"], answer: "figured" },
  { id: 14, level: "B1", q: "If you practice every day, you ___ improve quickly.", options: ["will", "would", "did", "were"], answer: "will" },
  { id: 15, level: "B1", q: "Could you please ___ the meeting to Friday?", options: ["reschedule", "receipt", "refund", "regards"], answer: "reschedule" },
];
