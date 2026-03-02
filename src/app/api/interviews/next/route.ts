import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(request: Request) {
    try {
        const { history, interviewId } = await request.json();

        if (!history || !Array.isArray(history) || history.length === 0) {
            return NextResponse.json({ success: false, error: "History required" }, { status: 400 });
        }

        // Format history for Gemini context
        const transcriptText = history.map(turn => `${turn.role.toUpperCase()}: ${turn.text}`).join("\n\n");

        const prompt = `You are a professional tech recruiter conducting a ${interviewId || "General"} interview.
Here is the transcript of the interview so far:
---
${transcriptText}
---

Your task: The user just gave their latest answer. Generate the NEXT question you should ask them. 
CRITICAL RULE: The next question MUST organically branch from their previous answer if they said something interesting, OR pivot to a new relevant topic if they answered sparsely. Dig deep. Ask a follow-up. Do not just read down a generic list.

Return ONLY a valid JSON object:
{"nextQuestion":"Your conversational, realistic next question."}`;

        let nextQuestion = "Could you elaborate more on your previous point?";
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                }
            });

            const text = response.text || "{}";
            // In case there's markdown formatting even with JSON mime type
            const cleanedText = text.replace(/```json\n?|\n?```/g, '');
            const aiData = JSON.parse(cleanedText);

            if (aiData.nextQuestion) {
                nextQuestion = aiData.nextQuestion;
            }
        } catch (e: any) {
            console.error("Gemini next question fallback triggered. Error:", e.message || e);
            // Dynamic fallback based on history length to avoid repeating exactly the same string
            const fallbacks = [
                "Could you elaborate more on that?",
                "That's interesting, can you provide a specific example?",
                "What were the key challenges you faced there?",
                "How did you measure the success of that approach?",
                "Can you walk me through your thought process on that?"
            ];
            nextQuestion = fallbacks[history.length % fallbacks.length];
        }

        return NextResponse.json({
            success: true,
            question: nextQuestion
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: "Failed to generate next question" }, { status: 500 });
    }
}
