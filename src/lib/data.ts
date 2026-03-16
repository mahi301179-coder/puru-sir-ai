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
  let base: Subject[] = [];
  if (classNum >= 6 && classNum <= 10) base = subjectsClass6to10;
  else if (classNum === 11 || classNum === 12) {
    base = stream === "arts" ? subjectsClass11Arts : subjectsClass11Science;
  } else {
    base = subjectsClass6to10;
  }

  // Return a copy with dynamic chapter counts based on class
  return base.map(s => ({
    ...s,
    chapterCount: getChapters(s.id, classNum).length
  }));
}

export function getChapters(subjectId: string, classNum: number = 10): Chapter[] {
  // Mock chapters
  const chapterNames: Record<string, string[]> = {
    math: classNum === 6 
      ? ["Knowing Our Numbers", "Whole Numbers", "Playing with Numbers", "Basic Geometrical Ideas", "Understanding Elementary Shapes", "Integers", "Fractions", "Decimals", "Data Handling", "Mensuration", "Algebra", "Ratio and Proportion", "Symmetry", "Practical Geometry"]
      : classNum === 7
      ? ["Integers", "Fractions and Decimals", "Data Handling", "Simple Equations", "Lines and Angles", "The Triangle and its Properties", "Congruence of Triangles", "Comparing Quantities", "Rational Numbers", "Practical Geometry", "Perimeter and Area", "Algebraic Expressions", "Exponents and Powers", "Symmetry", "Visualising Solid Shapes"]
      : ["Number Systems", "Polynomials", "Coordinate Geometry", "Linear Equations", "Triangles", "Quadrilaterals", "Areas", "Circles", "Surface Areas & Volumes", "Statistics", "Probability", "Real Numbers", "Pair of Linear Equations", "Arithmetic Progressions", "Similar Triangles"],
    science: classNum === 6
      ? ["Components of Food", "Sorting Materials into Groups", "Separation of Substances", "Getting to Know Plants", "Body Movements", "The Living Organisms and Their Surroundings", "Motion and Measurement of Distances", "Light, Shadows and Reflections", "Electricity and Circuits", "Fun with Magnets", "Air Around Us"]
      : classNum === 7
      ? ["Nutrition in Plants", "Nutrition in Animals", "Heat", "Acids, Bases and Salts", "Physical and Chemical Changes", "Respiration in Organisms", "Transportation in Animals and Plants", "Reproduction in Plants", "Motion and Time", "Electric Current and its Effects", "Light", "Forests: Our Lifeline", "Wastewater Story"]
      : ["Matter in Our Surroundings", "Is Matter Around Us Pure", "Atoms and Molecules", "Structure of the Atom", "The Fundamental Unit of Life", "Tissues", "Motion", "Force and Laws of Motion", "Gravitation", "Work and Energy", "Sound", "Improvement in Food Resources", "Natural Resources", "Chemical Reactions", "Acids Bases and Salts", "Life Processes"],
    physics: ["Physical World", "Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work Energy and Power", "System of Particles", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"],
    chemistry: ["Some Basic Concepts", "Structure of Atom", "Classification of Elements", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry Basics", "Hydrocarbons", "Environmental Chemistry", "States of Matter", "Hydrogen", "s-Block Elements", "p-Block Elements"],
    history: ["From the Beginning of Time", "Writing and City Life", "An Empire Across Three Continents", "The Central Islamic Lands", "Nomadic Empires", "Three Orders", "Changing Cultural Traditions", "Confrontation of Cultures", "The Industrial Revolution", "Displacing Indigenous Peoples", "Paths to Modernization", "The French Revolution"],
  };
  
  const names = chapterNames[subjectId] || Array.from({ length: 10 }, (_, i) => `Class ${classNum} - ${subjectId.toUpperCase()} Chapter ${i + 1}`);
  return names.map((name, i) => ({
    id: `${subjectId}-ch-${i + 1}`,
    name,
    topicCount: Math.floor(Math.random() * 5) + 3,
    progress: Math.floor(Math.random() * 100),
  }));
}

export const pricingPlans = [
  { id: "class6-8", name: "Class 6-8", price: 299, features: ["Complete NCERT database", "AI MasterClass access", "24/7 Doubt solving", "Practice questions", "Trial included"] },
  { id: "class9-10", name: "Class 9-10", price: 399, features: ["Board Prep content", "AI MasterClass access", "24/7 Doubt solving", "Detailed explanations", "Trial included"] },
  { id: "class11-12", name: "Class 11-12", price: "499 - 699", popular: true, features: ["Competitive exam focus", "AI MasterClass access", "Higher secondary NCERT", "In-depth analytics", "Trial included"] },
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
