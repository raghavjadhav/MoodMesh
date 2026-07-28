export const mockDailyMoods = [
  { date: "Jan 8", avgMood: 3.8, responses: 47 },
  { date: "Jan 9", avgMood: 3.5, responses: 52 },
  { date: "Jan 10", avgMood: 3.2, responses: 61 },
  { date: "Jan 11", avgMood: 2.9, responses: 58 },
  { date: "Jan 12", avgMood: 2.6, responses: 63 },
  { date: "Jan 13", avgMood: 2.4, responses: 55 },
  { date: "Jan 14", avgMood: 2.7, responses: 49 }
];

export const mockBatchData = [
  { batch: "FY BTech", avgMood: 3.6, responses: 34, trend: "stable" },
  { batch: "SY BTech", avgMood: 2.4, responses: 28, trend: "critical" },
  { batch: "TY BTech", avgMood: 3.1, responses: 41, trend: "warning" },
  { batch: "LY BTech", avgMood: 3.8, responses: 7, trend: "stable" },
  { batch: "MCA SY", avgMood: 2.8, responses: 22, trend: "warning" }
];

export const mockHostelData = [
  { hostel: "Hostel A (Boys)", avgMood: 3.2, responses: 67 },
  { hostel: "Hostel B (Boys)", avgMood: 2.5, responses: 43 },
  { hostel: "Hostel C (Girls)", avgMood: 3.4, responses: 38 },
  { hostel: "Hostel D (Girls)", avgMood: 2.9, responses: 31 }
];

export const mockAlerts = [
  {
    id: "alert-001",
    batch: "SY BTech",
    severity: "critical" as const,
    message: "Mood dropped significantly below 30-day baseline",
    triggeredAt: "Today, morning window",
    rollingAvg3Day: 2.5,
    baseline30Day: 3.6,
    stdDev: 0.42,
    dropInStdDevs: 2.62,
    threshold: 1.5,
    responses: 28
  },
  {
    id: "alert-002",
    batch: "MCA SY",
    severity: "warning" as const,
    message: "Declining trend detected over last 3 days",
    triggeredAt: "Yesterday, afternoon window",
    rollingAvg3Day: 2.8,
    baseline30Day: 3.4,
    stdDev: 0.38,
    dropInStdDevs: 1.58,
    threshold: 1.5,
    responses: 22
  }
];

export const mock30DayBaseline = [
  { date: "D-30", mood: 3.7 },
  { date: "D-27", mood: 3.5 },
  { date: "D-24", mood: 3.8 },
  { date: "D-21", mood: 3.6 },
  { date: "D-18", mood: 3.4 },
  { date: "D-15", mood: 3.5 },
  { date: "D-12", mood: 3.3 },
  { date: "D-9", mood: 3.2 },
  { date: "D-6", mood: 2.9 },
  { date: "D-3", mood: 2.6 },
  { date: "Today", mood: 2.4 }
];

export const mockKeywordFrequency = [
  { word: "exams", count: 18 },
  { word: "stress", count: 12 },
  { word: "deadlines", count: 14 },
  { word: "sleep", count: 11 },
  { word: "assignments", count: 9 },
  { word: "pressure", count: 8 },
  { word: "tired", count: 7 },
  { word: "placements", count: 5 }
];

export const batches = [
  "FY BTech",
  "SY BTech",
  "TY BTech",
  "LY BTech",
  "MCA FY",
  "MCA SY",
  "MBA FY"
];

export const hostels = [
  "Hostel A (Boys)",
  "Hostel B (Boys)",
  "Hostel C (Girls)",
  "Hostel D (Girls)",
  "Day Scholar"
];

export const moodEmojis = [
  { value: 1, emoji: "😣", label: "Struggling" },
  { value: 2, emoji: "😞", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" }
];

export const getMoodColor = (mood: number): string => {
  if (mood >= 4) return "#0D9488"; // teal
  if (mood >= 3) return "#7C3AED"; // violet
  if (mood >= 2.5) return "#F59E0B"; // amber
  return "#EF4444"; // red
};

export const getMoodEmoji = (mood: number): string => {
  if (mood >= 4.5) return "😄";
  if (mood >= 3.5) return "🙂";
  if (mood >= 2.5) return "😐";
  if (mood >= 1.5) return "😞";
  return "😣";
};

export const getTrendColor = (trend: string): string => {
  switch (trend) {
    case "stable":
      return "#10B981";
    case "warning":
      return "#F59E0B";
    case "critical":
      return "#EF4444";
    default:
      return "#8B8BA8";
  }
};
