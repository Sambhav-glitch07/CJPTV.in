// Estimated India gold rate: world spot price + import duty, before GST
const DUTY = 0.15; // change this if the government changes the import duty

const get = async u => {
  const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Error(u + " " + r.status);
  return r.json();
};

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    const [gold, fx] = await Promise.all([
      get("https://api.gold-api.com/price/XAU"),
      get("https://open.er-api.com/v6/latest/USD")
    ]);
    const gram = gold.price * fx.rates?.INR / 31.1034768 * (1 + DUTY);
    if (!(gram > 0)) throw Error("bad data");
    const per10 = purity => Math.round(gram * purity * 10);
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=3600");
    res.end(JSON.stringify({ k24: per10(0.999), k22: per10(0.916), k18: per10(0.75), time: Date.parse(gold.updatedAt) || Date.now() }));
  } catch (e) {
    console.error(e);
    res.statusCode = 503;
    res.end('{"error":"unavailable"}');
  }
};
