import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const industries = [
    { id: "se-1", industry: "Software Engineering", title: "Frontend Focus", difficulty: "Intermediate" },
    { id: "se-2", industry: "Software Engineering", title: "System Design", difficulty: "Advanced" },
    { id: "pm-1", industry: "Product Management", title: "Product Strategy", difficulty: "Advanced" },
    { id: "fi-1", industry: "Finance", title: "Investment Banking", difficulty: "Intermediate" },
    { id: "ds-1", industry: "Data Science", title: "Machine Learning", difficulty: "Advanced" },
    { id: "ux-1", industry: "UX Design", title: "Product Design", difficulty: "Intermediate" },
];

// Fallback questions for when rate limit is hit
const fallbackQuestions: Record<string, { greeting: string; question: string; context: string }> = {
    "se-1": {
        greeting: "Hi! Great to meet you. I'm your AI Frontend Engineering interviewer today.",
        question: "Explain the difference between `useMemo` and `useCallback` in React and give an example of when you'd use each.",
        context: "Strong answers cover memoization concepts, performance implications, and practical real-world examples.",
    },
    "se-2": {
        greeting: "Welcome! I'm your AI System Design interviewer. Let's dive in.",
        question: "Design a scalable URL shortener like bit.ly. Walk me through your architecture decisions.",
        context: "Cover aspects like hashing strategy, database choice, caching, and how to handle high read traffic.",
    },
    "pm-1": {
        greeting: "Hi there! I'm your AI Product Management interviewer. Ready to start?",
        question: "You are the PM for Google Maps. How would you improve the product for daily commuters?",
        context: "Great answers define the user segment, identify pain points, prioritize features, and discuss metrics to measure success.",
    },
    "fi-1": {
        greeting: "Good day! I'm your AI Finance interviewer. Let's get started.",
        question: "Walk me through a DCF analysis. When would you use it and what are its key limitations?",
        context: "Cover free cash flows, discount rate (WACC), terminal value, and common pitfalls like sensitivity to assumptions.",
    },
    "ds-1": {
        greeting: "Hello! I'm your AI Data Science interviewer. Let's explore your ML knowledge.",
        question: "Explain the bias-variance tradeoff. How do you detect and address each in a machine learning model?",
        context: "Strong answers explain underfitting vs overfitting, describe practical techniques like cross-validation and regularization.",
    },
    "ux-1": {
        greeting: "Hi! I'm your AI UX Design interviewer. Looking forward to our conversation.",
        question: "Walk me through how you would redesign the onboarding experience for a complex B2B SaaS app.",
        context: "Cover research methods, user personas, pain points in current onboarding, and how to measure success.",
    },
};

async function generateWithRetry(prompt: string, retries = 2): Promise<string> {
    for (let i = 0; i <= retries; i++) {
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: prompt,
            });
            const text = response.text;
            if (!text) throw new Error("Empty response from AI");
            return text;
        } catch (err: any) {
            if (i < retries && (err?.message?.includes("429") || err?.message?.includes("quota"))) {
                await new Promise((r) => setTimeout(r, 3000));
                continue;
            }
            throw err;
        }
    }
    throw new Error("Max retries exceeded");
}

export async function GET() {
    return NextResponse.json({ success: true, data: industries });
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { interviewId } = body;

        if (!interviewId) {
            return NextResponse.json({ success: false, error: "interviewId is required" }, { status: 400 });
        }

        const interview = industries.find((i) => i.id === interviewId);
        if (!interview) {
            return NextResponse.json({ success: false, error: "Interview not found" }, { status: 404 });
        }

        let aiData: { greeting: string; question: string; context: string };
        let usedFallback = false;

        try {
            const prompt = `You are a professional ${interview.industry} interviewer at a top tech company. 
Generate a realistic ${interview.difficulty}-level interview question for a "${interview.title}" interview.
Return ONLY a valid JSON object (no markdown, no backticks) in this exact format:
{"greeting":"short friendly greeting 1 sentence","question":"the interview question","context":"brief context on a great answer 1-2 sentences"}`;

            const text = await generateWithRetry(prompt);
            const jsonMatch = text.match(/\{[\s\S]*?\}/);
            if (!jsonMatch) throw new Error("Invalid AI response format");
            aiData = JSON.parse(jsonMatch[0]);
        } catch (aiError: any) {
            // Graceful fallback to predefined questions so the app keeps working
            console.warn("Gemini API unavailable, using fallback:", aiError?.message);
            aiData = fallbackQuestions[interviewId] || fallbackQuestions["se-1"];
            usedFallback = true;
        }

        return NextResponse.json({
            success: true,
            usedFallback,
            session: {
                sessionId: `sess_${Math.random().toString(36).substr(2, 9)}`,
                interviewDetails: interview,
                aiGreeting: aiData.greeting,
                question: aiData.question,
                context: aiData.context,
            },
        });
    } catch (error: any) {
        console.error("Interview API error:", error?.message || error);
        return NextResponse.json({ success: false, error: error?.message || "Failed to start interview" }, { status: 500 });
    }
}
