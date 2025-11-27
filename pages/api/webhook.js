export default async function handler(req, res) {
  // STEP 1 — Verifikasi Webhook GET
  if (req.method === "GET") {
    const VERIFY_TOKEN = "ACCSTORAGE_VERIFY_TOKEN";

    if (req.query["hub.verify_token"] === VERIFY_TOKEN) {
      return res.status(200).send(req.query["hub.challenge"]);
    }

    return res.status(403).send("Token salah");
  }

  // STEP 2 — Handle PESAN WhatsApp (POST)
  if (req.method === "POST") {
    try {
      const entry = req.body.entry?.[0];
      const changes = entry?.changes?.[0];
      const msg = changes?.value?.messages?.[0];

      // kalau tidak ada pesan → tetap sukses
      if (!msg) return res.status(200).send("no-message");

      const from = msg.from;            // nomor pengirim
      const text = msg.text?.body || ""; // pesan user

      // FORWARD ke n8n webhook
      await fetch("https://galer.app.n8n.cloud/webhook/wa-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          chatInput: text
        }),
      });

      return res.status(200).send("EVENT_RECEIVED");
    } catch (err) {
      console.error("Webhook error:", err);
      return res.status(500).send("Internal Error");
    }
  }

  return res.status(405).send("Method Not Allowed");
}
