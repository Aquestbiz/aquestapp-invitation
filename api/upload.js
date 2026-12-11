export const config = { api: { bodyParser: { sizeLimit: "3mb" } } };

const FIREBASE_API_KEY = "AIzaSyA2hH--uMNLgCqNLhKCo85jRoRH7GyGVrQ";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) return res.status(503).json({ error: "Upload belum dikonfigurasi. Admin perlu mengisi IMGBB_API_KEY di Vercel." });

    const authHeader = req.headers.authorization || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!idToken) return res.status(401).json({ error: "Silakan login kembali." });

    const verifyResponse = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    });
    const verifyData = await verifyResponse.json();
    if (!verifyResponse.ok || !verifyData.users || !verifyData.users[0] || !verifyData.users[0].localId) {
      return res.status(401).json({ error: "Sesi login tidak valid. Silakan login kembali." });
    }

    const imageData = req.body && req.body.image;
    const fileName = String((req.body && req.body.name) || "aquest-invitation").replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
    const match = typeof imageData === "string" && imageData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return res.status(400).json({ error: "Format foto harus JPG, PNG, atau WebP." });

    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > 2 * 1024 * 1024) {
      return res.status(413).json({ error: "Ukuran foto setelah kompresi maksimal 2 MB." });
    }

    const form = new FormData();
    form.append("image", new Blob([buffer], { type: match[1] }), fileName + ".jpg");
    form.append("name", fileName);

    const uploadResponse = await fetch("https://api.imgbb.com/1/upload?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      body: form
    });
    const uploadData = await uploadResponse.json();
    if (!uploadResponse.ok || !uploadData.success || !uploadData.data || !uploadData.data.url) {
      return res.status(502).json({ error: "ImgBB gagal menerima foto. Silakan coba lagi." });
    }

    return res.status(200).json({ url: uploadData.data.url, displayUrl: uploadData.data.display_url || uploadData.data.url });
  } catch (error) {
    console.error("ImgBB upload error:", error);
    return res.status(500).json({ error: "Terjadi gangguan saat mengunggah foto." });
  }
}
