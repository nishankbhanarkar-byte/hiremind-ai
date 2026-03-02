"use client";

import { useState } from "react";
import { CheckCircle2, PlayCircle, BarChart3, ScanFace, Building2, Star, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Home() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string, price: string } | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success">("idle");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);

  const handleDummyPayment = (planName: string, price: string) => {
    setSelectedPlan({ name: planName, price });
    setShowPaymentModal(true);
    setPaymentStatus("processing");
    // Simulate a payment taking 2.5 seconds
    setTimeout(() => {
      setPaymentStatus("success");
    }, 2500);
  };
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-xl">H</div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">HireMind AI</span>
          </div>
          <nav className="hidden md:flex gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Features</a>
            <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Testimonials</a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-4">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="hidden md:block text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Log in</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-brand-500/20">
                  Get Started
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
              <Link href="/interview" className="hidden sm:flex items-center gap-1 bg-brand-100 hover:bg-brand-200 text-brand-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </SignedIn>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-40 overflow-hidden bg-white">
          {/* Animated Background Elements */}
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob" style={{ animationDelay: "2s" }}></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob" style={{ animationDelay: "4s" }}></div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-200 text-brand-700 text-sm font-semibold mb-8 shadow-sm">
                <span className="flex h-2.5 w-2.5 rounded-full bg-brand-600 animate-pulse"></span>
                New: Realistic AI Avatars Available
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1]">
                Master Your Interview With <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600">AI Recruiters</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                Land your dream job with confidence. HireMind AI provides realistic interview simulations, real-time feedback, and actionable insights.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10">
                <SignedIn>
                  <Link href="/interview" className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl text-lg font-bold transition-all shadow-xl shadow-brand-500/30 hover:shadow-brand-500/40 hover:-translate-y-1 flex items-center justify-center gap-2">
                    Start Practicing Free
                  </Link>
                </SignedIn>
                <SignedOut>
                  <SignUpButton mode="modal">
                    <button className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl text-lg font-bold transition-all shadow-xl shadow-brand-500/30 hover:shadow-brand-500/40 hover:-translate-y-1 flex items-center justify-center gap-2">
                      Start Practicing Free
                    </button>
                  </SignUpButton>
                </SignedOut>
                <button onClick={() => setShowDemoModal(true)} className="w-full sm:w-auto px-8 py-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 rounded-2xl text-lg font-bold transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:-translate-y-1">
                  <PlayCircle className="w-6 h-6 text-brand-600" />
                  Watch Demo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Preview Section */}
        <section className="py-20 bg-slate-50 border-y border-slate-100">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Your Personal Interview Command Center</h2>
              <p className="text-lg text-slate-600">Track your progress, review past sessions, and get personalized recommendations all in one place.</p>
            </div>
            <div className="relative max-w-5xl mx-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-indigo-500 rounded-2xl blur opacity-20"></div>
              <div className="relative bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col items-center justify-center p-8 min-h-[400px]">
                {/* Placeholder for Dashboard Image/Component */}
                <BarChart3 className="w-16 h-16 text-brand-300 mb-4" />
                <h3 className="text-xl font-semibold text-slate-800 mb-2">Dashboard Preview</h3>
                <p className="text-slate-500 text-center max-w-md">
                  Interactive performance analytics, session recordings, and custom learning paths will be displayed here.
                </p>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col items-center">
                    <span className="text-2xl font-bold text-slate-900">85%</span>
                    <span className="text-sm text-slate-500">Avg. Confidence</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col items-center">
                    <span className="text-2xl font-bold text-slate-900">12</span>
                    <span className="text-sm text-slate-500">Interviews Completed</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col items-center">
                    <span className="text-2xl font-bold text-brand-600">Top 10%</span>
                    <span className="text-sm text-slate-500">Technical Skills</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-brand-600 font-semibold tracking-wide uppercase text-sm mb-3">Core Features</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Everything you need to succeed</h3>
              <p className="text-lg text-slate-600">Our advanced AI analyzes every aspect of your performance to ensure you're ready for the real thing.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {/* Feature 1 */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-bl-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-125"></div>
                <div className="w-14 h-14 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center mb-6 relative">
                  <ScanFace className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3 relative group-hover:text-brand-600 transition-colors">Real-Time Facial Analysis</h4>
                <p className="text-slate-600 leading-relaxed relative">
                  Our AI monitors your eye contact, expressions, and posture during the interview to provide actionable body language feedback.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-125"></div>
                <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6 relative">
                  <BarChart3 className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3 relative group-hover:text-green-600 transition-colors">Confidence Scoring</h4>
                <p className="text-slate-600 leading-relaxed relative">
                  Get a comprehensive breakdown of your vocal tone, speaking pace, and hesitation markers with our proprietary confidence matrix.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-125"></div>
                <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 relative">
                  <Building2 className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3 relative group-hover:text-purple-600 transition-colors">Industry-Specific Scenarios</h4>
                <p className="text-slate-600 leading-relaxed relative">
                  Choose from thousands of tailored interview scenarios across Software Engineering, Product Management, Finance, and more.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-24 bg-slate-900 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-brand-400 font-semibold tracking-wide uppercase text-sm mb-3">Success Stories</h2>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">Trusted by top candidates</h3>
              <p className="text-lg text-slate-400">Join thousands of professionals who landed their dream roles using HireMind AI.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-slate-300 mb-6 italic">"The confidence scoring completely changed how I approach behavioral questions. I landed a senior role at Google two weeks after using the platform."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center font-bold">SJ</div>
                  <div>
                    <div className="font-semibold text-white">Sarah Jenkins</div>
                    <div className="text-sm text-slate-400">Software Engineer @ Google</div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-slate-300 mb-6 italic">"The industry-specific interviews for Product Management were incredibly accurate to what I actually experienced in my loops."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center font-bold">MR</div>
                  <div>
                    <div className="font-semibold text-white">Michael Rodriguez</div>
                    <div className="text-sm text-slate-400">Product Manager @ Stripe</div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 md:col-span-2 lg:col-span-1">
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-slate-300 mb-6 italic">"The facial analysis feedback made me realize I was frowning when thinking. Fixing that single habit improved my immediate feedback drastically."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center font-bold">AK</div>
                  <div>
                    <div className="font-semibold text-white">Aisha Khan</div>
                    <div className="text-sm text-slate-400">Financial Analyst @ Goldman Sachs</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 bg-slate-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-brand-600 font-semibold tracking-wide uppercase text-sm mb-3">Simple Pricing</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Invest in your career</h3>
              <p className="text-lg text-slate-600">No hidden fees or complex tiers. Get unlimited access to elevate your interview skills.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Basic Plan */}
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col h-full">
                <div className="text-center mb-8">
                  <h4 className="text-2xl font-bold text-slate-900 mb-2">Basic Plan</h4>
                  <div className="flex justify-center items-baseline gap-1 animate-in slide-in-from-bottom-2 duration-500">
                    <span className="text-5xl font-extrabold text-slate-900">₹999</span>
                    <span className="text-xl font-medium text-slate-500">/mo</span>
                  </div>
                  <p className="text-slate-500 mt-4">Essential tools to start practicing.</p>
                </div>

                <ul className="space-y-4 mb-8 flex-1">
                  {[
                    "10 AI Mock Interviews per month",
                    "Basic Text Analysis",
                    "Standard Interview Scenarios",
                    "Email Support"
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-slate-400 flex-shrink-0" />
                      <span className="text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleDummyPayment("Basic Plan", "₹999")}
                  className="w-full py-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xl font-bold text-lg transition-colors shadow-sm flex justify-center items-center gap-2"
                >
                  Get Started
                </button>
              </div>

              {/* Pro Plan */}
              <div className="bg-white rounded-3xl p-8 border-2 border-brand-200 shadow-2xl relative transform transition-all hover:-translate-y-2 hover:shadow-brand-500/20 flex flex-col h-full">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 bg-gradient-to-r from-brand-600 to-indigo-600 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg transform rotate-3">
                  Most Popular
                </div>
                <div className="text-center mb-8">
                  <h4 className="text-2xl font-bold text-slate-900 mb-2">Pro Plan</h4>
                  <div className="flex justify-center items-baseline gap-1 animate-in slide-in-from-bottom-2 duration-500">
                    <span className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">₹1,999</span>
                    <span className="text-xl font-medium text-slate-500">/mo</span>
                  </div>
                  <p className="text-slate-500 mt-4">Everything you need to master your interviews.</p>
                </div>

                <ul className="space-y-4 mb-8 flex-1">
                  {[
                    "Unlimited AI Mock Interviews",
                    "Advanced Facial & Voice Analysis",
                    "Detailed Confidence Scoring",
                    "Industry-Specific Scenarios",
                    "Session Recording & Playback",
                    "Priority 24/7 Support"
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-brand-600 flex-shrink-0" />
                      <span className="text-slate-800 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleDummyPayment("Pro Plan", "₹1,999")}
                  className="w-full py-4 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white rounded-xl font-bold text-lg transition-colors shadow-lg shadow-brand-500/30 flex justify-center items-center gap-2"
                >
                  Upgrade to Pro
                </button>
                <p className="text-center text-xs text-slate-400 mt-4">Simulated Dummy Payment. Cancel anytime.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowLoginModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center border border-slate-100 relative" onClick={e => e.stopPropagation()}>
            <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <span className="font-bold text-2xl text-brand-600">H</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h3>
            <p className="text-slate-500 text-sm mb-6">Login functionality will be powered by Clerk Auth in the next upgrade.</p>
            <button onClick={() => setShowLoginModal(false)} className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold transition-colors">Close</button>
          </div>
        </div>
      )}

      {/* Demo Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowDemoModal(false)}>
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full aspect-video p-1 relative overflow-hidden" onClick={e => e.stopPropagation()}>
            <iframe
              className="w-full h-full rounded-xl"
              src="https://www.youtube.com/embed/zH0rR3R2iPE"
              title="HireMind AI Demo Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
            <button onClick={() => setShowDemoModal(false)} className="absolute top-4 right-4 bg-slate-900/50 hover:bg-slate-900/80 text-white rounded-full p-2 backdrop-blur-md transition-colors z-10 border border-white/20">
              <span className="w-6 h-6 flex items-center justify-center font-bold">×</span>
            </button>
          </div>
        </div>
      )}

      {/* Preferences Modal */}
      {showPreferencesModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowPreferencesModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 border border-slate-100 relative" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-brand-600" />
              Account Preferences
            </h3>
            <div className="space-y-4 text-left">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <p className="font-medium text-slate-900 mb-1">Theme</p>
                <p className="text-sm text-slate-500">Light Mode (System Default)</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <p className="font-medium text-slate-900 mb-1">Notifications</p>
                <p className="text-sm text-slate-500">Email alerts for new interviews enabled</p>
              </div>
            </div>
            <button onClick={() => setShowPreferencesModal(false)} className="w-full mt-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors">Done</button>
          </div>
        </div>
      )}

      {/* Dummy Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center border border-slate-100 relative">
            {paymentStatus === "processing" ? (
              <div className="flex flex-col items-center">
                <Loader2 className="w-12 h-12 text-brand-600 animate-spin mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">Processing Payment...</h3>
                <p className="text-slate-500 text-sm">Please do not close this window.</p>
              </div>
            ) : (
              <div className="flex flex-col items-center animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Payment Successful!</h3>
                <p className="text-slate-500 text-sm mb-6">
                  Welcome to HireMind {selectedPlan?.name === "Basic Plan" ? "Basic" : "Pro"}. Your mock payment of {selectedPlan?.price} was simulated successfully. Enjoy your new features!
                </p>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center text-white font-bold text-xs">H</div>
            <span className="font-bold text-slate-900">HireMind AI</span>
          </div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} HireMind AI. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-slate-600 text-sm">Privacy</a>
            <a href="#" className="text-slate-400 hover:text-slate-600 text-sm">Terms</a>
            <a href="#" className="text-slate-400 hover:text-slate-600 text-sm">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
