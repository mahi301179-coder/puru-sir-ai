import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function About() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="py-16">
        <div className="container">
          <div className="mx-auto max-w-3xl rounded-2xl bg-card p-6 shadow-card md:p-10">
            <h1 className="mb-2 font-display text-3xl font-extrabold text-foreground md:text-4xl">
              About Us
            </h1>
            <p className="mb-8 text-muted-foreground">
              Learn more about the purpose, people, and vision behind{" "}
              <strong>Puru-Sir.ai</strong>.
            </p>

            <div className="prose prose-zinc max-w-none dark:prose-invert prose-strong:text-foreground">
              <p>
                <strong>Puru-Sir.ai</strong> is an AI-powered educational platform
                developed by <strong>Smart Coaching Classes</strong> with the
                vision of making high-quality learning accessible, structured,
                and engaging for students studying under the NCERT curriculum.
              </p>

              <p>
                The academic foundation of this platform has been created by two
                experienced educators from Smart Coaching Classes —{" "}
                <strong>Mr. Purushottam Laxmanrao Waghmare</strong> and{" "}
                <strong>Mrs. Rajkanya Purushottam Waghmare</strong>.
              </p>

              <p>
                Both educators hold a{" "}
                <strong>Master of Science (M.Sc.) in Mathematics</strong> along
                with a <strong>Bachelor of Education (B.Ed.)</strong>, and have
                many years of teaching experience guiding students in Mathematics
                and other academic subjects. Their teaching philosophy strongly
                emphasizes concept clarity, logical understanding, and effective
                preparation for school and board examinations.
              </p>

              <p>
                After years of classroom teaching, they recognized that many
                students struggle to understand textbook concepts without proper
                explanation and visual support. To solve this challenge, they
                created <strong>Puru-Sir.ai</strong> by combining their teaching
                experience with modern Artificial Intelligence technology.
              </p>

              <p>
                The platform converts NCERT-based learning material into
                structured lessons that include clear explanations, examples,
                diagrams, visual learning elements, and practice questions so
                that students can understand concepts more effectively and build
                strong academic foundations.
              </p>

              <p>
                <strong>
                  Puru-Sir.ai is an indigenous educational innovation and
                  original idea developed by Smart Coaching Classes.
                </strong>
              </p>

              <p>
                This platform is the intellectual property and digital product
                of <strong>Smart Coaching Classes</strong>. Any unauthorized
                copying, reproduction, imitation of the platform, misuse of its
                concept, or replication of its content, structure, or teaching
                methodology may lead to legal action under applicable copyright
                and intellectual property laws.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

