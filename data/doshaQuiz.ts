export interface DoshaQuestion {
  id: number;
  question: string;
  options: { label: string; dosha: 'Vata' | 'Pitta' | 'Kapha' }[];
}

export const DOSHA_QUIZ: DoshaQuestion[] = [
  {
    id: 1,
    question: 'What is your body frame?',
    options: [
      { label: 'Thin, light, prominent joints', dosha: 'Vata' },
      { label: 'Medium, athletic, well-proportioned', dosha: 'Pitta' },
      { label: 'Broad, solid, heavy build', dosha: 'Kapha' },
    ],
  },
  {
    id: 2,
    question: 'How is your skin type?',
    options: [
      { label: 'Dry, rough, thin, easily chapped', dosha: 'Vata' },
      { label: 'Warm, reddish, sensitive, freckles', dosha: 'Pitta' },
      { label: 'Thick, oily, smooth, cool, pale', dosha: 'Kapha' },
    ],
  },
  {
    id: 3,
    question: 'What is your hair like?',
    options: [
      { label: 'Dry, brittle, thin, frizzy', dosha: 'Vata' },
      { label: 'Fine, early graying, thinning', dosha: 'Pitta' },
      { label: 'Thick, oily, lustrous, wavy', dosha: 'Kapha' },
    ],
  },
  {
    id: 4,
    question: 'How is your appetite?',
    options: [
      { label: 'Irregular, variable, sometimes strong sometimes weak', dosha: 'Vata' },
      { label: 'Strong, sharp, cannot skip meals, get irritable', dosha: 'Pitta' },
      { label: 'Steady but can easily skip meals', dosha: 'Kapha' },
    ],
  },
  {
    id: 5,
    question: 'How is your digestion?',
    options: [
      { label: 'Irregular, gas, bloating, constipation', dosha: 'Vata' },
      { label: 'Strong, frequent, loose stools, heartburn', dosha: 'Pitta' },
      { label: 'Slow, heavy, mucous, well-formed', dosha: 'Kapha' },
    ],
  },
  {
    id: 6,
    question: 'What is your energy pattern?',
    options: [
      { label: 'Bursts of energy, tires easily, active then exhausted', dosha: 'Vata' },
      { label: 'Moderate, steady, competitive, driven', dosha: 'Pitta' },
      { label: 'Steady, enduring, slow to start but long-lasting', dosha: 'Kapha' },
    ],
  },
  {
    id: 7,
    question: 'How is your sleep?',
    options: [
      { label: 'Light, interrupted, easily disturbed', dosha: 'Vata' },
      { label: 'Moderate, sound, 6-7 hours, wake refreshed', dosha: 'Pitta' },
      { label: 'Deep, long, heavy, hard to wake up', dosha: 'Kapha' },
    ],
  },
  {
    id: 8,
    question: 'What is your temperament?',
    options: [
      { label: 'Anxious, worried, quick to learn, quick to forget', dosha: 'Vata' },
      { label: 'Irritable, sharp, ambitious, critical', dosha: 'Pitta' },
      { label: 'Calm, steady, slow to learn but never forgets', dosha: 'Kapha' },
    ],
  },
  {
    id: 9,
    question: 'How do you handle stress?',
    options: [
      { label: 'Anxious, fearful, scattered, overwhelmed', dosha: 'Vata' },
      { label: 'Irritable, angry, frustrated, controlling', dosha: 'Pitta' },
      { label: 'Withdrawn, eats more, sleeps more, slow', dosha: 'Kapha' },
    ],
  },
  {
    id: 10,
    question: 'What is your speech pattern?',
    options: [
      { label: 'Fast, talkative, jumps topics', dosha: 'Vata' },
      { label: 'Sharp, articulate, persuasive, precise', dosha: 'Pitta' },
      { label: 'Slow, measured, melodious, few words', dosha: 'Kapha' },
    ],
  },
  {
    id: 11,
    question: 'How is your memory?',
    options: [
      { label: 'Quick to learn, quick to forget', dosha: 'Vata' },
      { label: 'Sharp, organized, good recall', dosha: 'Pitta' },
      { label: 'Slow to learn, never forgets', dosha: 'Kapha' },
    ],
  },
  {
    id: 12,
    question: 'How do you react to weather?',
    options: [
      { label: 'Dislikes cold, wind, dry weather', dosha: 'Vata' },
      { label: 'Dislikes heat, sun, humid weather', dosha: 'Pitta' },
      { label: 'Dislikes cold, damp, cloudy weather', dosha: 'Kapha' },
    ],
  },
  {
    id: 13,
    question: 'What is your weight tendency?',
    options: [
      { label: 'Hard to gain weight, stays thin', dosha: 'Vata' },
      { label: 'Medium, can gain or lose easily', dosha: 'Pitta' },
      { label: 'Easily gains weight, hard to lose', dosha: 'Kapha' },
    ],
  },
  {
    id: 14,
    question: 'How are your joints?',
    options: [
      { label: 'Crack, pop, dry, painful', dosha: 'Vata' },
      { label: 'Warm, inflamed, tender', dosha: 'Pitta' },
      { label: 'Solid, well-lubricated, stiff', dosha: 'Kapha' },
    ],
  },
  {
    id: 15,
    question: 'What is your pulse like?',
    options: [
      { label: 'Fast, irregular, thready, like a snake', dosha: 'Vata' },
      { label: 'Strong, jumping, moderate, like a frog', dosha: 'Pitta' },
      { label: 'Slow, steady, deep, like a swan', dosha: 'Kapha' },
    ],
  },
];

