export async function loadChapter(className: string | number, subject: string, chapter: string) {
  try {
    const safeSubject = subject.toLowerCase().trim();
    // The new path layout
    const filePath = `/ncert/class${className}/${safeSubject}/${chapter}.txt`;
    
    const response = await fetch(filePath);
    
    if (!response.ok) {
        console.warn(`Could not load NCERT chapter from ${filePath}`);
        return "NCERT content not found for this chapter. Please provide a general explanation.";
    }

    const text = await response.text();
    return text;
  } catch (error) {
    console.error("Error loading NCERT chapter:", error);
    return "Error loading NCERT content. Please provide a general explanation.";
  }
}
