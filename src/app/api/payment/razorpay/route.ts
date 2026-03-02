import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { planId } = body;

        if (!planId) {
            return NextResponse.json({ success: false, error: "planId is required" }, { status: 400 });
        }

        // Simulate contacting payment gateway
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Generate a fake Razorpay Order ID
        const mockOrderId = `order_${Math.random().toString(36).substr(2, 14).toUpperCase()}`;

        return NextResponse.json({
            success: true,
            message: "Order created successfully",
            data: {
                orderId: mockOrderId,
                amount: 199900, // Amount in paise (1999 INR)
                currency: "INR",
                plan: planId
            }
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Payment initiation failed" }, { status: 500 });
    }
}
