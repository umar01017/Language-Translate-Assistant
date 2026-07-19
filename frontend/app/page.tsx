"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { FeaturesSection } from "@/components/landing/features-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FloatingMicrophone } from "@/components/animations/floating-microphone";
import { TypingEffect } from "@/components/animations/typing-effect";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen gradient-bg">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-violet-500/10 text-sm mb-8">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Powered by Groq AI
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-white via-violet-200 to-indigo-300 bg-clip-text text-transparent">
                Break Language
              </span>
              <br />
              <TypingEffect
                texts={["Barriers Instantly", "With AI Voice", "Across 50+ Languages", "In Real-Time"]}
                className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent"
              />
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              PolyVoice AI combines cutting-edge speech recognition with neural translation
              to deliver seamless cross-language communication.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link href="/signup">
                <Button size="lg" className="text-base px-8">
                  Start Translating Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg" className="text-base px-8">
                  View Demo
                </Button>
              </Link>
            </div>

            <FloatingMicrophone />
          </motion.div>

          {/* Glass cards */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid md:grid-cols-3 gap-6 mt-20"
          >
            {[
              { stat: "50+", label: "Languages Supported" },
              { stat: "99.2%", label: "Translation Accuracy" },
              { stat: "<100ms", label: "Response Time" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                whileHover={{ y: -5, scale: 1.02 }}
                className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl"
              >
                <div className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  {item.stat}
                </div>
                <div className="text-sm text-muted-foreground mt-1">{item.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
      <Footer />
    </div>
  );
}
