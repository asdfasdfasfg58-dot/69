export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(request.url);

    if (url.pathname === '/order' && request.method === 'POST') {
      const body = await request.json();
      const text = body.text || 'Новая заявка';
      const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.CHAT_ID, text, parse_mode: 'HTML' })
      });
      return new Response(JSON.stringify({ ok: r.ok }), { headers: { ...cors, 'Content-Type': 'application/json' } });
    }

    if (url.pathname === '/rates') {
      try {
        const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=tether,the-open-network&vs_currencies=rub');
        const j = await r.json();
        const usdt = j?.tether?.rub || 78;
        const gram = j?.['the-open-network']?.rub || 61;
        return new Response(JSON.stringify({ usdt, gram, ts: Date.now() }), { headers: { ...cors, 'Content-Type': 'application/json' } });
      } catch(e) {
        return new Response(JSON.stringify({ usdt: 78, gram: 61, ts: Date.now() }), { headers: { ...cors, 'Content-Type': 'application/json' } });
      }
    }
    return new Response('ny-relay ok', { headers: cors });
  }
}
