import { useState, useRef, useEffect } from "react";
import { Send, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import PuruAvatar from "@/components/PuruAvatar";
import { getSubjects, type Stream } from "@/lib/data";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

const suggestions = [
  "Explain photosynthesis",
  "What is democracy?",
  "Solve: x² + 5x + 6 = 0",
  "Newton's Laws of Motion",
  "What is the water cycle?",
];

const mockResponses = [
  "That's a great question! Let me explain this step by step...\n\nPhotosynthesis is the process by which green plants use sunlight, water, and carbon dioxide to create food (glucose) and oxygen.\n\n**The equation:**\n6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂\n\nThink of it like a recipe: plants take in carbon dioxide and water, use sunlight as energy, and produce glucose and oxygen!",
  "Let me break this down for you...\n\nDemocracy is a system of government where the power belongs to the people. The word comes from Greek: 'demos' (people) + 'kratos' (power).\n\n**Key features:**\n- Citizens choose representatives through elections\n- Rule of law applies equally\n- Fundamental rights are protected\n- Freedom of speech and expression",
  "Let's solve this step by step!\n\n**x² + 5x + 6 = 0**\n\nWe need two numbers that multiply to 6 and add to 5.\nThose numbers are 2 and 3.\n\nSo: (x + 2)(x + 3) = 0\n\nTherefore: x = -2 or x = -3 ✓",
];

export default function AskPuru() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [avatarState, setAvatarState] = useState<"idle" | "speaking" | "thinking">("idle");
  const [classNum, setClassNum] = useState(10);
  const [stream, setStream] = useState<Stream>("science");
  const [subjectId, setSubjectId] = useState("math");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const isTrialExpired = false;

  const subjects = getSubjects(classNum, stream);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim() || isTrialExpired) return;
    const userMsg: Message = { id: Date.now(), role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setAvatarState("thinking");

    setTimeout(() => {
      const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: response }]);
      setIsTyping(false);
      setAvatarState("speaking");
      setTimeout(() => setAvatarState("idle"), 2000);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="container flex flex-1 flex-col py-4">
        {/* Selectors */}
        <div className="mb-4 flex flex-wrap gap-2">
          <Select value={String(classNum)} onValueChange={v => setClassNum(Number(v))}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>{Array.from({ length: 7 }, (_, i) => i + 6).map(c => <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>)}</SelectContent>
          </Select>
          {(classNum === 11 || classNum === 12) && (
            <Select value={stream} onValueChange={v => setStream(v as Stream)}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="science">Science</SelectItem><SelectItem value="arts">Arts</SelectItem></SelectContent>
            </Select>
          )}
          <Select value={subjectId} onValueChange={setSubjectId}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>)}</SelectContent>
          </Select>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setMessages([])}><Trash2 className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="flex flex-1 gap-4">
          {/* Avatar sidebar (desktop) */}
          <div className="hidden flex-col items-center pt-8 lg:flex" style={{ width: 200 }}>
            <PuruAvatar size="md" state={avatarState} />
            <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">
              {avatarState === "thinking" ? "Hmm, let me think..." : avatarState === "speaking" ? "Here's what I found!" : "Ask me anything! 📚"}
            </p>
          </div>

          {/* Chat */}
          <div className="flex flex-1 flex-col rounded-2xl bg-card shadow-card">
            <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: "60vh" }}>
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="lg:hidden mb-4"><PuruAvatar size="md" state="idle" /></div>
                  <h3 className="mb-2 font-display text-lg font-bold text-foreground">Ask Puru Sir anything!</h3>
                  <p className="mb-6 text-sm text-muted-foreground">Get instant explanations for any NCERT topic</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestions.map((s, i) => (
                      <button key={i} onClick={() => sendMessage(s)} className="rounded-full bg-muted px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground">{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((msg) => (
                <div key={msg.id} className={`mb-3 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${msg.role === "user" ? "gradient-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                    <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="mb-3 flex justify-start">
                  <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                    <span className="animate-pulse">Puru Sir is typing...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {isTrialExpired ? (
              <div className="border-t border-border p-4 text-center text-sm text-destructive font-bold">⏰ Your free trial ended. <a href="/subscribe" className="underline">Subscribe to continue!</a></div>
            ) : (
              <div className="border-t border-border p-4">
                <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
                  <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Puru Sir a question..." className="flex-1" />
                  <Button type="submit" className="gradient-primary border-0 text-primary-foreground"><Send className="h-4 w-4" /></Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
