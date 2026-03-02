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

export async function POST(request: Request) {
    try {
        const { interviewId } = await request.json();
        const interview = industries.find((i) => i.id === interviewId);

        if (!interview) {
            return NextResponse.json({ success: false, error: "Interview not found" }, { status: 404 });
        }

        const prompt = `You are an expert ${interview.industry} recruiter conducting a "${interview.title}" interview.
Generate the FIRST question for this interview. Keep it highly realistic, conversational, and challenging (${interview.difficulty} level).
Return ONLY a valid JSON object in this format:
{"greeting":"A short, friendly 1-sentence welcome and introduction of yourself","question":"The first interview question to ask the candidate"}`;

        let aiData;
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: prompt,
            });
            const text = response.text || "{}";
            const jsonMatch = text.match(/\{[\s\S]*?\}/);
            aiData = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");
        } catch (e) {
            console.error("Gemini init error fallback");
            aiData = {
                greeting: "Welcome to your AI mock interview.",
                question: `Let's start your ${interview.title} interview. Tell me about a time you solved a complex problem in this field.`
            };
        }

        return NextResponse.json({
            success: true,
            session: {
                sessionId: `sess_${Math.random().toString(36).substr(2, 9)}`,
                interviewDetails: interview,
                aiGreeting: aiData.greeting || "Welcome.",
                question: aiData.question || "Let's begin. Tell me about yourself.",
            },
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: "Failed to initialize interview" }, { status: 500 });
    }
}
