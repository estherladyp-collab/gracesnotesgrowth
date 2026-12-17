import type { Temperament } from "@/lib/quiz/types";

export interface TemperamentInfo {
  id: Temperament;
  name: string; // "The Boss Vibe"
  short: string; // "Boss Vibe"
  classical: string; // "Choleric"
  blurb: string; // landing card
  keywords: string[];
  /** Short preview shown right after the quiz */
  preview: { line: string; strength: string; growth: string };
  report: {
    intro: string;
    strengths: string[];
    blindSpots: string[];
    confidence: string;
    work: string;
    money: string;
    love: string;
    growth: string;
    actions: [string, string, string];
    challenge: string[]; // 7 days
    growthFocus: string[];
  };
  /** Used when this temperament is the secondary part of a blend */
  asSecondary: {
    summary: string;
    confidence: string;
    work: string;
    money: string;
    love: string;
    growth: string;
  };
  /** Nurture emails */
  email: {
    strengthsIntro: string;
    exercise: string;
    blindSpot: string;
    blindSpotTry: string;
    growthAngle: string;
  };
}

export const TEMPERAMENT_INFO: Record<Temperament, TemperamentInfo> = {
  boss: {
    id: "boss",
    name: "The Boss Vibe",
    short: "Boss Vibe",
    classical: "Choleric",
    blurb: "Action-oriented, ambitious, decisive, direct, and goal-driven.",
    keywords: ["Decisive", "Ambitious", "Direct", "Driven"],
    preview: {
      line: "You are likely someone who values action, progress, responsibility, and results. You may naturally take initiative and feel frustrated when things move too slowly.",
      strength: "You may be decisive and willing to take responsibility when something needs to get done.",
      growth: "A useful growth area could be patience: leaving room for other people's pace and ideas.",
    },
    report: {
      intro:
        "You answered like someone who likes movement. When there is a goal on the table, you may feel an almost physical pull to start, to organize, to get it done. That drive can be a real gift, for you and for the people around you. This report is not here to turn that down. It's here to help you aim it.",
      strengths: [
        "Decisiveness: you may be comfortable making a call when others are still weighing options.",
        "Ambition and determination: you might keep going on goals long after others have lost interest.",
        "Initiative: you may notice what needs doing and simply start.",
        "Responsibility: people may look to you to take the lead when things get messy.",
        "Directness: you may say what you mean, which can save everyone time and guesswork.",
      ],
      blindSpots: [
        "Impatience: when progress feels slow, you may feel irritation build faster than you'd like.",
        "Taking over: it may feel quicker to do it yourself, even when that leaves others out.",
        "Difficulty delegating: handing something over can feel risky if it isn't done your way.",
        "Directness can land harder than you intend, especially with people who process more quietly.",
      ],
      confidence:
        "You may tend to feel most confident when you're moving: making progress, solving problems, being useful. One possible pattern is that your confidence quietly depends on results. On days when things stall, you might feel more shaken than you'd admit. A useful practice is to build a second source of confidence that doesn't depend on output: rest without guilt, asking for help without feeling smaller, and letting a slow day be a slow day.",
      work:
        "You might thrive where there's room to lead, clear goals, and visible results. Roles with ownership, targets, or problems to fix may fit you well. One possible pattern is that you move faster than your team and read their silence as agreement. Try asking 'What am I missing?' before you decide. It costs thirty seconds and can save weeks. Delegating the outcome, not the method, can also free you up without feeling like losing control.",
      money:
        "You may tend to make financial decisions quickly and with confidence, which can be an advantage when opportunities appear. A possible pattern is acting on a decision before fully stress-testing it, or taking on too much risk because slow and steady feels dull. This is general self-reflection, not financial advice. A simple habit that may suit you: set a personal rule (for example, sleeping on any larger spending decision) so your speed works for you instead of against you.",
      love:
        "In relationships you may show love through action: solving problems, planning, providing, protecting. You might value honesty, loyalty, and a partner who has their own ambitions. One possible pattern is that you move into 'fix it' mode when your partner mostly wants to be heard. Try the sentence 'Do you want solutions, or do you want me to just listen?' Your partner may also need to hear the warmth you feel but don't always say out loud.",
      growth:
        "Your growth edge is likely to be less about doing more and more about doing it differently: listening a little longer, letting others contribute, and tolerating a pace that isn't yours. You don't need to become softer or slower. You can stay exactly as driven while becoming someone people feel safe being honest with.",
      actions: [
        "In one conversation this week, wait three full seconds after the other person finishes before you respond.",
        "Hand off one task completely, and don't check on how it's done, only on the result you agreed on.",
        "Choose one afternoon with no goal attached. Notice what comes up when you aren't producing anything.",
      ],
      challenge: [
        "Day 1: Write down three things you've achieved this month that you haven't acknowledged yet.",
        "Day 2: Ask one person for their opinion before you decide something, and actually listen to the answer.",
        "Day 3: Notice the moment impatience shows up. Write down what triggered it. No fixing, just noticing.",
        "Day 4: Delegate one thing and let it be done a different way than yours.",
        "Day 5: Say 'thank you, that helped' to someone who supported you.",
        "Day 6: Take 30 minutes of real rest, with no phone and no plans.",
        "Day 7: Reflect: what felt different when you slowed down just a little? What would you like to keep?",
      ],
      growthFocus: ["Patience", "Collaboration", "Listening", "Balance"],
    },
    asSecondary: {
      summary: "a drive to take initiative, move things forward, and get results",
      confidence: "Your confidence may also grow from taking action and making visible progress.",
      work: "You may take the lead when a situation needs a decision, even if that isn't your usual style.",
      money: "You may make financial choices more quickly than the rest of your profile would suggest, so a pause rule can help.",
      love: "You may show care by solving problems and taking responsibility, and sometimes need to remember to simply listen.",
      growth: "Notice when your push to 'just get it done' overrides your other, quieter instincts.",
    },
    email: {
      strengthsIntro:
        "Your drive isn't arrogance and it isn't a flaw to fix. Decisiveness, initiative, and the willingness to carry responsibility are real strengths. Most groups quietly depend on someone who has them.",
      exercise:
        "Write down three situations from the last month where your decisiveness helped someone, even indirectly. Next to each, note the specific quality that made it work (speed, clarity, courage, follow-through). The goal is to see your strengths as skills you can aim, not just 'how you are'.",
      blindSpot:
        "One possible pattern for a Boss Vibe is moving so fast that other people don't get room to contribute. It's rarely intentional. It can come from caring a lot about the outcome. The side effect is that quieter people may stop offering ideas, and you may end up carrying more than you need to.",
      blindSpotTry:
        "In your next meeting or conversation, ask one open question you don't already know the answer to, then stay quiet for a full three seconds.",
      growthAngle:
        "You don't need to slow down who you are. You can keep your drive and add one extra skill on top: making space for other people's pace.",
    },
  },

  vibe: {
    id: "vibe",
    name: "The Vibe",
    short: "Vibe",
    classical: "Sanguine",
    blurb: "Expressive, enthusiastic, sociable, spontaneous, and energetic.",
    keywords: ["Expressive", "Warm", "Creative", "Optimistic"],
    preview: {
      line: "You are likely someone who brings energy, enthusiasm, and connection wherever you go. You may be at your best when life feels alive, social, and full of possibility.",
      strength: "You may have a natural ability to connect with people and lift the mood of a room.",
      growth: "A useful growth area could be consistency: following exciting starts all the way through.",
    },
    report: {
      intro:
        "You answered like someone who experiences life out loud. You may feel things vividly, connect quickly, and walk into a room with an energy that others pick up on. That's not 'too much'. It's a real strength. This report is about helping you keep that spark while building the steadiness that lets your ideas actually land.",
      strengths: [
        "Enthusiasm: you may light up people and projects just by caring out loud.",
        "Connection: you might make others feel seen and welcome quickly.",
        "Communication: you may be good at telling a story, explaining an idea, or making a point stick.",
        "Creativity: you might generate ideas and see possibilities others miss.",
        "Optimism: you may bounce back and help others find a brighter angle.",
      ],
      blindSpots: [
        "Distraction: a new, exciting idea can pull attention away from the one you're already working on.",
        "Inconsistency: strong starts and weaker middles may be a recurring pattern.",
        "Impulsiveness: you may say yes or buy first and think second.",
        "Following through: boring-but-important tasks may be the ones that slip.",
      ],
      confidence:
        "You may tend to feel confident when you feel liked, included, and energized. One possible pattern is that your confidence rises and falls with the mood around you: great after a good conversation, shaky after silence or criticism. A useful practice is to anchor your confidence in things you've done, not only in how people responded. Keep a short 'proof list' of promises you kept and things you finished.",
      work:
        "You may thrive in lively environments with variety, people, and room to be creative. Roles with communication, collaboration, or building something new may fit well. A possible pattern is that the first 20% of a project feels wonderful and the middle feels like wading through mud. Consider pairing with someone who loves details, or breaking big goals into small, visible wins so you get regular doses of progress.",
      money:
        "You may enjoy money for the experiences it creates, and may be generous with friends and family. One possible pattern is spontaneous spending, or starting new ventures before finishing old ones. This is general self-reflection, not financial advice. A simple structure that may help: automate the basics (saving, regular bills) so they happen without relying on your mood, and give yourself a fun budget you can spend guilt-free.",
      love:
        "In love you may show affection through attention, words, laughter, and shared experiences. You might value fun, closeness, and a partner who enjoys life with you. One possible pattern is struggling in the quiet, ordinary stretches of a relationship, or over-promising in the excitement of the moment. Consistency in small things (a text when you said you would, a plan you actually keep) can make your warmth feel dependable as well as exciting.",
      growth:
        "Your growth path may be less about dimming your light and more about building a stable base under it: routines, priorities, and the small habit of finishing. You don't have to become serious to become reliable.",
      actions: [
        "Pick one project you started and still care about. Define the next smallest step and do it before starting anything new.",
        "Before saying yes to something this week, say 'let me get back to you' and wait one night.",
        "Set a daily 15-minute 'boring task' slot at the same time each day, with music on.",
      ],
      challenge: [
        "Day 1: List every unfinished project. Circle the one you actually want to finish.",
        "Day 2: Break it into five tiny steps and schedule the first one.",
        "Day 3: Do step one before checking your phone or social media.",
        "Day 4: Practice the 'sleep on it' rule for one decision.",
        "Day 5: Tell one person what you're finishing. A friendly accountability partner can help.",
        "Day 6: Do something spontaneous and joyful on purpose, and enjoy it without guilt.",
        "Day 7: Reflect: what did finishing something feel like? What routine would help you repeat it?",
      ],
      growthFocus: ["Routines", "Prioritization", "Consistency", "Intentional decisions"],
    },
    asSecondary: {
      summary: "warmth, enthusiasm, and a need for connection and variety",
      confidence: "Your confidence may also be influenced by how connected and appreciated you feel.",
      work: "You may do your best work when there's some variety, creativity, or people to bounce ideas off.",
      money: "You may be drawn to spending on experiences and generosity, so a fun budget can keep it enjoyable and sustainable.",
      love: "You may bring playfulness and affection, and value shared experiences, not just stability.",
      growth: "Notice when a new idea tempts you away from something that mattered to you last week.",
    },
    email: {
      strengthsIntro:
        "Your energy isn't a distraction from 'real' strengths. It is one. Enthusiasm, connection, and creativity are what make people want to work with you, follow you, and be around you.",
      exercise:
        "Think of three moments in the last month where your energy changed the mood of a room or helped someone feel included. Write down what you did, specifically. Then ask yourself: where could I use this on purpose this week?",
      blindSpot:
        "One possible pattern for The Vibe is that excitement starts things beautifully and the follow-through gets harder once the novelty fades. It's not a lack of commitment. Your attention is simply drawn to what feels alive. The cost is that good ideas can stay half-finished.",
      blindSpotTry:
        "Choose one unfinished thing you still care about and write down the very next 10-minute step. Do it today before you start anything new.",
      growthAngle:
        "You don't need to become quieter or more serious. You can keep your spark and add structure: small routines that carry you when excitement dips.",
    },
  },

  deep: {
    id: "deep",
    name: "The Deep One",
    short: "Deep One",
    classical: "Melancholic",
    blurb: "Reflective, thoughtful, detail-oriented, analytical, and intentional.",
    keywords: ["Thoughtful", "Analytical", "Detailed", "Intentional"],
    preview: {
      line: "You are likely someone who thinks things through, notices what others overlook, and cares about quality and meaning. You may prefer depth over small talk.",
      strength: "You may notice details and risks that others miss, and bring real care to what you do.",
      growth: "A useful growth area could be acting before things feel perfect, and being kinder to yourself along the way.",
    },
    report: {
      intro:
        "You answered like someone who thinks deeply. You may notice the details, feel things quietly but strongly, and hold high standards for yourself and your work. That depth is rare and valuable. This report is about helping you trust it, without letting it turn into a loop of overthinking.",
      strengths: [
        "Reflection: you may understand situations and people at a deeper level than most.",
        "Analysis: you might spot problems, risks, and patterns early.",
        "Attention to detail: you may catch what others overlook.",
        "Thoughtfulness: you may consider the consequences of your words and choices.",
        "Commitment to quality: you may care about doing things properly, and it shows.",
      ],
      blindSpots: [
        "Overthinking: your mind may replay conversations or decisions long after they're over.",
        "Perfectionism: 'not ready yet' can become a reason to delay.",
        "Self-criticism: your inner voice may be harsher than the one you use with others.",
        "Hesitation: you may wait for certainty that never fully arrives.",
      ],
      confidence:
        "You may tend to feel confident when you're prepared, when you understand the situation, and when your standards are met. One possible pattern is that you notice every flaw in your own work and discount what went well. A useful practice is to end each day with one thing you handled well, and to ask 'Would I say this to a friend?' whenever your inner critic gets loud. Your standards aren't the problem. Applying them only to yourself might be.",
      work:
        "You may thrive in structured environments where quality matters and you can focus without constant interruption. Roles involving analysis, planning, writing, research, or craft may suit you. One possible pattern is that you delay starting until things feel right. Try setting a 'good enough' version as your first target, then improve it. A deadline you set yourself ('rough draft by Thursday') can protect you from endless refinement.",
      money:
        "You may tend to be careful with money: researching, comparing, planning ahead. That can be a real strength. A possible pattern is analysis paralysis, or feeling anxious about decisions you can't fully predict. This is general self-reflection, not financial advice. It might help to set a decision deadline and a 'good enough' threshold, so careful doesn't turn into stuck.",
      love:
        "In relationships you may value emotional depth, loyalty, and being truly understood. You might notice small things about the people you love and remember them. One possible pattern is expecting your partner to sense what you haven't said, or withdrawing when you feel hurt rather than naming it. Saying 'I need a little time, and I'll come back to this' can help your partner understand your silence isn't distance.",
      growth:
        "Your growth path may be less about thinking better and more about acting sooner: moving before it's perfect, and treating yourself with the patience you give others. You don't need to care less. You can care and still let yourself be human.",
      actions: [
        "Pick one task you've been polishing. Share or ship it at 80% this week.",
        "When your inner critic speaks, write down what it says, then rewrite it the way a good friend would say it.",
        "Make one small decision in under two minutes. Notice that the world didn't end.",
      ],
      challenge: [
        "Day 1: Write down three things you did well this week. Be specific.",
        "Day 2: Set a 25-minute timer and work on something you've been avoiding. Stop when it rings.",
        "Day 3: Notice one overthinking loop. Write the thought down, then write one action it points to.",
        "Day 4: Share something unfinished with one safe person.",
        "Day 5: Say out loud, or write, one need you've been keeping to yourself.",
        "Day 6: Do something 'good enough' on purpose. Cook without a recipe, or send the message without rereading it five times.",
        "Day 7: Reflect: what happened when you acted before it felt perfect? What would you like to repeat?",
      ],
      growthFocus: ["Action before perfection", "Self-compassion", "Flexibility", "Confidence"],
    },
    asSecondary: {
      summary: "thoughtfulness, attention to detail, and a need to understand before you act",
      confidence: "Your confidence may also depend on feeling prepared and meeting your own standards.",
      work: "You may want time to think things through and may notice details others miss.",
      money: "You may lean toward careful research before decisions, and benefit from a decision deadline.",
      love: "You may value emotional depth and want to feel truly understood.",
      growth: "Notice when high standards slide into self-criticism or delay.",
    },
    email: {
      strengthsIntro:
        "Depth is a strength. Reflection, attention to detail, and care about quality are what make people trust your work and your judgment. Many problems get caught early because someone like you was paying attention.",
      exercise:
        "Write down three times in the past month when your attention to detail or careful thinking prevented a problem or improved something. Next to each, write what you noticed that others didn't. This helps your brain count your strengths as evidence, not just your flaws.",
      blindSpot:
        "One possible pattern for The Deep One is that high standards can turn inward. You may replay what went wrong and give less weight to what went right. It isn't weakness. It's care with nowhere to rest. The cost can be delay, tension, and a quieter confidence than you deserve.",
      blindSpotTry:
        "Pick one thing you're polishing and decide today what '80% done' looks like. Then share it or ship it anyway.",
      growthAngle:
        "You don't need to think less or care less. You can keep your depth and add self-compassion: the same patience you'd give a friend.",
    },
  },

  chill: {
    id: "chill",
    name: "The Chill Vibe",
    short: "Chill Vibe",
    classical: "Phlegmatic",
    blurb: "Calm, patient, supportive, steady, and peace-oriented.",
    keywords: ["Calm", "Reliable", "Supportive", "Steady"],
    preview: {
      line: "You are likely someone who brings calm, patience, and steady support. People may feel safe around you, and you may value peace and harmony in your life and relationships.",
      strength: "You may be a reliable, calming presence that others trust, especially under pressure.",
      growth: "A useful growth area could be speaking up: saying what you need before it builds up.",
    },
    report: {
      intro:
        "You answered like someone who brings steadiness. You may be the person others turn to when things feel chaotic, someone who listens, keeps the peace, and doesn't need the spotlight. That's a quiet kind of strength. This report is about helping you protect your peace without losing your voice.",
      strengths: [
        "Patience: you may stay calm when others are rattled.",
        "Reliability: people might count on you to show up and follow through quietly.",
        "Calmness: you may bring a settling presence to tense situations.",
        "Support: you might notice what others need and help without being asked.",
        "Diplomacy: you may see multiple sides and help people find common ground.",
      ],
      blindSpots: [
        "Avoiding conflict: you may let things slide to keep the peace, and feel resentful later.",
        "Delaying decisions: you might wait to see what others want first.",
        "Difficulty speaking up: your opinions may stay inside longer than they should.",
        "People-pleasing: saying yes when you mean no can slowly drain you.",
      ],
      confidence:
        "You may tend to feel confident in familiar, safe settings, and less so when you have to stand out or disagree. One possible pattern is quietly doubting your opinion because it feels less urgent than other people's. A useful practice is to speak first, just once, in low-stakes situations. Choose the restaurant. Suggest the plan. Confidence often grows from small acts of being counted, not from big breakthroughs.",
      work:
        "You may thrive in cooperative, stable environments where you can contribute steadily and support a team. Roles involving support, coordination, care, or long-term relationships may fit well. One possible pattern is that your contributions go unnoticed because you don't advertise them. Try sharing one result per week with the people who should know. It isn't bragging, it's making your value visible. Practicing a calm 'no' can also protect your time.",
      money:
        "You may tend to prefer stability, steady saving, and avoiding unnecessary risk, which can be a real strength. A possible pattern is avoiding money conversations, or putting off decisions (like negotiating or reviewing finances) because they feel uncomfortable. This is general self-reflection, not financial advice. A small recurring 'money date' with yourself, at the same time each month, can make it routine instead of stressful.",
      love:
        "In relationships you may offer loyalty, patience, and a calm home base. You might value peace, trust, and consistency. One possible pattern is swallowing your needs to avoid tension, which can leave you feeling unseen. Your partner usually can't respond to a need they don't know about. A gentle 'I'd like to talk about something small that matters to me' can open the door without a fight.",
      growth:
        "Your growth path may be less about becoming louder and more about becoming clearer: saying what you want, setting boundaries, and taking the first step. You can stay calm and kind while still taking up space.",
      actions: [
        "Say one honest preference out loud this week, even a small one (where to eat, what to watch).",
        "Practice one calm, kind 'no' to a request you'd normally say yes to out of habit.",
        "Pick one thing you've been putting off and do the first five minutes today.",
      ],
      challenge: [
        "Day 1: Write down three things you want that you haven't said out loud.",
        "Day 2: Share one opinion in a conversation, even a small one.",
        "Day 3: Decline one request politely. 'I can't take that on right now' is enough.",
        "Day 4: Start one thing you've been postponing. Five minutes counts.",
        "Day 5: Tell someone you trust about something that's bothering you.",
        "Day 6: Do something that's just for you, with no explanations or apologies.",
        "Day 7: Reflect: how did it feel to take up a little more space? What would you like to keep doing?",
      ],
      growthFocus: ["Boundaries", "Initiative", "Assertive communication", "Taking action"],
    },
    asSecondary: {
      summary: "steadiness, patience, and a strong preference for peace and harmony",
      confidence: "Your confidence may also be affected by whether you feel safe and settled in a situation.",
      work: "You may contribute steadily and prefer cooperation over competition.",
      money: "You may prefer stability and avoid financial conversations that feel uncomfortable.",
      love: "You may offer patience and loyalty, and sometimes hold back needs to keep the peace.",
      growth: "Notice when keeping the peace turns into keeping quiet about something that matters.",
    },
    email: {
      strengthsIntro:
        "Calm is a strength. Patience, reliability, and the ability to support others without needing credit are what keep teams, families, and friendships steady. The world often overlooks it, but people feel it.",
      exercise:
        "Write down three recent moments when your calm or support helped someone. What did you do, and what did it make possible for them? Then write one thing you'd like someone to do for you in the same way.",
      blindSpot:
        "One possible pattern for The Chill Vibe is keeping the peace at the cost of your own voice. You may say 'I don't mind' when you do, a little. It comes from kindness. The cost is that unspoken needs can build into quiet resentment or feeling unseen.",
      blindSpotTry:
        "Before this week ends, state one small preference clearly and kindly. Notice that the relationship survives it.",
      growthAngle:
        "You don't need to become louder. You can stay exactly as calm and kind, and add the skill of saying what you need.",
    },
  },
};

