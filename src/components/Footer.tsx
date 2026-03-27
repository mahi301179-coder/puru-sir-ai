import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card py-12">
      <div className="container grid gap-8 md:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-primary">
            <GraduationCap className="h-6 w-6" /> Puru Sir
          </div>
          <p className="text-sm text-muted-foreground">Your Personal AI Teacher for Classes 6 to 12. Learn NCERT concepts with simple explanations.</p>
        </div>
        <div>
          <h4 className="mb-3 font-display text-sm font-bold text-foreground">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link>
            <Link to="/subjects" className="hover:text-primary">Subjects</Link>
            <Link to="/subscribe" className="hover:text-primary">Pricing</Link>
            <Link to="/ask-puru" className="hover:text-primary">Ask Puru Sir</Link>
          </div>
        </div>
        <div>
          <h4 className="mb-3 font-display text-sm font-bold text-foreground">Support</h4>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-primary">About Us</Link>
            <a href="#" className="hover:text-primary">Contact</a>
            <a href="#" className="hover:text-primary">Privacy Policy</a>
            <a href="#" className="hover:text-primary">Terms of Use</a>
          </div>
        </div>
        <div>
          <h4 className="mb-3 font-display text-sm font-bold text-foreground">Follow Us</h4>
          <div className="flex gap-3 text-muted-foreground">
            {["📘", "🐦", "📸", "▶️"].map((icon, i) => (
              <a key={i} href="#" className="text-xl transition-transform hover:scale-110">{icon}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="container mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
        © 2024 Puru Sir AI Learning Platform. All rights reserved.
      </div>
    </footer>
  );
}
