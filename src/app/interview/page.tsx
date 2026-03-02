"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowLeft, BrainCircuit, CheckCircle2, Loader2, RotateCcw, SendHorizontal, Camera, CameraOff, BarChart3, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

const INDUSTRIES = [
    { id: "se-1", label: "Software Engineering – Frontend", icon: "💻" },
    { id: "se-2", label: "Software Engineering – System Design", icon: "🏗️" },
    { id: "pm-1", label: "Product Management", icon: "📦" },
    { id: "fi-1", label: "Finance – Investment Banking", icon: "📊" },
    { id: "ds-1", label: "Data Science – ML", icon: "🤖" },
    { id: "ux-1", label: "UX / Product Design", icon: "🎨" },
];

const MAX_QUESTIONS = 10;

type Phase = "dashboard" | "select" | "interview" | "analyzing" | "result";

interface PastInterview {
    id: string;
    date: string;
    industry: string;
    score: number;
    analysis: Analysis;
}

interface Session {
    sessionId: string;
    interviewDetails: { industry: string; title: string; difficulty: string };
}

interface ChatTurn {
    role: "ai" | "user";
    text: string;
}

interface Analysis {
    overallScore: number;
    metrics: { relevance: number; clarity: number; depth: number; structure: number };
    strengths: string[];
    improvements: string[];
    idealAnswerHint: string;
}

