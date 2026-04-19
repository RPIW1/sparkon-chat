import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Shield,
  SkipForward,
  Tags,
  Video,
  Zap,
} from "lucide-react";
/**
 * HowItWorksPage — step-by-step guide + FAQ
 */
import { motion } from "motion/react";

const STEPS = [
  {
    icon: Tags,
    number: "01",
    title: "Choose Your Interests",
    desc: "Select topics you care about — gaming, music, travel, tech, philosophy. Sparkon uses these to pair you with someone you'll actually connect with.",
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
  },
  {
    icon: Zap,
    number: "02",
    title: "Get Instantly Matched",
    desc: "Our system pairs you with a compatible stranger usually within seconds. No waitlists, no profiles, no setup needed.",
    color: "text-secondary",
    bg: "bg-secondary/10",
    border: "border-secondary/20",
  },
  {
    icon: MessageCircle,
    number: "03",
    title: "Chat or Video Call",
    desc: "Go text-only or switch on your camera for a face-to-face spark. Both sides see live typing indicators. Sessions are ephemeral — nothing is ever stored.",
    color: "text-accent-foreground",
    bg: "bg-accent/10",
    border: "border-accent/20",
  },
  {
    icon: SkipForward,
    number: "04",
    title: "Skip or End Anytime",
    desc: "Not feeling it? Hit Skip to instantly jump to a new match. Click End Chat to close the session entirely. You're always in full control.",
    color: "text-muted-foreground",
    bg: "bg-muted",
    border: "border-border",
  },
];

const FEATURES = [
  { icon: Shield, label: "Content filter on every message" },
  { icon: CheckCircle2, label: "Zero sign-up or email required" },
  { icon: Video, label: "Text and video chat supported" },
];

const FAQS = [
  {
    q: "Is it anonymous?",
    a: "Yes — completely. Sparkon never asks for your name, email, or any personal information. You're matched and chat without any identity attached. Once a session ends, all messages vanish.",
  },
  {
    q: "Can I be banned?",
    a: "Yes. Violating Sparkon's rules — harassment, hate speech, explicit content, spam — results in a temporary or permanent ban. Bans are triggered by our automated filter or by user reports reviewed by our moderation team.",
  },
  {
    q: "What gets filtered?",
    a: "Every message is scanned for slurs, threats, explicit sexual content, and common harassment phrases before it's delivered. Matched content is either blocked outright or censored. The filter is updated continuously based on reported violations.",
  },
  {
    q: "Do I need an account or email?",
    a: "No. Just open Sparkon and start. No sign-up, no password, no email — ever.",
  },
  {
    q: "Are conversations stored?",
    a: "Never. Sessions are ephemeral — messages only exist while both participants are connected. Once either side disconnects, all content is permanently gone.",
  },
  {
    q: "What if someone is rude or inappropriate?",
    a: "Hover over any message and tap the flag icon to report it instantly. You can also hit End Chat or Skip to leave immediately. Reports go to our moderation team for review within 24 hours.",
  },
];

export function HowItWorksPage() {
  return (
    <div className="flex-1 flex flex-col" data-ocid="how_it_works.page">
      {/* Hero */}
      <section
        className="bg-background py-20 px-4 text-center"
        data-ocid="how_it_works.hero"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
            <Zap className="w-3.5 h-3.5 text-primary fill-current" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest">
              Four simple steps
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 text-balance">
            How Sparkon Works
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            From "open the app" to sparking a genuine conversation — here's
            exactly what happens.
          </p>
          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {FEATURES.map((f) => (
              <div
                key={f.label}
                className="inline-flex items-center gap-2 bg-card border border-border rounded-full px-4 py-1.5 text-sm text-foreground"
              >
                <f.icon className="w-3.5 h-3.5 text-secondary" />
                {f.label}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Steps */}
      <section
        className="bg-muted/30 border-y border-border py-16 px-4"
        data-ocid="how_it_works.steps_section"
      >
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 gap-4">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`bg-card border ${step.border} rounded-2xl p-6 flex gap-5 relative overflow-hidden`}
                data-ocid={`how_it_works.step.${i + 1}`}
              >
                {/* Large step number watermark */}
                <div className="absolute right-5 top-1/2 -translate-y-1/2 font-display font-bold text-7xl text-border select-none pointer-events-none leading-none">
                  {step.number}
                </div>

                <div
                  className={`w-12 h-12 rounded-xl ${step.bg} flex items-center justify-center flex-shrink-0`}
                >
                  <step.icon className={`w-5 h-5 ${step.color}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-1">
                    Step {step.number}
                  </span>
                  <h3 className="font-display font-bold text-lg text-foreground mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        className="bg-background py-16 px-4"
        data-ocid="how_it_works.faq_section"
      >
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="font-display text-3xl font-bold text-foreground mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground text-sm">
              Everything you need to know before you dive in.
            </p>
          </motion.div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="bg-card border border-border rounded-2xl p-6"
                data-ocid={`how_it_works.faq.${i + 1}`}
              >
                <h3 className="font-display font-semibold text-foreground mb-2">
                  {faq.q}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="bg-muted/30 border-t border-border py-14 px-4 text-center"
        data-ocid="how_it_works.cta_section"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Ready to Spark?
          </h2>
          <p className="text-muted-foreground mb-7 max-w-sm mx-auto text-sm">
            No sign-up. No email. Just click and connect with someone new right
            now.
          </p>
          <Link to="/">
            <Button
              size="lg"
              className="gap-2 shadow-md"
              data-ocid="how_it_works.start_chatting_button"
            >
              <Zap className="w-5 h-5 fill-current" />
              Start Chatting
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
