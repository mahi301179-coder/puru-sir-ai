// Subject and curriculum data for the platform

export type Stream = "science" | "arts";

export interface Subject {
  id: string;
  name: string;
  icon: string;
  chapterCount: number;
  color: string;
}

export interface Chapter {
  id: string;
  name: string;
  topicCount: number;
  progress: number;
}

const subjectsClass6to10: Subject[] = [
  { id: "math", name: "Mathematics", icon: "📐", chapterCount: 15, color: "hsl(224, 73%, 33%)" },
  { id: "science", name: "Science", icon: "🔬", chapterCount: 16, color: "hsl(160, 60%, 40%)" },
  { id: "social", name: "Social Science", icon: "🌍", chapterCount: 12, color: "hsl(38, 92%, 50%)" },
  { id: "english", name: "English", icon: "📖", chapterCount: 10, color: "hsl(280, 60%, 50%)" },
  { id: "hindi", name: "Hindi", icon: "📝", chapterCount: 10, color: "hsl(0, 70%, 55%)" },
];

const subjectsClass11Science: Subject[] = [
  { id: "physics", name: "Physics", icon: "⚡", chapterCount: 15, color: "hsl(224, 73%, 33%)" },
  { id: "chemistry", name: "Chemistry", icon: "🧪", chapterCount: 14, color: "hsl(160, 60%, 40%)" },
  { id: "math11", name: "Mathematics", icon: "📐", chapterCount: 16, color: "hsl(38, 92%, 50%)" },
  { id: "biology", name: "Biology", icon: "🧬", chapterCount: 13, color: "hsl(280, 60%, 50%)" },
  { id: "english11", name: "English", icon: "📖", chapterCount: 8, color: "hsl(0, 70%, 55%)" },
];

const subjectsClass11Arts: Subject[] = [
  { id: "history", name: "History", icon: "🏛️", chapterCount: 12, color: "hsl(224, 73%, 33%)" },
  { id: "geography", name: "Geography", icon: "🗺️", chapterCount: 10, color: "hsl(160, 60%, 40%)" },
  { id: "polsci", name: "Political Science", icon: "⚖️", chapterCount: 10, color: "hsl(38, 92%, 50%)" },
  { id: "economics", name: "Economics", icon: "📊", chapterCount: 10, color: "hsl(280, 60%, 50%)" },
  { id: "englisharts", name: "English", icon: "📖", chapterCount: 8, color: "hsl(0, 70%, 55%)" },
  { id: "hindiarts", name: "Hindi", icon: "📝", chapterCount: 8, color: "hsl(340, 60%, 50%)" },
];

export function getSubjects(classNum: number, stream?: Stream): Subject[] {
  if (classNum >= 6 && classNum <= 10) return subjectsClass6to10;
  if (classNum === 11 || classNum === 12) {
    return stream === "arts" ? subjectsClass11Arts : subjectsClass11Science;
  }
  return subjectsClass6to10;
}

export function getChapters(subjectId: string): Chapter[] {
  // Mock chapters
  const chapterNames: Record<string, string[]> = {
    math: ["Number Systems", "Polynomials", "Coordinate Geometry", "Linear Equations", "Triangles", "Quadrilaterals", "Areas", "Circles", "Surface Areas & Volumes", "Statistics", "Probability", "Real Numbers", "Pair of Linear Equations", "Arithmetic Progressions", "Similar Triangles"],
    science: ["Matter in Our Surroundings", "Is Matter Around Us Pure", "Atoms and Molecules", "Structure of the Atom", "The Fundamental Unit of Life", "Tissues", "Motion", "Force and Laws of Motion", "Gravitation", "Work and Energy", "Sound", "Improvement in Food Resources", "Natural Resources", "Chemical Reactions", "Acids Bases and Salts", "Life Processes"],
    physics: ["Physical World", "Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work Energy and Power", "System of Particles", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"],
    chemistry: ["Some Basic Concepts", "Structure of Atom", "Classification of Elements", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry Basics", "Hydrocarbons", "Environmental Chemistry", "States of Matter", "Hydrogen", "s-Block Elements", "p-Block Elements"],
    history: ["From the Beginning of Time", "Writing and City Life", "An Empire Across Three Continents", "The Central Islamic Lands", "Nomadic Empires", "Three Orders", "Changing Cultural Traditions", "Confrontation of Cultures", "The Industrial Revolution", "Displacing Indigenous Peoples", "Paths to Modernization", "The French Revolution"],
  };
  
  const names = chapterNames[subjectId] || Array.from({ length: 10 }, (_, i) => `Chapter ${i + 1}`);
  return names.map((name, i) => ({
    id: `${subjectId}-ch-${i + 1}`,
    name,
    topicCount: Math.floor(Math.random() * 5) + 3,
    progress: Math.floor(Math.random() * 100),
  }));
}

export const pricingPlans = [
  { id: "class6-10", name: "Class 6-10 Access", price: 499, features: ["All 5 subjects", "AI tutoring 24/7", "Practice questions", "Progress tracking", "Chapter-wise tests"] },
  { id: "class11", name: "Class 11 Access", price: 599, features: ["All streams (Science/Arts)", "AI tutoring 24/7", "Chapter-wise tests", "Concept explanations", "Doubt solving"] },
  { id: "class12", name: "Class 12 Access", price: 699, popular: true, features: ["Board exam prep", "AI tutor + mock tests", "Previous year papers", "Revision notes", "Priority support"] },
];

export const mockStudent = {
  name: "Ravi Kumar",
  email: "ravi@example.com",
  class: 10,
  stream: undefined as Stream | undefined,
  chaptersCompleted: 12,
  totalChapters: 45,
  questionsAttempted: 234,
  accuracy: 78,
  studyHours: 12.5,
  streak: 5,
  subscriptionStatus: "trial" as "trial" | "active" | "expired",
  trialEnd: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
};
