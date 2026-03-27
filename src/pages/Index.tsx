import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Brain, BarChart3, MessageCircle, Sparkles, Users, Award, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { pricingPlans, getSubjects } from "@/lib/data";
import heroIllustration from "@/assets/hero-illustration.png";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

const features = [
  { icon: Brain, title: "AI Tutor 24/7", desc: "Ask doubts anytime, get instant explanations from Puru Sir avatar" },
  { icon: BookOpen, title: "Concept-Based Learning", desc: "Clear, simple explanations for every NCERT topic" },
  { icon: Sparkles, title: "Interactive Diagrams", desc: "Visual learning for better understanding" },
  { icon: BarChart3, title: "Practice & Revision", desc: "Chapter-wise questions and progress tracking" },
];

const steps = [
  { icon: Users, title: "Create your free account", desc: "Sign up in 30 seconds" },
  { icon: BookOpen, title: "Choose your class & subjects", desc: "Pick what you want to learn" },
  { icon: MessageCircle, title: "Ask Puru Sir any question", desc: "Get instant AI-powered explanations" },
  { icon: Award, title: "Track your progress", desc: "See your improvement over time" },
];

const testimonials = [
  { name: "Riya", class: "Class 10", text: "Puru Sir explains concepts better than textbooks. My grades improved!", avatar: "👩‍🎓" },
  { name: "Arjun", class: "Class 12", text: "The AI tutor helps me understand difficult topics easily.", avatar: "👨‍🎓" },
  { name: "Priya", class: "Class 8", text: "Best learning platform for NCERT concepts. The avatar makes learning fun!", avatar: "👧" },
];

export default function Index() {
  const navigate = useNavigate();
  const classes = Array.from({ length: 7 }, (_, i) => String(i + 6));
  const [selectedClass, setSelectedClass] = useState<string>("10");
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="gradient-hero overflow-hidden">
        <div className="container grid min-h-[85vh] items-center gap-8 py-16 md:grid-cols-2">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent">
              <Clock className="h-4 w-4" /> 3-Day Free Trial
            </motion.div>
            <motion.h1 variants={fadeUp} className="mb-4 font-display text-4xl font-extrabold leading-tight text-foreground md:text-5xl lg:text-6xl">
              Puru Sir — Your Personal <span className="text-primary">AI Teacher</span> for Classes 6 to 12
            </motion.h1>
            <motion.p variants={fadeUp} className="mb-8 max-w-lg text-lg text-muted-foreground">
              Understand NCERT concepts with simple explanations, diagrams, and practice questions from your AI teacher. <strong className="text-accent">Start with 3-day free trial!</strong>
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3">
              <Link to="/signup"><Button size="lg" className="gradient-primary border-0 text-lg text-primary-foreground shadow-elevated">Start Free Trial</Button></Link>
              <a href="#pricing"><Button size="lg" variant="outline" className="text-lg">View Pricing</Button></a>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="h-11 rounded-xl border border-border bg-background px-3 text-sm font-bold"
              >
                {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
              <Button
                size="lg"
                className="text-lg"
                onClick={() => {
                  const user = (window as any).localStorage.getItem("puru_current_user_id");
                  if (user) {
                    navigate("/payment", { state: { classOverride: selectedClass } });
                  } else {
                    (window as any).localStorage.setItem("purusir_selected_class_for_payment", selectedClass);
                    navigate("/signup", { state: { classPreselect: selectedClass, payAfterSignup: true } });
                  }
                }}
              >
                Instant Pay
              </Button>
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center justify-center gap-6"
          >
            <img
              src={heroIllustration}
              alt="Education illustration"
              className="w-full max-w-md animate-float"
            />
            <div className="flex justify-center">
              <PuruAvatar size="md" state="waving" message="Hi! Ready to learn? 🎉" showBubble />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center">
            <motion.h2 variants={fadeUp} className="mb-3 font-display text-3xl font-bold text-foreground md:text-4xl">Why Students Love Puru Sir</motion.h2>
            <motion.p variants={fadeUp} className="mb-12 text-muted-foreground">Powered by AI, designed for NCERT learning</motion.p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp} className="group rounded-2xl bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated">
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-display text-lg font-bold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="gradient-hero py-20">
        <div className="container">
          <h2 className="mb-12 text-center font-display text-3xl font-bold text-foreground md:text-4xl">How It Works</h2>
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((s, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full gradient-primary text-primary-foreground text-xl font-bold shadow-elevated">
                  {i + 1}
                </div>
                <div className="mx-auto mb-3 inline-flex rounded-xl bg-card p-3 shadow-card">
                  <s.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-1 font-display text-lg font-bold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects Coverage */}
      <section id="subjects" className="py-20">
        <div className="container">
          <h2 className="mb-3 text-center font-display text-3xl font-bold md:text-4xl">Subjects We Cover</h2>
          <p className="mb-10 text-center text-muted-foreground">Complete NCERT curriculum from Class 6 to 12</p>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Class 6-10", subjects: getSubjects(10) },
              { title: "Class 11-12 Science", subjects: getSubjects(11, "science") },
              { title: "Class 11-12 Arts", subjects: getSubjects(11, "arts") },
            ].map((group) => (
              <div key={group.title} className="rounded-2xl bg-card p-6 shadow-card">
                <h3 className="mb-4 font-display text-lg font-bold text-primary">{group.title}</h3>
                <div className="space-y-3">
                  {group.subjects.map((s) => (
                    <div key={s.id} className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-2.5 text-sm font-medium text-foreground">
                      <span className="text-lg">{s.icon}</span> {s.name}
                      <span className="ml-auto text-xs text-muted-foreground">{s.chapterCount} ch.</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="gradient-hero py-20">
        <div className="container">
          <h2 className="mb-10 text-center font-display text-3xl font-bold md:text-4xl">What Students Say</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="rounded-2xl bg-card p-6 shadow-card">
                <p className="mb-4 text-foreground italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{t.avatar}</span>
                  <div>
                    <p className="font-bold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.class}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="container">
          <h2 className="mb-3 text-center font-display text-3xl font-bold md:text-4xl">Simple, Student-Friendly Pricing</h2>
          <p className="mb-2 text-center text-muted-foreground">Start learning with a 3-day free trial</p>
          <div className="mx-auto mb-10 max-w-sm rounded-full bg-accent/10 py-2 text-center text-sm font-bold text-accent">🎁 Start with 3-day free trial!</div>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
            {pricingPlans.map((plan) => (
              <div key={plan.id} className={`relative rounded-2xl bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated ${plan.popular ? "ring-2 ring-accent" : ""}`}>
                {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-accent px-4 py-1 text-xs font-bold text-accent-foreground">Most Popular</div>}
                <h3 className="mb-1 font-display text-lg font-bold text-foreground">{plan.name}</h3>
                <div className="mb-4"><span className="font-display text-3xl font-extrabold text-primary">₹{plan.price}</span><span className="text-sm text-muted-foreground">/month</span></div>
                <ul className="mb-6 space-y-2">
                  {plan.features.map((f, i) => <li key={i} className="flex items-center gap-2 text-sm text-foreground"><span className="text-accent">✓</span>{f}</li>)}
                </ul>
                <Link to="/signup"><Button className="w-full gradient-primary border-0 text-primary-foreground">Start Free Trial</Button></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
