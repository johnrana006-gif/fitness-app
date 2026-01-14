
export enum GoalMode {
  STAY_HEALTHY = 'Stay Healthy',
  MANAGE_WEIGHT = 'Manage Weight',
  CONTROL_SUGAR = 'Control Sugar/BP',
  GET_STRONG = 'Get Strong'
}

export enum HealthScore {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E'
}

export interface FoodItem {
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  healthScore: HealthScore;
  description?: string;
}

export interface MealLog {
  id: string;
  timestamp: number;
  items: FoodItem[];
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface UserProfile {
  name: string;
  goal: GoalMode;
  dailyCalorieTarget: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
