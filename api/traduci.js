export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ errore: 'Metodo non consentito' }), { status: 405 });
  }

  const { testo, srcLang, tgtLang } = await req.json();

  const apiKey = process.env.REGOLO_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ errore: 'Chiave API non configurata' }), { status: 500 });
  }

  const res = await fetch('https://api.regolo.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: 'gpt-oss-120b',
      max_tokens: 1000,
      messages: [
        {
          role: 'system',
          content: `Sei un traduttore professionale. Traduci da ${srcLang} a ${tgtLang}. Rispondi SOLO con la traduzione, senza spiegazioni né virgolette.`
        },
        { role: 'user', content: testo }
      ]
    })
  });

  const data = await res.json();

  if (data.error) {
    return new Response(JSON.stringify({ errore: data.error.message }), { status: 500 });
  }

  const traduzione = data.choices?.[0]?.message?.content?.trim();
  return new Response(JSON.stringify({ traduzione }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
