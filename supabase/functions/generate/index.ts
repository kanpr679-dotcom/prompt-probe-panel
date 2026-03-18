import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const MODEL_MAP: Record<string, string> = {
  chatgpt: "openai/gpt-5",
  gemini: "google/gemini-2.5-pro",
  perplexity: "google/gemini-2.5-flash",
  gemini_flash: "google/gemini-2.5-flash-lite",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, models } = await req.json();

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!models || !Array.isArray(models) || models.length === 0) {
      return new Response(JSON.stringify({ error: "At least one model must be selected" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY is not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Execute all model calls in parallel
    const results: Record<string, string | null> = {};
    const errors: Record<string, string | null> = {};

    const promises = models.map(async (modelId: string) => {
      const aiModel = MODEL_MAP[modelId];
      if (!aiModel) {
        errors[modelId] = `Unknown model: ${modelId}`;
        return;
      }

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: aiModel,
            messages: [
              {
                role: "system",
                content: `You are responding as ${modelId === "chatgpt" ? "ChatGPT (OpenAI)" : modelId === "gemini" ? "Gemini Pro (Google)" : modelId === "perplexity" ? "Perplexity AI" : "Gemini Flash (Google)"}. Provide a helpful, clear, and well-formatted response using markdown. Be thorough but concise.`,
              },
              { role: "user", content: prompt },
            ],
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
          if (response.status === 429) {
            errors[modelId] = "Rate limit exceeded. Please try again later.";
            return;
          }
          if (response.status === 402) {
            errors[modelId] = "Usage limit reached. Please add credits.";
            return;
          }
          const t = await response.text();
          console.error(`AI gateway error for ${modelId}:`, response.status, t);
          errors[modelId] = "AI gateway error";
          return;
        }

        const data = await response.json();
        results[modelId] = data.choices?.[0]?.message?.content ?? "No response generated";
      } catch (e) {
        console.error(`Error for ${modelId}:`, e);
        errors[modelId] = e instanceof Error && e.name === "AbortError" 
          ? "Request timed out" 
          : "Failed to generate response";
      }
    });

    await Promise.all(promises);

    return new Response(
      JSON.stringify({ results, errors }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("generate error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
