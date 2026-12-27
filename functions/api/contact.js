const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
export async function onRequestPost({ request, env }) {
 const origin = request.headers.get("Origin");
 if (origin && origin !== new URL(request.url).origin) return json({ error: "Requests from this origin are not accepted." }, 403);
 let data; try { const raw = await request.text(); if (raw.length > 12000) return json({ error: "Message is too large." }, 413); data = JSON.parse(raw); } catch { return json({ error: "Please send a valid message." }, 400); }
 if (typeof data.website === "string" && data.website.trim()) return json({ ok: true });
 const name = String(data.name || "").trim(), email = String(data.email || "").trim(), message = String(data.summary || "").trim(), at = String(data.email || "").indexOf("@");
 if (!name || name.length > 100 || at < 1 || email.indexOf(".", at) < at + 2 || email.length > 254 || !message || message.length > 5000) return json({ error: "Please check your name, email, and message." }, 400);
 if (!env.CONTACT_MESSAGES) return json({ error: "The contact service is not configured yet." }, 503);
 const createdAt = new Date().toISOString();
 try { await env.CONTACT_MESSAGES.prepare("INSERT INTO contact_messages (id, name, email, message, created_at) VALUES (?, ?, ?, ?, ?)").bind(crypto.randomUUID(), name, email, message, createdAt).run(); } catch { return json({ error: "The message could not be saved. Please try again later." }, 503); }
 let emailSent = false;
 if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL) { try { const sent = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: env.CONTACT_FROM_EMAIL, to: [env.CONTACT_TO_EMAIL], reply_to: email, subject: `Website contact message from ${name}`, text: `Name: ${name}\nEmail: ${email}\nReceived: ${createdAt}\n\n${message}` }) }); emailSent = sent.ok; } catch {} }
 return json({ ok: true, emailSent }, 201);
}
export function onRequest(context) { if (context.request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST", "cache-control": "no-store" } }); return onRequestPost(context); }
