const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY is missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await request.json();
    const email = String(body.email || "").trim();
    const items = Array.isArray(body.items) ? body.items : [];
    const sessionId = String(body.sessionId || "").slice(0, 80);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Invalid email" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (items.length === 0) {
      return new Response(JSON.stringify({ error: "No items" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const itemRows = items.map((item) => {
      const name = String(item.name);
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      return `<li>${quantity} × ${name} — $${quantity * unitPrice}</li>`;
    }).join("");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: "Supabase notification secrets are missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (sessionId) {
      const blockResponse = await fetch(
        `${supabaseUrl}/rest/v1/blocked_sessions?session_id=eq.${encodeURIComponent(sessionId)}&select=session_id,blocked_until&limit=1`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!blockResponse.ok) throw new Error(await blockResponse.text());
      const blockedRows = await blockResponse.json();
      const activeBlock = blockedRows.find((row: { blocked_until?: string | null }) =>
        !row.blocked_until || new Date(row.blocked_until).getTime() > Date.now(),
      );
      if (activeBlock) {
        return new Response(JSON.stringify({ error: "This customer session is blocked" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const notificationResponse = await fetch(`${supabaseUrl}/rest/v1/notifications`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        recipient: "owner",
        session_id: sessionId || null,
        type: "order_preview",
        title: "New order preview",
        body: `${items.length} item${items.length === 1 ? "" : "s"} submitted for ${email}`,
      }),
    });

    if (!notificationResponse.ok) {
      throw new Error(`Notification storage failed: ${await notificationResponse.text()}`);
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Yuven's Pickles <onboarding@resend.dev>",
        to: [email],
        bcc: ["yuvenrai4@gmail.com"],
        subject: "Yuven's Pickles — Order preview submitted",
        html: `
          <h2>Order preview submitted</h2>
          <p>Here are the selected items:</p>
          <ul>${itemRows}</ul>
          <p><strong>No payment was made.</strong></p>
        `,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      console.error("Resend error:", result);
      return new Response(JSON.stringify({
        error: "Email delivery failed",
        resend: result.message || "Resend rejected the request",
      }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Function error:", error);
    return new Response(JSON.stringify({ error: "Unable to submit the order preview" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
