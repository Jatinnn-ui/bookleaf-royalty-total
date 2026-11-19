apper.serve(async (req) => {
  return new Response(JSON.stringify({ success: true, message: "Royalty summary function ready." }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
});