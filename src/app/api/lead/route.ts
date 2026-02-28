import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { name, email, phone, message } = await req.json();

    // 1️⃣ Save basic lead
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        name,
        email,
        phone,
      })
      .select()
      .single();

    if (leadError) {
      return NextResponse.json({ error: leadError.message }, { status: 500 });
    }

    // 2️⃣ Call OpenAI
    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `
You are a business AI lead qualification assistant.

Extract:
- service_type
- urgency (immediate, this_week, flexible)
- budget
- intent_level (high, medium, low)

Respond ONLY in JSON:
{
  "service_type": "",
  "urgency": "",
  "budget": "",
  "intent_level": "",
  "reply": ""
}
`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.3,
      }),
    });

    const aiData = await aiResponse.json();
    const raw = aiData.choices?.[0]?.message?.content || "{}";

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = {
        service_type: "unknown",
        urgency: "unknown",
        budget: "",
        intent_level: "low",
        reply: "Thanks for reaching out! Can you share a few more details so we can assist you better?",
      };
    }

    // 3️⃣ Lead Scoring Logic
    let score = 0;

    if (parsed.intent_level === "high") score += 50;
    if (parsed.intent_level === "medium") score += 30;

    if (parsed.urgency === "immediate") score += 30;
    if (parsed.urgency === "this_week") score += 20;

    if (parsed.budget && parsed.budget !== "") score += 20;

    if (score > 100) score = 100;

    // 4️⃣ Update Lead with Structured Data
    await supabase
      .from("leads")
      .update({
        score,
        extracted: parsed,
      })
      .eq("id", lead.id);

    // 5️⃣ Save AI Reply
    await supabase.from("messages").insert([
      {
        lead_id: lead.id,
        role: "assistant",
        content: parsed.reply,
      },
    ]);

    // 6️⃣ 🔥 Trigger Make if hot lead
    if (score >= 70 && process.env.MAKE_WEBHOOK_URL) {
      await fetch(process.env.MAKE_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadId: lead.id,
          name,
          email,
          phone,
          score,
          qualification: parsed,
          message,
        }),
      });
    }

    // 7️⃣ Return Final Response
    return NextResponse.json({
      success: true,
      leadId: lead.id,
      score,
      qualification: parsed,
      reply: parsed.reply,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
