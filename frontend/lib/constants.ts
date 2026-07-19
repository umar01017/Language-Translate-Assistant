export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const LANGUAGES = [
  { code: "auto", name: "Auto Detect" },
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "zh", name: "Chinese" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "tr", name: "Turkish" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "sv", name: "Swedish" },
  { code: "vi", name: "Vietnamese" },
  { code: "th", name: "Thai" },
  { code: "id", name: "Indonesian" },
] as const;

export const TRANSLATION_STYLES = [
  { id: "formal", label: "Formal", icon: "👔" },
  { id: "casual", label: "Casual", icon: "😊" },
  { id: "business", label: "Business", icon: "💼" },
  { id: "travel", label: "Travel", icon: "✈️" },
  { id: "medical", label: "Medical", icon: "🏥" },
  { id: "legal", label: "Legal", icon: "⚖️" },
  { id: "education", label: "Education", icon: "📚" },
  { id: "slang", label: "Slang", icon: "🔥" },
  { id: "emoji", label: "Emoji", icon: "😄" },
] as const;

export const PRICING_PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    features: ["50 translations/day", "5 languages", "Basic voice", "History (7 days)"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    features: ["Unlimited translations", "All languages", "AI features", "Voice recording", "Analytics", "Priority support"],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "$49",
    period: "/month",
    features: ["Everything in Pro", "Meeting translator", "API access", "Team management", "Custom integrations", "SLA guarantee"],
    cta: "Contact Sales",
    popular: false,
  },
] as const;

export const FEATURES = [
  { title: "AI-Powered Translation", description: "Neural translation with context awareness and tone detection.", icon: "Brain" },
  { title: "Voice Recognition", description: "Real-time speech-to-text powered by Groq Whisper.", icon: "Mic" },
  { title: "50+ Languages", description: "Translate between 50+ languages with high accuracy.", icon: "Globe" },
  { title: "Conversation Mode", description: "Real-time bilingual conversation for two speakers.", icon: "MessageSquare" },
  { title: "Smart Analytics", description: "Track usage patterns and translation insights.", icon: "BarChart" },
  { title: "Enterprise Security", description: "JWT auth, rate limiting, and encrypted storage.", icon: "Shield" },
] as const;