export const LIST: TemperamentInfo[] = ["boss", "vibe", "deep", "chill"].map(
  (t) => TEMPERAMENT_INFO[t as Temperament],
);

/** Short sentences on how two temperaments may interact. Keyed "a+b" with a,b in the order boss, vibe, deep, chill. */
const PAIR: Record<string, string> = {
  "boss+vibe": "You may pair big-picture drive with charisma: people follow you and enjoy it. The watch-out is starting loud and finishing thin, so build a system for follow-through.",
  "boss+deep": "You may combine ambition with careful analysis: bold goals with a detailed plan. The tension is between 'move now' and 'not yet'. Name which mode you're in.",
  "boss+chill": "You may pair determination with calm, which can make you steady under pressure. The tension is between taking charge and keeping the peace. Notice which one you reach for by habit.",
  "vibe+deep": "You may combine creativity with depth: big ideas and real thought behind them. The tension is between spontaneity and perfectionism, and between wanting company and wanting solitude.",
  "vibe+chill": "You may pair warmth with easygoing steadiness, and people may find you very approachable. The watch-out is that both sides can postpone hard conversations, so name one this week.",
  "deep+chill": "You may combine thoughtfulness with patience: a careful, gentle presence. The watch-out is that you may keep a lot inside, so practice voicing needs early and plainly.",
};

export function pairNote(a: Temperament, b: Temperament): string {
  const order: Temperament[] = ["boss", "vibe", "deep", "chill"];
  const key = [a, b].sort((x, y) => order.indexOf(x) - order.indexOf(y)).join("+");
  return PAIR[key];
}
