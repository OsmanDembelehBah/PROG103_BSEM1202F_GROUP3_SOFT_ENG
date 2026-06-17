import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { User, Linkedin, Mail, Globe, CheckCircle, Zap, Shield, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="py-20 px-4 max-w-7xl mx-auto space-y-32">
        {/* Hero */}
        <section className="text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-blue-400"
          >
            Building the Future of Personal Intelligence
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            AI LifeOS was founded on a simple belief: ambitious people shouldn't spend their energy managing their lives. They should spend it living them.
          </motion.p>
        </section>

        {/* Founder Section */}
        <section className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold">Meet the Founder</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Alhaji Osman Bah, Founder & CEO, built AI LifeOS to solve a problem he faced every day: the fragmentation of personal data across dozens of apps.
              </p>
              <p>
                With a background in software engineering and artificial intelligence, Alhaji realized that the true power of AI wasn't just in answering questions—it was in orchestrating the complex systems of modern life.
              </p>
            </div>
            <div className="flex gap-4 pt-4">
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white" data-testid="link-founder-linkedin">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white" data-testid="link-founder-email">
                <Mail className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white" data-testid="link-founder-website">
                <Globe className="h-5 w-5" />
              </a>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
              <div className="h-64 w-64 md:h-80 md:w-80 rounded-full border-4 border-white/10 bg-slate-800 flex items-center justify-center overflow-hidden relative z-10 shadow-2xl">
                <User className="h-32 w-32 text-slate-600" />
              </div>
            </div>
          </motion.div>
        </section>

        {/* Core Values */}
        <section className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Our Core Values</h2>
            <p className="text-muted-foreground">The principles that guide every feature we build.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Zap, title: "Velocity", desc: "Speed is a feature. We design for zero-latency interactions." },
              { icon: Shield, title: "Privacy First", desc: "Your life is yours. We use local encryption and strictly isolated models." },
              { icon: CheckCircle, title: "Reliability", desc: "When you offload your memory to a system, it cannot fail." },
              { icon: Sparkles, title: "Elegance", desc: "Utility without beauty is incomplete. We craft every pixel." }
            ].map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="glass-card h-full">
                  <CardContent className="p-6 space-y-4 text-center">
                    <div className="mx-auto w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400">
                      <value.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-lg">{value.title}</h3>
                    <p className="text-sm text-muted-foreground">{value.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Founder Quote */}
        <section className="max-w-4xl mx-auto text-center py-12">
          <blockquote className="text-2xl md:text-4xl font-serif italic text-white/90 leading-tight">
            "The future belongs to those who can focus. AI LifeOS exists to handle everything else."
          </blockquote>
          <p className="mt-6 text-blue-400 font-medium">— Alhaji Osman Bah</p>
        </section>
      </div>
    </PublicLayout>
  );
}