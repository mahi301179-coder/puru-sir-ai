import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import ncertScannerData from "@/data/ncertIndex.json";
import { BookOpen } from "lucide-react";
import { getSelectedClass } from "@/utils/classSelection";
import { getCurrentUser } from "@/utils/userManager";

export default function ChapterSelector() {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedChapter, setSelectedChapter] = useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("English");

  const classes = Object.keys(ncertScannerData);
  const user = getCurrentUser();

  useEffect(() => {
    const enforced = user ? `class${Number(user.class_selected)}` : `class${getSelectedClass()}`;
    setSelectedClass(enforced);
  }, [user]);

  const subjects = useMemo(() => {
    if (!selectedClass) return [];
    // @ts-ignore
    return Object.keys(ncertScannerData[selectedClass] || {});
  }, [selectedClass]);

  const chapters = useMemo(() => {
    if (!selectedClass || !selectedSubject) return [];
    // @ts-ignore
    return ncertScannerData[selectedClass]?.[selectedSubject] || [];
  }, [selectedClass, selectedSubject]);

  const handleStart = () => {
    if (!selectedClass || !selectedSubject || !selectedChapter) return;
    navigate("/lesson", { 
      state: { 
        class: selectedClass.replace("class", ""), 
        subject: selectedSubject, 
        chapter: selectedChapter,
        language: selectedLanguage
      } 
    });
  };

  return (
    <div className="rounded-2xl bg-card p-6 shadow-elevated">
      <h3 className="mb-4 font-display text-xl font-bold text-foreground">Start a Lesson</h3>
      
      <div className="space-y-4">
        <div>
          <Label>Class</Label>
          <Select value={selectedClass} onValueChange={(val) => { setSelectedClass(val); setSelectedSubject(""); setSelectedChapter(""); }}>
            <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={selectedClass}>{selectedClass.replace("class", "Class ")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Subject</Label>
          <Select disabled={!selectedClass} value={selectedSubject} onValueChange={(val) => { setSelectedSubject(val); setSelectedChapter(""); }}>
            <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
            <SelectContent>
              {subjects.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Chapter</Label>
          <Select disabled={!selectedSubject} value={selectedChapter} onValueChange={setSelectedChapter}>
            <SelectTrigger><SelectValue placeholder="Select chapter" /></SelectTrigger>
            <SelectContent>
              {chapters.map((ch: string) => (
                <SelectItem key={ch} value={ch}>{ch.replace(/_/g, " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Language</Label>
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Hindi">Hindi (हिन्दी)</SelectItem>
              <SelectItem value="Hinglish">Hinglish</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          disabled={!selectedChapter} 
          onClick={handleStart} 
          className="w-full gradient-primary border-0 text-primary-foreground mt-4"
        >
          <BookOpen className="mr-2 h-4 w-4" /> Start Lesson
        </Button>
      </div>
    </div>
  );
}