export interface DoshaResult {
  primary: string;
  secondary: string;
  vata: number;
  pitta: number;
  kapha: number;
}

export function calculateDosha(answers: Record<number, 'Vata' | 'Pitta' | 'Kapha'>): DoshaResult {
  const counts = { Vata: 0, Pitta: 0, Kapha: 0 };
  Object.values(answers).forEach((d) => {
    counts[d]++;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return {
    primary: sorted[0][0],
    secondary: sorted[1][0],
    vata: counts.Vata,
    pitta: counts.Pitta,
    kapha: counts.Kapha,
  };
}

export const DOSHA_RECOMMENDATIONS: Record<string, { diet: string[]; lifestyle: string[]; avoid: string[] }> = {
  Vata: {
    diet: [
      'Warm, moist, grounding foods (soups, stews, kichadi)',
      'Ghee, sesame oil, olive oil in cooking',
      'Warm milk with ginger, cardamom, nutmeg',
      'Sweet fruits (bananas, mangoes, avocados)',
      'Cooked vegetables (root vegetables, squash)',
      'Whole grains (rice, wheat, oats)',
      'Nuts and seeds (almonds, sesame, walnuts)',
    ],
    lifestyle: [
      'Daily Abhyanga with warm sesame oil',
      'Regular routine — same sleep, meal, and work times',
      'Gentle exercise — yoga, walking, tai chi',
      'Warm environment — avoid cold and wind',
      'Meditation and Pranayama (Nadi Shodhana)',
      'Adequate rest — 8 hours sleep',
      'Avoid excessive travel and stimulation',
    ],
    avoid: [
      'Cold, raw, and dry foods',
      'Carbonated drinks and caffeine',
      'Excessive fasting and irregular meals',
      'Cold and windy environments',
      'Excessive physical exertion',
      'Late nights and irregular sleep',
    ],
  },
  Pitta: {
    diet: [
      'Cooling, sweet, bitter, astringent foods',
      'Coconut water, cucumber, melons, pomegranate',
      'Milk, ghee, butter (cooling dairy)',
      'Sweet fruits (grapes, mangoes, cherries)',
      'Leafy greens, bitter gourd, zucchini',
      'Basmati rice, wheat, barley',
      'Mint, coriander, fennel, turmeric',
    ],
    lifestyle: [
      'Avoid sun exposure and midday heat',
      'Swimming and water-based activities',
      'Moonlight walks and cooling environments',
      'Meditation and Pranayama (Sheetali, Sheetkari)',
      'Regular meals — do not skip',
      'Moderate exercise — avoid overexertion',
      'Practice patience and forgiveness',
    ],
    avoid: [
      'Spicy, sour, salty, and fermented foods',
      'Hot and fried foods',
      'Excessive coffee and alcohol',
      'Citrus fruits and tomatoes',
      'Sunbathing and saunas',
      'Anger and confrontation',
      'Skipping meals',
    ],
  },
  Kapha: {
    diet: [
      'Warm, light, dry, spicy foods',
      'Honey in warm water (morning)',
      'Barley, millet, corn, buckwheat',
      'Light fruits (apples, pears, berries)',
      'Leafy greens, sprouts, bitter vegetables',
      'Ginger, black pepper, turmeric, cinnamon',
      'Warm soups and herbal teas',
    ],
    lifestyle: [
      'Vigorous exercise — running, cycling, weight training',
      'Early morning exercise (before 7 AM)',
      'Dry brushing (Udgharshana) with herbal powders',
      'Sauna and steam therapy',
      'Stay warm and dry',
      'Vary your routine — avoid monotony',
      'Pranayama (Kapalbhati, Bhastrika)',
    ],
    avoid: [
      'Dairy products, sweets, and desserts',
      'Cold and heavy foods',
      'Oily and fried foods',
      'Wheat and rice in excess',
      'Daytime sleep and napping',
      'Sedentary lifestyle',
      'Overeating and late-night eating',
    ],
  },
};
