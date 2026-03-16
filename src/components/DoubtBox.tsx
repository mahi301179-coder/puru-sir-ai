import { useState } from "react";
import { Send, Loader2, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { chatWithPuru } from "@/services/aiTeachingEngine";
import PuruAvatar from "@/components/PuruAvatar";

interface DoubtBoxProps {
  className: string;
  subject: string;
  chapter: string;
}

export default function DoubtBox({ className, subject, chapter }: DoubtBoxProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    try {
      const resp = await chatWithPuru(question, className, subject, chapter);
      setAnswer(resp);
    } catch (err) {
      setAnswer("I'm sorry, I couldn't process your question right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[2.5rem] bg-white p-8 border border-indigo-100 shadow-2xl shadow-indigo-100/50 group transition-all hover:shadow-indigo-200/50 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
          <MessageSquare size={60} />
      </div>
      
      <div className="flex items-center gap-4 mb-6 relative z-10">
        <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Sparkles className="h-6 w-6" />
        </div>
        <div>
            <h4 className="font-montserrat font-black text-slate-800 text-xl tracking-tight">Ask Puru Sir!</h4>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Instant Doubt Resolution</p>
        </div>
      </div>

      <form onSubmit={handleAsk} className="flex gap-3 mb-6 relative z-10">
        <div className="relative flex-1">
            <Input 
              value={question} 
              onChange={(e) => setQuestion(e.target.value)} 
              placeholder="Having a doubt? Just ask me!" 
              className="h-14 pl-6 pr-12 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 text-slate-700 font-medium transition-all"
            />
        </div>
        <Button type="submit" disabled={loading || !question.trim()} className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 border-0 transition-all active:scale-95">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </Button>
      </form>
      
      {answer && (
        <div className="mt-6 flex gap-6 p-8 rounded-3xl bg-indigo-50/50 border border-indigo-100 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10">
          <div className="shrink-0">
            <PuruAvatar size="sm" state="speaking" />
          </div>
          <div className="flex-1">
            <h5 className="font-montserrat font-black text-indigo-900 text-sm uppercase tracking-widest mb-3">Puru Sir says:</h5>
            <p className="text-indigo-950 font-medium leading-relaxed text-lg italic">"{answer}"</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-4 flex items-center justify-center gap-3 text-indigo-400 animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">Puru Sir is thinking...</span>
        </div>
      )}
    </div>
  );
}
