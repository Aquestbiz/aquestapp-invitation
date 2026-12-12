export async function onRequestPost({ request, env }) {
  try {
    const apiKey = env.IMGBB_API_KEY;
    if (!apiKey) {
      return json({ error: "Upload belum dikonfigurasi. Admin perlu mengisi IMGBB_API_KEY di Cloudflare." }, 503);
    }

    const authHeader = request.headers.get("Authorization") || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!idToken) {
      return json({ error: "Silakan login kembali." }, 401);
    }

    const firebaseApiKey = env.FIREBASE_API_KEY || "AIzaSyA2hH--uMNLgCqNLhKCo85jRoRH7GyGVQ";
    const verifyResponse = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(firebaseApiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken })
      }
    );
    const verifyData = await verifyResponse.json();
    if (!verifyResponse.ok || !verifyData.users?.[0]?.localId) {
      return json({ error: "Sesi login tidak valid. Silakan login kembali." }, 401);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Data unggahan tidak valid." }, 400);
    }

    const imageData = body?.image;
    const fileName = String(body?.name || "aquest-invitation")
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .slice(0, 80);
    const match = typeof imageData === "string"
      && imageData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);

    if (!match) {
      return json({ error: "Format foto harus JPG, PNG, atau WebP." }, 400);
    }

    let binary;
    try {
      binary = atob(match[2]);
    } catch {
      return json({ error: "Data foto tidak valid." }, 400);
    }
    if (!binary.length || binary.length > 2 * 1024 * 1024) {
      return json({ error: "Ukuran foto setelah kompresi maksimal 2 MB." }, 413);
    }

    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const form = new FormData();
    form.append("image", new Blob([bytes], { type: match[1] }), fileName);
    form.append("name", fileName);

    const uploadResponse = await fetch(
      "https://api.imgbb.com/1/upload?key=" + encodeURIComponent(apiKey),
      { method: "POST", body: form }
    );
    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok || !uploadData.success || !uploadData.data?.url) {
      return json({ error: "ImgBB gagal menerima foto. Silakan coba lagi." }, 502);
    }

    return json({
      url: uploadData.data.url,
      displayUrl: uploadData.data.display_url || uploadData.data.url
    }, 200);
  } catch (error) {
    console.error("Cloudflare upload error:", error);
    return json({ error: "Terjadi gangguan saat mengunggah foto." }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
