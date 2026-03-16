export async function loadNCERTContent(studentClass: string | number, subject: string) {
  try {
    const safeSubject = subject.toLowerCase().trim();
    // Use 'maths' for 11 and 12 as requested, standardizing to 'math' or 'maths' could be complex so we follow the file strictly.
    const filePath = `/ncert/class${studentClass}/${safeSubject}.txt`;
    
    const response = await fetch(filePath);
    
    if (!response.ok) {
        console.warn(`Could not load NCERT content from ${filePath}`);
        return "NCERT content not found for this class and subject. Please provide a general explanation.";
    }

    const text = await response.text();
    return text;
  } catch (error) {
    console.error("Error loading NCERT content:", error);
    return "Error loading NCERT content. Please provide a general explanation.";
  }
}
