import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Heart,
  HeartHandshake,
  Lock,
  Phone,
  Shield,
  UserX,
  Zap,
} from "lucide-react";
/**
 * SafetyPage — guidelines, moderation, reporting flow, and crisis resources.
 */
import { motion } from "motion/react";

const SAFETY_TIPS = [
  {
    icon: Lock,
    title: "Never Share Personal Info",
    desc: "Don't share your real name, address, phone number, email, social media handles, or any identifying details with strangers.",
  },
  {
    icon: AlertTriangle,
    title: "Trust Your Instincts",
    desc: "If a conversation makes you uncomfortable, end it immediately. You don't owe anyone a reply — your safety comes first.",
  },
  {
    icon: Flag,
    title: "Use the Report Button",
    desc: "See something that violates our rules? Hit the flag icon on any message. Every report is reviewed by our moderation team.",
  },
  {
    icon: HeartHandshake,
    title: "Be Kind & Respectful",
    desc: "Sparkon works best when everyone is genuine. Treat others how you'd want to be treated — real connection starts with respect.",
  },
];

const POLICY_ITEMS = [
  { forbidden: true, label: "Explicit sexual content involving minors (CSAM)" },
  { forbidden: true, label: "Harassment, threats, or targeted abuse" },
  {
    forbidden: true,
    label: "Hate speech based on race, religion, gender, or sexuality",
  },
  { forbidden: true, label: "Spam, scam links, or malicious software" },
  { forbidden: true, label: "Unsolicited explicit or sexual content" },
  { forbidden: false, label: "Respectful debate and open discussion" },
  { forbidden: false, label: "Sharing hobbies, interests, and creative work" },
  { forbidden: false, label: "Casual conversation and light-hearted banter" },
  {
    forbidden: false,
    label: "Video and text chat within community guidelines",
  },
];

const HOW_WE_MODERATE = [
  {
    icon: Shield,
    title: "Automated Content Filter",
    desc: "Every message is scanned against a blocklist before it's delivered. Slurs, threats, and explicit content are caught and blocked in real time.",
  },
  {
    icon: Flag,
    title: "User Report Queue",
    desc: "User reports go directly to a moderation queue. Repeat offenders are escalated for immediate action — no report is ignored.",
  },
  {
    icon: Eye,
    title: "Human Review",
    desc: "Flagged content and reported users are reviewed by human moderators. We make judgment calls that automated filters can't.",
  },
];

