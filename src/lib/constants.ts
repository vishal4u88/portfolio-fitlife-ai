import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Apple,
  Award,
  BarChart3,
  Bot,
  Dumbbell,
  Flame,
  HeartPulse,
  LineChart,
  Salad,
  Sparkles,
  Target,
} from "lucide-react";

export const APP_NAME = "FitLife AI";
export const APP_TAGLINE = "Your Personal AI Fitness Coach";

// ---------------- Pricing ----------------

export interface PricingTier {
  id: "FREE" | "PRO" | "ELITE";
  name: string;
  price: number;
  period: string;
  description: string;
  highlighted?: boolean;
  cta: string;
  features: { label: string; included: boolean }[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "FREE",
    name: "Free",
    price: 0,
    period: "forever",
    description: "Everything you need to start your fitness journey.",
    cta: "Get started",
    features: [
      { label: "AI Fitness Coach (10 msgs/day)", included: true },
      { label: "1 active workout plan", included: true },
      { label: "1 active diet plan", included: true },
      { label: "Progress tracking", included: true },
      { label: "BMI & calorie calculators", included: true },
      { label: "Unlimited AI coaching", included: false },
      { label: "PDF report export", included: false },
      { label: "Priority AI models", included: false },
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    price: 12,
    period: "month",
    description: "For dedicated athletes who want unlimited AI power.",
    highlighted: true,
    cta: "Start 7-day trial",
    features: [
      { label: "Unlimited AI Fitness Coach", included: true },
      { label: "Unlimited workout plans", included: true },
      { label: "Unlimited diet plans", included: true },
      { label: "Advanced progress analytics", included: true },
      { label: "All calculators & tools", included: true },
      { label: "PDF report export", included: true },
      { label: "Email & workout reminders", included: true },
      { label: "Priority AI models", included: false },
    ],
  },
  {
    id: "ELITE",
    name: "Elite",
    price: 29,
    period: "month",
    description: "The full coaching experience with premium AI models.",
    cta: "Go Elite",
    features: [
      { label: "Everything in Pro", included: true },
      { label: "Priority GPT-4o / Claude models", included: true },
      { label: "Personalized weekly plan updates", included: true },
      { label: "Body composition analysis", included: true },
      { label: "Achievement badges & streaks", included: true },
      { label: "1-on-1 form-check uploads", included: true },
      { label: "Early access to new features", included: true },
      { label: "Dedicated support", included: true },
    ],
  },
];

// ---------------- Landing features ----------------

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    icon: Bot,
    title: "AI Fitness Coach",
    description:
      "Chat 24/7 with an AI trainer that knows your goals, history and preferences.",
  },
  {
    icon: Dumbbell,
    title: "Smart Workout Plans",
    description:
      "Personalized programs by goal, experience and equipment — with sets, reps and rest.",
  },
  {
    icon: Salad,
    title: "AI Diet Plans",
    description:
      "Meal plans for any diet — vegan, keto, veg or non-veg — with calories and macros.",
  },
  {
    icon: LineChart,
    title: "Progress Analytics",
    description:
      "Beautiful charts for weight, body fat and workouts, with AI-powered insights.",
  },
  {
    icon: Target,
    title: "Goal Engine",
    description:
      "Get science-based calorie and goal recommendations tailored to your body.",
  },
  {
    icon: Award,
    title: "Streaks & Badges",
    description:
      "Stay motivated with daily streaks, achievement badges and gentle reminders.",
  },
];

export interface Benefit {
  icon: LucideIcon;
  stat: string;
  label: string;
}

export const BENEFITS: Benefit[] = [
  { icon: Flame, stat: "2M+", label: "Calories tracked daily" },
  { icon: Activity, stat: "150K", label: "Workouts generated" },
  { icon: HeartPulse, stat: "94%", label: "Users hit their goals" },
  { icon: Sparkles, stat: "4.9★", label: "Average app rating" },
];

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  avatar: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Sarah Mitchell",
    role: "Lost 14kg in 5 months",
    quote:
      "FitLife AI felt like having a personal trainer in my pocket. The diet plans actually fit my vegan lifestyle and the coach kept me accountable.",
    avatar: "SM",
  },
  {
    name: "James Okafor",
    role: "Gained 8kg lean muscle",
    quote:
      "The workout generator is unreal. It adapts as I get stronger and the progress charts keep me motivated every single week.",
    avatar: "JO",
  },
  {
    name: "Priya Sharma",
    role: "Marathon finisher",
    quote:
      "I used the endurance plans to train for my first marathon. The AI coach answered every nutrition question I had along the way.",
    avatar: "PS",
  },
  {
    name: "Diego Fernández",
    role: "Personal trainer",
    quote:
      "I use FitLife AI to draft plans for my own clients. It saves me hours every week and the output is genuinely high quality.",
    avatar: "DF",
  },
];

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "Is FitLife AI a replacement for a doctor or trainer?",
    a: "No. FitLife AI provides general fitness and nutrition guidance. Always consult a qualified professional before starting a new program, especially if you have medical conditions.",
  },
  {
    q: "Do I need an OpenAI API key to use the app?",
    a: "The app ships with an offline demo mode that generates smart rule-based plans with no key required. Add an OpenAI or Anthropic key to unlock fully personalized AI coaching.",
  },
  {
    q: "Can I switch between vegan, keto and other diets?",
    a: "Yes. The diet planner supports vegetarian, vegan, non-veg and keto, and recalculates calories and macros for each.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Absolutely. You can upgrade, downgrade or cancel at any time from your account settings — no questions asked.",
  },
  {
    q: "Is my data private and secure?",
    a: "Your data is encrypted in transit and at rest. We never sell your personal information. You can export or delete your data at any time.",
  },
];

// ---------------- Enum label maps ----------------

export const GOAL_LABELS: Record<string, string> = {
  WEIGHT_LOSS: "Weight Loss",
  MUSCLE_GAIN: "Muscle Gain",
  STRENGTH: "Strength",
  ENDURANCE: "Endurance",
  MAINTAIN: "Maintain",
};

export const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export const DIET_LABELS: Record<string, string> = {
  VEGETARIAN: "Vegetarian",
  VEGAN: "Vegan",
  NON_VEG: "Non-Veg",
  KETO: "Keto",
};

export const ACTIVITY_LABELS: Record<string, string> = {
  SEDENTARY: "Sedentary",
  LIGHT: "Lightly active",
  MODERATE: "Moderately active",
  ACTIVE: "Very active",
  VERY_ACTIVE: "Athlete",
};

export const MEAL_ICONS: Record<string, LucideIcon> = {
  BREAKFAST: Apple,
  LUNCH: Salad,
  SNACK: Sparkles,
  DINNER: BarChart3,
};