export default function InterviewPage() {
    const { user } = useUser();
    const [phase, setPhase] = useState<Phase>("dashboard");
    const [loading, setLoading] = useState(false);
    const [session, setSession] = useState<Session | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState("");
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [error, setError] = useState("");
    const [pastInterviews, setPastInterviews] = useState<PastInterview[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem("hiremind_history");
        if (saved) {
            try {
                setPastInterviews(JSON.parse(saved));
            } catch (e) { }
        }
    }, []);

    // Webcam State
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    // Ensure camera stops when component unmounts
    useEffect(() => {
        return () => stopCamera();
    }, []);

    // Also link the valid stream to the actual video element whenever it renders
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream, phase]);

    async function startCamera() {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setStream(mediaStream);
        } catch (err) {
            console.error("Camera access denied:", err);
            setError("Camera access is required for a realistic interview simulation. Please enable permissions.");
            throw err;
        }
    }

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }

    async function startInterview(interviewId: string) {
        setLoading(true);
        setError("");
        try {
            await startCamera();

            const res = await fetch("/api/interviews/init", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ interviewId }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);

            setSession(data.session);
            setChatHistory([{ role: "ai", text: data.session.question }]);
            setCurrentQuestionIndex(1);
            setPhase("interview");
        } catch (e: any) {
            setError(e.message || "Failed to start interview. Please try again.");
            stopCamera();
        } finally {
            setLoading(false);
        }
    }

    async function submitAnswer() {
        if (!session || !userAnswer.trim()) return;

        const newHistory: ChatTurn[] = [...chatHistory, { role: "user", text: userAnswer }];
        setChatHistory(newHistory);
        setUserAnswer("");
        setLoading(true);
        setError("");

        try {
            if (currentQuestionIndex < MAX_QUESTIONS) {
                // Fetch next question
                const res = await fetch("/api/interviews/next", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        sessionId: session.sessionId,
                        history: newHistory,
                        interviewId: session.interviewDetails.title
                    }),
                });
                const data = await res.json();
                if (!data.success) throw new Error(data.error);

                setChatHistory([...newHistory, { role: "ai", text: data.question }]);
                setCurrentQuestionIndex(prev => prev + 1);
                setLoading(false);
            } else {
                // Reached max questions, analyze the whole session
                setPhase("analyzing");
                stopCamera();

                const res = await fetch("/api/analyze/full", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        sessionId: session.sessionId,
                        history: newHistory,
                        userName: user?.firstName || "Candidate"
                    }),
                });
                const data = await res.json();
                if (!data.success) throw new Error(data.error);

                setAnalysis(data.data);

                // Save to local storage
                const newInterview: PastInterview = {
                    id: session.sessionId,
                    date: new Date().toLocaleDateString(),
                    industry: session.interviewDetails.industry,
                    score: data.data.overallScore,
                    analysis: data.data
                };

                setPastInterviews(prev => {
                    const updated = [newInterview, ...prev];
                    localStorage.setItem("hiremind_history", JSON.stringify(updated));
                    return updated;
                });

                setPhase("result");
                setLoading(false);
            }
        } catch (e: any) {
            setError(e.message || "Network error. Please try again.");
            setLoading(false);
            // Revert history so they can try submitting again
            setChatHistory(chatHistory);
            setUserAnswer(newHistory[newHistory.length - 1].text);
        }
    }

    function reset() {
        stopCamera();
        setPhase("dashboard");
        setSession(null);
        setChatHistory([]);
        setCurrentQuestionIndex(0);
        setUserAnswer("");
        setAnalysis(null);
        setError("");
    }

    const currentAiQuestion = chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === "ai"
        ? chatHistory[chatHistory.length - 1].text
        : chatHistory.length > 1 ? chatHistory[chatHistory.length - 2].text : "";

    const ScoreBar = ({ label, value }: { label: string; value: number }) => (
        <div>
            <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">{label}</span>
                <span className="font-bold text-slate-800">{value}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/" className="text-slate-500 hover:text-slate-800 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold tracking-tighter">H</div>
                        <span className="font-bold text-slate-900 hidden sm:block">HireMind AI</span>
                    </div>
                </div>
                {phase === "interview" && (
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-500">Question {currentQuestionIndex} of {MAX_QUESTIONS}</span>
                        <div className="flex gap-1">
                            {Array.from({ length: MAX_QUESTIONS }).map((_, i) => (
                                <div key={i} className={`w-2 h-2 rounded-full ${i < currentQuestionIndex ? 'bg-blue-600' : 'bg-slate-200'}`} />
                            ))}
                        </div>
                    </div>
                )}
            </header>

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                        ⚠️ {error}
                    </div>
                )}

                {/* Phase: Dashboard */}
                {phase === "dashboard" && (
                    <div className="max-w-5xl mx-auto w-full mt-8 animate-in fade-in duration-300">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">Your Dashboard</h1>
                                <p className="text-slate-500 mt-1">Review your past interviews and start a new session.</p>
                            </div>
                            <button
                                onClick={() => setPhase("select")}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm flex items-center gap-2 transition-all hover:scale-[1.02]"
                            >
                                + New Interview
                            </button>
                        </div>

                        {pastInterviews.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
                                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <BarChart3 className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">No interviews yet</h3>
                                <p className="text-slate-500 mb-6 max-w-sm mx-auto">You haven't completed any mock interviews. Start one now to get personalized AI feedback.</p>
                                <button
                                    onClick={() => setPhase("select")}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm transition-all"
                                >
                                    Start Practicing
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {pastInterviews.map((interview) => (
                                    <div key={interview.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all flex flex-col cursor-pointer group" onClick={() => {
                                        setAnalysis(interview.analysis);
                                        setPhase("result");
                                    }}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="inline-flex px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                                                {interview.industry}
                                            </div>
                                            <div className="text-sm font-medium text-slate-500">{interview.date}</div>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center items-center py-6">
                                            <span className="text-5xl font-black text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">{interview.score}</span>
                                            <span className="text-sm font-semibold tracking-wider uppercase text-slate-400">Score Out of 100</span>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-sm font-bold text-slate-600 group-hover:text-blue-600 transition-colors w-full">
                                            <span>View Full Report</span>
                                            <span>→</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Phase: Select Industry */}
                {phase === "select" && (
                    <div className="max-w-3xl mx-auto w-full mt-10 animate-in slide-in-from-right-4 duration-300">
                        <button onClick={() => setPhase("dashboard")} className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                        </button>
                        <div className="text-center mb-10">
                            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Choose Your Interview Track</h1>
                            <p className="text-lg text-slate-500">We will activate your webcam for a realistic 10-question AI interview.</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {INDUSTRIES.map((ind) => (
                                <button
                                    key={ind.id}
                                    onClick={() => startInterview(ind.id)}
                                    disabled={loading}
                                    className="text-left p-6 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group disabled:opacity-50"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-3xl">{ind.icon}</span>
                                        <div>
                                            <div className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors text-lg">
                                                {ind.label}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                        {loading && (
                            <div className="flex justify-center items-center mt-12 gap-3 text-blue-600 bg-blue-50/50 p-4 rounded-xl max-w-md mx-auto">
                                <Loader2 className="animate-spin w-5 h-5" />
                                <span className="font-medium">Requesting camera access & initializing AI...</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Phase: Interviewing */}
                {phase === "interview" && session && (
                    <div className="flex-1 flex flex-col lg:flex-row gap-6">
                        {/* Left Column: AI and Input */}
                        <div className="flex-1 flex flex-col">
                            {/* AI Question Box */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 mb-6 shadow-sm flex-1">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200">
                                        <BrainCircuit className="w-5 h-5 text-indigo-600" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-800">AI Recruiter</div>
                                        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">{session.interviewDetails.industry}</div>
                                    </div>
                                </div>

                                {loading && userAnswer ? (
                                    <div className="flex items-center gap-3 text-slate-500 py-10">
                                        <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                                        <span>AI is processing your answer and generating a follow up...</span>
                                    </div>
                                ) : (
                                    <p className="text-slate-800 font-medium text-xl leading-relaxed">{currentAiQuestion}</p>
                                )}
                            </div>

                            {/* User Input Box */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all">
                                <textarea
                                    className="w-full text-slate-800 text-base leading-relaxed resize-none outline-none min-h-[140px] placeholder:text-slate-400"
                                    placeholder="Type your answer here... (Speak clearly on camera while typing or transcribing)"
                                    value={userAnswer}
                                    onChange={(e) => setUserAnswer(e.target.value)}
                                    disabled={loading}
                                />
                                <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100">
                                    <span className="text-xs font-medium text-slate-400">{userAnswer.length} characters</span>
                                    <button
                                        onClick={submitAnswer}
                                        disabled={!userAnswer.trim() || loading}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 shadow-sm"
                                    >
                                        <SendHorizontal className="w-4 h-4" />
                                        {currentQuestionIndex === MAX_QUESTIONS ? "Submit Final Answer" : "Submit Answer"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Webcam Feed & History */}
                        <div className="w-full lg:w-80 flex flex-col gap-6">
                            {/* Webcam View */}
                            <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video lg:aspect-[4/3] relative shadow-lg ring-1 ring-slate-900/10">
                                {stream ? (
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="w-full h-full object-cover transform -scale-x-100"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
                                        <CameraOff className="w-8 h-8 mb-2 opacity-50" />
                                        <span className="text-sm font-medium">Camera off or permission denied</span>
                                    </div>
                                )}
                                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 bg-black/50 backdrop-blur-md rounded-full text-xs font-semibold text-white">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                    REC
                                </div>
                            </div>

                            {/* Interview Guidelines snippet */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hidden lg:block">
                                <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                                    <Camera className="w-4 h-4 text-slate-400" />
                                    Tips for Success
                                </h3>
                                <ul className="text-sm text-slate-600 space-y-3">
                                    <li className="flex gap-2">
                                        <span className="text-blue-500 font-bold">•</span>
                                        Maintain eye contact with the camera.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-blue-500 font-bold">•</span>
                                        Use the STAR method (Situation, Task, Action, Result).
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-blue-500 font-bold">•</span>
                                        The AI adjusts follow-up questions based on your specific answers.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {/* Phase: Analyzing */}
                {phase === "analyzing" && (
                    <div className="flex-1 flex flex-col items-center justify-center py-20 gap-6 max-w-md mx-auto text-center">
                        <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4 relative">
                            <div className="absolute inset-0 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
                            <BrainCircuit className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">Generating Your Scorecard</h2>
                            <p className="text-slate-500 text-lg">Gemini AI is analyzing all 10 responses to assemble a comprehensive performance review.</p>
                        </div>
                    </div>
                )}

                {/* Phase: Result */}
                {phase === "result" && analysis && (
                    <div className="max-w-4xl mx-auto w-full">
                        <div className="text-center mb-10">
                            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-blue-50 mb-4 ring-8 ring-white shadow-sm">
                                <span className="text-4xl font-extrabold text-blue-600">{analysis.overallScore}</span>
                            </div>
                            <h2 className="text-3xl font-extrabold text-slate-900">Final Interview Score</h2>
                            <p className="text-slate-500 mt-2 font-medium">Out of 100 • Powered by Gemini AI</p>
                        </div>

                        <div className="bg-white rounded-3xl border border-slate-200 p-8 mb-6 shadow-sm">
                            <h3 className="font-bold text-xl text-slate-800 mb-6">Performance Breakdown</h3>
                            <div className="grid sm:grid-cols-2 gap-x-12 gap-y-6">
                                <ScoreBar label="Relevance to Role" value={analysis.metrics.relevance} />
                                <ScoreBar label="Communication Clarity" value={analysis.metrics.clarity} />
                                <ScoreBar label="Technical Depth" value={analysis.metrics.depth} />
                                <ScoreBar label="Answer Structure (STAR)" value={analysis.metrics.structure} />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mb-6">
                            <div className="bg-green-50/50 border border-green-100 rounded-3xl p-8">
                                <h3 className="font-bold text-green-800 text-lg mb-4 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" /> Key Strengths
                                </h3>
                                <ul className="space-y-3">
                                    {analysis.strengths.map((s, i) => (
                                        <li key={i} className="text-slate-700 leading-relaxed font-medium flex gap-3">
                                            <span className="text-green-500">•</span>
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-amber-50/50 border border-amber-100 rounded-3xl p-8">
                                <h3 className="font-bold text-amber-800 text-lg mb-4 flex items-center gap-2">
                                    ⚡ Areas for Improvement
                                </h3>
                                <ul className="space-y-3">
                                    {analysis.improvements.map((s, i) => (
                                        <li key={i} className="text-slate-700 leading-relaxed font-medium flex gap-3">
                                            <span className="text-amber-500">•</span>
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-3xl p-8 mb-10">
                            <h3 className="font-bold text-indigo-900 text-lg mb-3">💡 Summary & Coach's Advice</h3>
                            <p className="text-indigo-800 leading-relaxed text-lg">{analysis.idealAnswerHint}</p>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                            <button
                                onClick={reset}
                                className="flex items-center justify-center gap-2 px-8 py-4 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition-all shadow-sm"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back to Dashboard
                            </button>
                            <button
                                onClick={() => { reset(); setPhase("select"); }}
                                className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                            >
                                <RotateCcw className="w-5 h-5" />
                                Start a New Interview
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
