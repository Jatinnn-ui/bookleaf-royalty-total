apper.serve(async (req) => {
  try {
    const body = await req.json();
    const author = body.author || {};
    const books = Array.isArray(body.books) ? body.books : [];
    const logId = body.log_id || crypto.randomUUID();
    const totalEarned = books.reduce((sum, book) => sum + Number(book.total_royalty_earned_c || 0), 0);
    const totalPaid = books.reduce((sum, book) => sum + Number(book.royalty_paid_c || 0), 0);
    const totalPending = books.reduce((sum, book) => sum + Number(book.royalty_pending_c || 0), 0);
    const totalCopies = books.reduce((sum, book) => sum + Number(book.total_copies_sold_c || 0), 0);
    const openAiKey = Deno.env.get("OPENAI_API_KEY");
    const n8nUrl = Deno.env.get("N8N_ROYALTY_WEBHOOK_URL");
    const n8nApiKey = Deno.env.get("N8N_API_KEY");
    if (!openAiKey) return new Response(JSON.stringify({ success: false, message: "OPENAI_API_KEY is not configured." }), { status: 500, headers: { "content-type": "application/json" } });
    if (!n8nUrl) return new Response(JSON.stringify({ success: false, message: "N8N_ROYALTY_WEBHOOK_URL is not configured." }), { status: 500, headers: { "content-type": "application/json" } });

    const prompt = "Write a concise professional BookLeaf royalty email. Return JSON with keys subject, greeting, summary, payment_note, closing. Use only these facts and never invent anything: " + JSON.stringify({
      author_name: author.Name,
      books_count: books.length,
      total_copies: totalCopies,
      total_earned: totalEarned,
      total_paid: totalPaid,
      total_pending: totalPending,
      books
    });

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + openAiKey },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You write accurate publishing royalty emails. Never invent facts." },
          { role: "user", content: prompt }
        ],
        temperature: 0.2
      })
    });
    const aiJson = await aiResponse.json();
    if (!aiResponse.ok) throw new Error(aiJson?.error?.message || "OpenAI request failed.");
    let summary;
    try { summary = JSON.parse(aiJson.choices?.[0]?.message?.content || "{}"); } catch { throw new Error("OpenAI returned invalid summary JSON."); }

    const payload = {
      log_id: logId,
      author,
      books,
      totals: { totalEarned, totalPaid, totalPending, totalCopies },
      ai_summary: summary,
      source: "bookleaf-royalty-dashboard",
      generated_at: new Date().toISOString()
    };
    const headers = { "content-type": "application/json" };
    if (n8nApiKey) headers["x-api-key"] = n8nApiKey;
    const webhook = await fetch(n8nUrl, { method: "POST", headers, body: JSON.stringify(payload) });
    const webhookText = await webhook.text();
    let webhookData = webhookText;
    try { webhookData = JSON.parse(webhookText); } catch {}
    if (!webhook.ok) throw new Error(typeof webhookData === "string" ? webhookData : (webhookData?.message || "n8n webhook failed."));

    return new Response(JSON.stringify({ success: true, log_id: logId, summary, webhook: webhookData }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: error?.message || "Royalty summary failed." }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }
});