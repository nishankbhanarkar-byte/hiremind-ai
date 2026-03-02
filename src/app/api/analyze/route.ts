import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// Fallback analysis for when Gemini rate limit is hit
function generateFallbackAnalysis(userAnswer: string) {
    const wordCount = userAnswer.trim().split(/\s+/).length;
    const baseScore = Math.min(95, Math.max(55, 60 + wordCount * 0.8));
    const score = Math.floor(baseScore);

    return {
        overallScore: score,
        metrics: {
            relevance: Math.floor(score + (Math.random() * 10 - 5)),
            clarity: Math.floor(score + (Math.random() * 10 - 5)),
            depth: Math.floor(score - 5 + (Math.random() * 10)),
            structure: Math.floor(score + (Math.random() * 8 - 4)),
        },
        strengths: [
            "You provided a clear and structured response.",
            "Good use of specific examples to support your points.",
        ],
        improvements: [
            "Consider quantifying your achievements with metrics.",
            "You could elaborate more on the impact of your actions.",
        ],
        idealAnswerHint:
            "A great answer uses the STAR method (Situation, Task, Action, Result) and includes measurable outcomes.",
        followUpQuestion:
            "Can you tell me about a specific challenge you faced during that experience and how you overcame it?",
        usedFallback: true,
    };
}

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

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { sessionId, question, userAnswer } = body;

        if (!sessionId || !question || !userAnswer) {
            return NextResponse.json(
                { success: false, error: "sessionId, question, and userAnswer are required" },
                { status: 400 }
            );
        }

        try {
            const prompt = `You are an expert interview coach analyzing a candidate's answer.

Interview Question: "${question}"
Candidate's Answer: "${userAnswer}"

Return ONLY a valid JSON object (no markdown, no backticks) in this exact format:
{"overallScore":<0-100>,"metrics":{"relevance":<0-100>,"clarity":<0-100>,"depth":<0-100>,"structure":<0-100>},"strengths":["strength 1","strength 2"],"improvements":["improvement 1","improvement 2"],"idealAnswerHint":"1-2 sentence hint","followUpQuestion":"follow-up question"}`;

            const text = await generateWithRetry(prompt);
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error("Invalid AI response format");
            const analysis = JSON.parse(jsonMatch[0]);

            return NextResponse.json({
                success: true,
                sessionId,
                data: { ...analysis, timestamp: new Date().toISOString() },
            });
        } catch (aiError: any) {
            console.warn("Gemini API unavailable for analysis, using fallback:", aiError?.message);
            const fallback = generateFallbackAnalysis(userAnswer);
            return NextResponse.json({
                success: true,
                sessionId,
                data: { ...fallback, timestamp: new Date().toISOString() },
            });
        }
    } catch (error: any) {
        console.error("Analyze API error:", error?.message || error);
        return NextResponse.json({ success: false, error: error?.message || "Analysis failed" }, { status: 500 });
    }
}
