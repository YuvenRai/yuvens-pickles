const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function generateBlockReply(text: string, reason = "") {
  const original = text.trim();
  const normalized = original.toLowerCase();
  if (!normalized) return "Hi! What would you like to talk about?";
  if (/^(thanks?|thank you|ty)\b/.test(normalized)) return "You're welcome! I'm glad I could help.";
  if (/^(hi|hello|hey)\b/.test(normalized)) return "Hi, I'm Block. I block people when the owner tells me to block them through the system.";
  if (/^(sorry|apologies)\b/.test(normalized)) return "No worries — thanks for reaching out.";
  if (/^(why|reason|blocked)\b/.test(normalized) || normalized.includes("why am i blocked")) {
    return reason
      ? `I understand you're asking why you were blocked. The reason is: ${reason}`
      : "I understand you're asking why you were blocked. The owner did not provide a reason.";
  }
  if (/\b(unblock|remove block|let me back)\b/.test(normalized)) {
    return "I understand — you want to be unblocked. Your request has been noted for the owner to review.";
  }
  if (/\b(ok|okay|sure|fine)\b/.test(normalized)) {
    return "Got it. I'm here if you need anything else.";
  }
  if (/[?!]$/.test(original)) {
    return `You said: "${original}" I understand your concern, and I've noted it for the owner.`;
  }
  return `You said: "${original}" I've noted your message and will keep this chat available for the owner to review.`;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Supabase analytics secrets are missing");
    }

    const body = await request.json();
    const action = String(body.action || "");
    const sessionId = String(body.sessionId || "").slice(0, 80);

    if (action === "visit" || action === "cart_add") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(`${supabaseUrl}/rest/v1/analytics_events`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          event_type: action,
          session_id: sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      if (sender === "customer" && body.blockReply === true) {
        const reason = String(activeBlock?.reason || "").trim();
        const blockReplyText = generateBlockReply(text, reason);
        const blockReply = {
          id: `${id}-block`,
          session_id: sessionId,
          recipient_session_id: null,
          sender: "block",
          text: blockReplyText,
          timestamp: new Date(Date.now() + 1).toISOString(),
        };
        const blockReplyResponse = await fetch(`${supabaseUrl}/rest/v1/messages`, {
          method: "POST",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify(blockReply),
        });
        if (!blockReplyResponse.ok) throw new Error(await blockReplyResponse.text());
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "error") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const report = body.report || {};
      const id = String(report.id || "").slice(0, 20);
      if (!id) {
        return new Response(JSON.stringify({ error: "Missing error ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(`${supabaseUrl}/rest/v1/error_reports`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id,
          session_id: sessionId,
          context: String(report.context || "Website").slice(0, 200),
          message: String(report.message || "Unknown error").slice(0, 2000),
          stack: String(report.stack || "").slice(0, 10000),
          url: String(report.url || "").slice(0, 2000),
          user_agent: String(report.userAgent || "").slice(0, 1000),
          timestamp: String(report.timestamp || new Date().toISOString()),
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return new Response(JSON.stringify({ success: true, id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "message") {
      const message = body.message || {};
      const id = String(message.id || "").slice(0, 80);
      const sessionId = String(message.sessionId || "").slice(0, 80);
      const sender = String(message.sender || "");
      const text = String(message.text || "").trim();

      if (sender === "owner" && String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!id || !sessionId || !text || (sender !== "customer" && sender !== "owner")) {
        return new Response(JSON.stringify({ error: "Invalid message" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      let activeBlock: { reason?: string; blocked_until?: string | null } | null = null;
      if (sender === "customer") {
        const blockResponse = await fetch(
          `${supabaseUrl}/rest/v1/blocked_sessions?session_id=eq.${encodeURIComponent(sessionId)}&select=session_id,reason,blocked_until&limit=1`,
          {
            headers: {
              apikey: serviceRoleKey,
              Authorization: `Bearer ${serviceRoleKey}`,
            },
          },
        );
        if (!blockResponse.ok) throw new Error(await blockResponse.text());
        const blockedRows = await blockResponse.json();
        activeBlock = blockedRows.find((row: { blocked_until?: string | null }) =>
          !row.blocked_until || new Date(row.blocked_until).getTime() > Date.now(),
        );
        if (activeBlock && body.blockReply !== true) {
          return new Response(JSON.stringify({ error: "This customer session is blocked" }), {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      let recipientSessionId: string | null = null;
      if (sender === "customer") {
        const directMatch = text.match(/^#([A-Za-z0-9_-]{6,80})\s+(.+)$/);
        if (directMatch) {
          recipientSessionId = directMatch[1];
          if (recipientSessionId === sessionId) {
            return new Response(JSON.stringify({ error: "Cannot message your own session" }), {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }
      }

      const response = await fetch(`${supabaseUrl}/rest/v1/messages`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id,
          session_id: sessionId,
          recipient_session_id: recipientSessionId,
          sender,
          text: text.slice(0, 1000),
          timestamp: String(message.timestamp || new Date().toISOString()),
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const notification = {
        id: crypto.randomUUID(),
        recipient: recipientSessionId ? "customer" : (sender === "customer" ? "owner" : "customer"),
        session_id: recipientSessionId || sessionId,
        type: "message",
        title: sender === "customer" ? "New customer message" : "Reply from the owner",
        body: text.slice(0, 1000),
      };

      const notificationResponse = await fetch(`${supabaseUrl}/rest/v1/notifications`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(notification),
      });

      if (!notificationResponse.ok) {
        throw new Error(await notificationResponse.text());
      }

      return new Response(JSON.stringify({ success: true, id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "notifications") {
      const isOwner = String(body.pin || "") === "56990";
      const recipient = isOwner ? "owner" : "customer";
      const sessionFilter = isOwner
        ? ""
        : `&session_id=eq.${encodeURIComponent(sessionId)}`;

      if (!isOwner && !sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `${supabaseUrl}/rest/v1/notifications?recipient=eq.${recipient}&read_at=is.null${sessionFilter}&select=id,recipient,session_id,type,title,body,created_at&order=created_at.desc&limit=100`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return new Response(JSON.stringify({ notifications: await response.json() }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "notifications_read") {
      const isOwner = String(body.pin || "") === "56990";
      const recipient = isOwner ? "owner" : "customer";
      const sessionFilter = isOwner
        ? ""
        : `&session_id=eq.${encodeURIComponent(sessionId)}`;

      if (!isOwner && !sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `${supabaseUrl}/rest/v1/notifications?recipient=eq.${recipient}&read_at=is.null${sessionFilter}`,
        {
          method: "PATCH",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({ read_at: new Date().toISOString() }),
        },
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "cart_get") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `${supabaseUrl}/rest/v1/cart_sessions?session_id=eq.${encodeURIComponent(sessionId)}&select=items,applied_coupons`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());

      const rows = await response.json();
      return new Response(JSON.stringify({
        cart: rows[0]?.items || {},
        appliedCoupons: rows[0]?.applied_coupons || [],
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "block_status") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const response = await fetch(
        `${supabaseUrl}/rest/v1/blocked_sessions?session_id=eq.${encodeURIComponent(sessionId)}&select=session_id,reason,blocked_at,blocked_until&limit=1`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      const rows = await response.json();
      return new Response(JSON.stringify({ blocked: rows[0] || null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "blocked_sessions_list") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (action === "carts_list") {
        if (String(body.pin || "") !== "56990") {
          return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const response = await fetch(
          `${supabaseUrl}/rest/v1/cart_sessions?select=session_id,items,applied_coupons,updated_at&order=updated_at.desc&limit=500`,
          {
            headers: {
              apikey: serviceRoleKey,
              Authorization: `Bearer ${serviceRoleKey}`,
            },
          },
        );
        if (!response.ok) throw new Error(await response.text());
        return new Response(JSON.stringify({ carts: await response.json() }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const response = await fetch(
        `${supabaseUrl}/rest/v1/blocked_sessions?select=session_id,reason,blocked_at,blocked_until&order=blocked_at.desc&limit=500`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ blockedSessions: await response.json() }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "block_session") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const targetSession = String(body.targetSession || "").slice(0, 80);
      if (!targetSession) {
        return new Response(JSON.stringify({ error: "Missing target session" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const reason = String(body.reason || "Blocked by owner").slice(0, 500);
      const response = await fetch(`${supabaseUrl}/rest/v1/blocked_sessions`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          session_id: targetSession,
          reason,
          blocked_at: new Date().toISOString(),
          blocked_until: body.blockedUntil ? String(body.blockedUntil).slice(0, 40) : null,
        }),
      });
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "unblock_session") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const targetSession = String(body.targetSession || "").slice(0, 80);
      const response = await fetch(
        `${supabaseUrl}/rest/v1/blocked_sessions?session_id=eq.${encodeURIComponent(targetSession)}`,
        {
          method: "DELETE",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "cart_save") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const blockResponse = await fetch(
        `${supabaseUrl}/rest/v1/blocked_sessions?session_id=eq.${encodeURIComponent(sessionId)}&select=session_id&limit=1`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!blockResponse.ok) throw new Error(await blockResponse.text());
      if ((await blockResponse.json()).length) {
        return new Response(JSON.stringify({ error: "This customer session is blocked" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const items = body.cart && typeof body.cart === "object" ? body.cart : {};
      const applied = Array.isArray(body.appliedCoupons) ? body.appliedCoupons : [];
      const response = await fetch(`${supabaseUrl}/rest/v1/cart_sessions`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          session_id: sessionId,
          items,
          applied_coupons: applied,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error(await response.text());

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "coupons_list") {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/coupons?remaining=gt.0&select=code,percent,remaining&order=created_at.asc`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ coupons: await response.json() }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "coupon_create") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const code = String(body.code || "").trim().toUpperCase().slice(0, 20);
      const percent = Number(body.percent);
      const remaining = Number(body.remaining);
      if (!code || !Number.isInteger(percent) || percent < 1 || percent > 99 ||
          !Number.isInteger(remaining) || remaining < 1) {
        return new Response(JSON.stringify({ error: "Invalid coupon" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const response = await fetch(`${supabaseUrl}/rest/v1/coupons`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({ code, percent, remaining }),
      });
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "coupon_remove") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const code = String(body.code || "").trim().toUpperCase();
      const response = await fetch(
        `${supabaseUrl}/rest/v1/coupons?code=eq.${encodeURIComponent(code)}`,
        {
          method: "DELETE",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "site_settings_get") {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/site_settings?id=eq.main&select=settings`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (!response.ok) throw new Error(await response.text());
      const rows = await response.json();
      return new Response(JSON.stringify({ settings: rows[0]?.settings || {} }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "site_settings_save") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!body.settings || typeof body.settings !== "object") {
        return new Response(JSON.stringify({ error: "Invalid settings" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const response = await fetch(`${supabaseUrl}/rest/v1/site_settings`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id: "main",
          settings: body.settings,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error(await response.text());
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "messages_delete") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const prefixes = Array.isArray(body.sessionPrefixes)
        ? body.sessionPrefixes
            .map((prefix: unknown) => String(prefix).trim())
            .filter((prefix: string) => /^[a-zA-Z0-9_-]{6,80}$/.test(prefix))
        : [];
      if (prefixes.length === 0) {
        return new Response(JSON.stringify({ error: "No valid session prefixes" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      let deleted = 0;
      for (const prefix of prefixes) {
        for (const table of ["messages", "notifications", "cart_sessions"]) {
          const response = await fetch(
            `${supabaseUrl}/rest/v1/${table}?session_id=like.${encodeURIComponent(`${prefix}%`)}`,
            {
              method: "DELETE",
              headers: {
                apikey: serviceRoleKey,
                Authorization: `Bearer ${serviceRoleKey}`,
                Prefer: "return=representation",
              },
            },
          );
          if (!response.ok) throw new Error(await response.text());
          deleted += (await response.json()).length;
        }
      }

      return new Response(JSON.stringify({ success: true, deleted }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "message_delete") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const messageId = String(body.messageId || "").slice(0, 80);
      if (!messageId) {
        return new Response(JSON.stringify({ error: "Missing message ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const messageResponse = await fetch(
        `${supabaseUrl}/rest/v1/messages?id=eq.${encodeURIComponent(messageId)}`,
        {
          method: "DELETE",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            Prefer: "return=representation",
          },
        },
      );
      if (!messageResponse.ok) throw new Error(await messageResponse.text());
      const deletedMessages = await messageResponse.json();

      await fetch(
        `${supabaseUrl}/rest/v1/notifications?body=eq.${encodeURIComponent(String(body.text || "").slice(0, 1000))}`,
        {
          method: "DELETE",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            Prefer: "return=minimal",
          },
        },
      );

      return new Response(JSON.stringify({ success: true, deleted: deletedMessages.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "messages") {
      if (!sessionId) {
        return new Response(JSON.stringify({ error: "Missing session ID" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `${supabaseUrl}/rest/v1/messages?or=(session_id.eq.${encodeURIComponent(sessionId)},recipient_session_id.eq.${encodeURIComponent(sessionId)})&select=id,session_id,recipient_session_id,sender,text,timestamp&order=timestamp.asc`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return new Response(JSON.stringify({ messages: await response.json() }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "stats") {
      if (String(body.pin || "") !== "56990") {
        return new Response(JSON.stringify({ error: "Incorrect PIN" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `${supabaseUrl}/rest/v1/analytics_events?select=event_type,session_id`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const events = await response.json();
      const visits = events.filter((event: { event_type: string }) =>
        event.event_type === "visit"
      ).length;
      const cartAdds = events.filter((event: { event_type: string }) =>
        event.event_type === "cart_add"
      ).length;
      const sessions = new Set(
        events
          .filter((event: { event_type: string }) => event.event_type === "visit")
          .map((event: { session_id: string }) => event.session_id),
      ).size;
      const visitSessions = [...new Set(
        events
          .filter((event: { event_type: string }) => event.event_type === "visit")
          .map((event: { session_id: string }) => event.session_id),
      )].map((sessionId) => ({
        sessionId,
        visits: events.filter((event: { event_type: string; session_id: string }) =>
          event.event_type === "visit" && event.session_id === sessionId
        ).length,
        cartAdds: events.filter((event: { event_type: string; session_id: string }) =>
          event.event_type === "cart_add" && event.session_id === sessionId
        ).length,
      }));

      const errorResponse = await fetch(
        `${supabaseUrl}/rest/v1/error_reports?select=id,context,message,stack,url,user_agent,timestamp&order=timestamp.desc&limit=50`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );

      if (!errorResponse.ok) {
        throw new Error(await errorResponse.text());
      }

      const errorReports = await errorResponse.json();
      const messagesResponse = await fetch(
        `${supabaseUrl}/rest/v1/messages?select=id,session_id,sender,text,timestamp&order=timestamp.asc&limit=500`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );

      if (!messagesResponse.ok) {
        throw new Error(await messagesResponse.text());
      }

      const messages = await messagesResponse.json();

      return new Response(JSON.stringify({ visits, sessions, cartAdds, visitSessions, errorReports, messages }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Analytics unavailable" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
