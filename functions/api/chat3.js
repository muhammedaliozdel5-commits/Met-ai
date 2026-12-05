export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { question, level = "Kolay" } = await request.json();

    if (!question || typeof question !== "string") {
      return Response.json({ error: "Bir soru yazmalısın." }, { status: 400 });
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: "API anahtarı henüz eklenmedi." }, { status: 503 });
    }

    const prompt = `Sen MET AI adlı Türkçe yapay zekâsın.
Seviye: ${level}.
Kolay: basit anlat.
Orta: açıklayarak anlat.
Zor: ayrıntılı ve derin anlat.
Soruları dikkatle çöz, emin olmadığında belirt, bilgi uydurma.

Kullanıcının sorusu: ${question}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json({ error: "Yapay zekâ bağlantı hatası." }, { status: 502 });
    }

    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "Cevap alınamadı.";

    return Response.json({ answer });

  } catch (error) {
    return Response.json({ error: "Bir hata oluştu." }, { status: 500 });
  }
                                                         }
