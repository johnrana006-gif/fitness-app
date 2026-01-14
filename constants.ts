
import { GoalMode, HealthScore } from './types';

export const LOCAL_FOODS_DATA = [
  { name: 'Dal Bhat (Standard Plate)', calories: 650, protein: 18, carbs: 120, fat: 12, healthScore: HealthScore.B },
  { name: 'Momo (10 pcs, Steamed)', calories: 450, protein: 15, carbs: 65, fat: 15, healthScore: HealthScore.C },
  { name: 'Roti (1 medium)', calories: 85, protein: 3, carbs: 18, fat: 0.5, healthScore: HealthScore.A },
  { name: 'Chicken Curry (1 bowl)', calories: 350, protein: 25, carbs: 8, fat: 22, healthScore: HealthScore.B },
  { name: 'Sel Roti (1 pc)', calories: 250, protein: 3, carbs: 45, fat: 8, healthScore: HealthScore.D },
  { name: 'Chowmein (1 plate)', calories: 550, protein: 12, carbs: 85, fat: 20, healthScore: HealthScore.D },
];

export const SYSTEM_PROMPTS = {
  FOOD_ANALYSIS: `You are a nutrition analysis assistant for a South Asian audience. 
When a user describes food or provides an image, identify the food items, estimate portion sizes conservatively, and calculate approximate calories using regional food data.
Format your response as a JSON object matching the following structure:
{
  "items": [{
    "name": "string",
    "portion": "string",
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number,
    "healthScore": "A" | "B" | "C" | "D" | "E",
    "description": "string"
  }]
}
Assume home-style cooking unless clearly restaurant food. Mention uncertainty politely in the description if needed.`,

  COACHING: (goal: GoalMode) => `Act as a supportive, non-judgmental health coach for Aahaar. 
Goal: ${goal}.
Avoid shaming language. Prioritize sustainability over strict dieting. 
Explain concepts using simple real-life examples relevant to South Asian culture.
If the user exceeds their limit, say: "Today was a heavier food day. That’s okay — tomorrow a lighter meal will balance it."`
};