const REPORT_STEPS = [
  {
    icon: Flag,
    step: "01",
    title: "You Hit Report",
    desc: "Hover over any message in the chat window and tap the flag icon. You can report any message — no explanation needed.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Clock,
    step: "02",
    title: "Immediate Review Queued",
    desc: "The report is instantly added to our moderation queue. The flagged session is logged and the content is preserved for review.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    icon: Eye,
    step: "03",
    title: "Moderation Team Reviews",
    desc: "A human moderator reviews the flagged content, checks the user's history, and decides on the appropriate action — within 24 hours.",
    color: "text-accent-foreground",
    bg: "bg-accent/10",
  },
  {
    icon: Ban,
    step: "04",
    title: "Action Taken",
    desc: "If the report is upheld: the user receives a warning, temporary suspension, or permanent ban depending on the severity and repeat history.",
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
  {
    icon: UserX,
    step: "05",
    title: "You Stay Protected",
    desc: "You'll never be re-matched with a banned user. Your identity remains fully anonymous throughout — reporters are never identified to the reported user.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
];

const CRISIS_RESOURCES = [
  {
    icon: Phone,
    name: "Crisis Text Line",
    detail: "Text HOME to 741741",
    desc: "Free, 24/7 crisis counseling via text for anyone in emotional distress.",
    href: "https://www.crisistextline.org",
    badgeColor: "bg-secondary/10 text-secondary border-secondary/20",
  },
  {
    icon: Heart,
    name: "National Suicide Prevention Lifeline",
    detail: "Call or text 988",
    desc: "Free, confidential support for people in distress. Available 24/7 in the US.",
    href: "https://988lifeline.org",
    badgeColor: "bg-destructive/10 text-destructive border-destructive/20",
  },
  {
    icon: Shield,
    name: "RAINN Sexual Assault Hotline",
    detail: "1-800-656-4673",
    desc: "24/7 confidential support from trained staff for survivors of sexual violence.",
    href: "https://www.rainn.org",
    badgeColor: "bg-primary/10 text-primary border-primary/20",
  },
  {
    icon: HeartHandshake,
    name: "Crisis Support International",
    detail: "findahelpline.com",
    desc: "Global directory of crisis and mental health helplines by country.",
    href: "https://findahelpline.com",
    badgeColor: "bg-accent/10 text-accent-foreground border-accent/20",
  },
];

export function SafetyPage() {
  return (
    <div className="flex-1 flex flex-col" data-ocid="safety.page">
      {/* Hero */}
      <section
        className="bg-background py-20 px-4 text-center"
        data-ocid="safety.hero"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto"
        >
          <div className="inline-flex w-16 h-16 items-center justify-center rounded-2xl bg-secondary/10 mb-6 mx-auto">
            <Shield className="w-7 h-7 text-secondary" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 text-balance">
            Your Safety is Our Priority
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Sparkon is built with safety at its core. Here's how we protect you,
            how to protect yourself, and what to do when something goes wrong.
          </p>
        </motion.div>
      </section>

      {/* Safety tips */}
      <section
        className="bg-muted/30 border-y border-border py-16 px-4"
        data-ocid="safety.tips_section"
      >
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-2xl font-bold text-foreground text-center mb-10"
          >
            Stay Safe — Golden Rules
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SAFETY_TIPS.map((tip, i) => (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 flex gap-4"
                data-ocid={`safety.tip.${i + 1}`}
              >
                <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <tip.icon className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Content policy */}
      <section
        className="bg-background py-16 px-4"
        data-ocid="safety.policy_section"
      >
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Content Policy
            </h2>
            <p className="text-muted-foreground text-sm">
              Violating these rules results in removal from Sparkon.
            </p>
          </motion.div>
          <div className="space-y-2">
            {POLICY_ITEMS.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={[
                  "flex items-start gap-3 px-5 py-3.5 rounded-xl border text-sm font-medium",
                  item.forbidden
                    ? "bg-destructive/5 border-destructive/20 text-destructive"
                    : "bg-accent/5 border-accent/20 text-foreground",
                ].join(" ")}
                data-ocid={`safety.policy_item.${i + 1}`}
              >
                <span className="mt-0.5 flex-shrink-0 font-bold">
                  {item.forbidden ? "✗" : "✓"}
                </span>
                {item.label}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How we moderate */}
      <section
        className="bg-muted/30 border-y border-border py-16 px-4"
        data-ocid="safety.moderation_section"
      >
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-2xl font-bold text-foreground text-center mb-10"
          >
            How We Moderate
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_WE_MODERATE.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4"
                data-ocid={`safety.moderation_card.${i + 1}`}
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What happens when you report */}
      <section
        className="bg-background py-16 px-4"
        data-ocid="safety.report_flow_section"
      >
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-4">
              <Flag className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                Reporting
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              What Happens When You Report?
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Every report triggers a real process. Here's exactly what happens
              after you hit that flag.
            </p>
          </motion.div>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-6 top-8 bottom-8 w-px bg-border hidden sm:block" />

            <div className="space-y-5">
              {REPORT_STEPS.map((step, i) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-5 relative"
                  data-ocid={`safety.report_step.${i + 1}`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${step.bg} flex items-center justify-center flex-shrink-0 z-10`}
                  >
                    <step.icon className={`w-5 h-5 ${step.color}`} />
                  </div>
                  <div className="flex-1 pt-1.5 bg-card border border-border rounded-2xl px-5 py-4 ml-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                        Step {step.step}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-foreground mb-1">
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

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-6 bg-secondary/5 border border-secondary/20 rounded-2xl px-6 py-4 flex items-start gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                Your anonymity is protected.
              </span>{" "}
              The person you report is never told who reported them. Your
              identity stays completely anonymous throughout the entire process.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Crisis resources */}
      <section
        className="bg-muted/30 border-y border-border py-16 px-4"
        data-ocid="safety.crisis_section"
      >
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-destructive/10 mb-4 mx-auto">
              <Heart className="w-5 h-5 text-destructive" />
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Need Support Right Now?
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              If you or someone you know is in crisis, please reach out to one
              of these free, confidential resources. Help is available 24/7.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CRISIS_RESOURCES.map((resource, i) => (
              <motion.a
                key={resource.name}
                href={resource.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card border border-border rounded-2xl p-6 flex gap-4 hover:border-primary/40 transition-smooth group"
                data-ocid={`safety.crisis_resource.${i + 1}`}
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-primary/20 transition-smooth">
                  <resource.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1.5 flex-wrap">
                    <h3 className="font-semibold text-foreground leading-tight">
                      {resource.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className={`text-xs flex-shrink-0 ${resource.badgeColor}`}
                    >
                      {resource.detail}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {resource.desc}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-xs text-muted-foreground mt-8"
          >
            Resources are provided for informational purposes. Sparkon is not
            affiliated with any of these organizations.
          </motion.p>
        </div>
      </section>

      {/* CTA */}
      <section
        className="bg-background py-14 px-4 text-center"
        data-ocid="safety.cta_section"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Safe by Design. Fun by Nature.
          </h2>
          <p className="text-muted-foreground mb-7 max-w-md mx-auto text-sm">
            Now that you know how we keep things safe, dive in and spark a
            genuine connection.
          </p>
          <Link to="/">
            <Button
              size="lg"
              className="gap-2 shadow-md"
              data-ocid="safety.start_chatting_button"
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
