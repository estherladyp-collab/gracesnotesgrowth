import type { Question } from "./types";

export const QUESTIONS: Question[] = [
  { id: 1, text: "When you enter a room full of people, what usually describes you?", answers: {
    A: "I naturally start conversations and bring energy.",
    B: "I quickly assess what needs to happen and take initiative.",
    C: "I observe first and take in the atmosphere.",
    D: "I settle in calmly and connect with people naturally." } },
  { id: 2, text: "When you have an important goal, how do you approach it?", answers: {
    A: "I get excited and enjoy sharing my plans with others.",
    B: "I create a plan and want to make things happen quickly.",
    C: "I think through the details before taking action.",
    D: "I prefer a steady, manageable pace." } },
  { id: 3, text: "What frustrates you most?", answers: {
    A: "Feeling restricted or missing out on experiences.",
    B: "Inefficiency, delays, or people not taking responsibility.",
    C: "Carelessness, poor planning, or unnecessary mistakes.",
    D: "Conflict, pressure, or constant disruption." } },
  { id: 4, text: "How do you usually make decisions?", answers: {
    A: "I follow my excitement and intuition.",
    B: "I decide quickly and focus on the outcome.",
    C: "I analyze the options and consider the consequences.",
    D: "I take my time and consider how everyone may be affected." } },
  { id: 5, text: "How do people often describe you?", answers: {
    A: "Energetic, expressive, and outgoing.",
    B: "Determined, confident, and direct.",
    C: "Thoughtful, observant, and detail-oriented.",
    D: "Calm, patient, and supportive." } },
  { id: 6, text: "When something goes wrong, what is your first reaction?", answers: {
    A: "I talk about it and try to find a positive perspective.",
    B: "I immediately look for a solution.",
    C: "I think about what happened and what could have been done differently.",
    D: "I try to stay calm and avoid making the situation worse." } },
  { id: 7, text: "Which work environment suits you best?", answers: {
    A: "A lively environment with people, creativity, and variety.",
    B: "A challenging environment where I can lead and achieve goals.",
    C: "A structured environment where I can focus and do quality work.",
    D: "A peaceful environment with cooperation and stability." } },
  { id: 8, text: "How do you usually communicate?", answers: {
    A: "Expressively, enthusiastically, and with lots of stories.",
    B: "Directly, confidently, and to the point.",
    C: "Carefully, thoughtfully, and with attention to detail.",
    D: "Gently, patiently, and with consideration." } },
  { id: 9, text: "What is most important to you in a relationship?", answers: {
    A: "Fun, connection, affection, and shared experiences.",
    B: "Honesty, loyalty, respect, and mutual ambition.",
    C: "Emotional depth, understanding, and meaningful connection.",
    D: "Peace, stability, trust, and consistency." } },
  { id: 10, text: "When you have too much to do, what tends to happen?", answers: {
    A: "I get distracted by new ideas or other exciting things.",
    B: "I take control and may try to do everything myself.",
    C: "I overthink and may struggle to start until things feel right.",
    D: "I may postpone things to avoid feeling overwhelmed." } },
  { id: 11, text: "Which statement sounds most like you?", answers: {
    A: "I bring energy and enthusiasm wherever I go.",
    B: "I like taking charge and making progress.",
    C: "I notice things others may overlook.",
    D: "I help people feel comfortable and supported." } },
  { id: 12, text: "What would you most like to improve about yourself?", answers: {
    A: "Consistency and following through.",
    B: "Patience and allowing others to contribute.",
    C: "Overthinking and being too hard on myself.",
    D: "Speaking up, setting boundaries, and taking initiative." } },
];

export const QUESTION_COUNT = QUESTIONS.length;
