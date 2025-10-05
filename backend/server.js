import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const PORT = 3000;
const API_KEY = "DFwvQPTUpcTYzZfQje49phz7dTwkIQHWP2XUw8HY";

app.use(express.json());
app.use(cors());

// === Helper Functions ===
function deg2rad(deg) {
  return (deg * Math.PI) / 180;
}

function orbitalToCartesian(a, e, i, Ω, ω, M) {
  let E = M;
  for (let j = 0; j < 10; j++) E = M + e * Math.sin(E);

  const x_orb = a * (Math.cos(E) - e);
  const y_orb = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosΩ = Math.cos(Ω),
    sinΩ = Math.sin(Ω);
  const cosω = Math.cos(ω),
    sinω = Math.sin(ω);
  const cosi = Math.cos(i),
    sini = Math.sin(i);

  const x =
    (cosΩ * cosω - sinΩ * sinω * cosi) * x_orb +
    (-cosΩ * sinω - sinΩ * cosω * cosi) * y_orb;
  const y =
    (sinΩ * cosω + cosΩ * sinω * cosi) * x_orb +
    (-sinΩ * sinω + cosΩ * cosω * cosi) * y_orb;
  const z = sinω * sini * x_orb + cosω * sini * y_orb;

  return { x, y, z };
}

// === Generează punctele unei orbite complete ===
function generateOrbitPoints(a, e, i, Ω, ω, numPoints = 200) {
  const points = [];
  for (let n = 0; n < numPoints; n++) {
    const M = (2 * Math.PI * n) / numPoints; // 0 → 2π (360°)
    const { x, y, z } = orbitalToCartesian(a, e, i, Ω, ω, M);

    // Poziție relativă față de Pământ (presupunem Pământul la (1,0,0))
    const rel = { x: x - 1, y, z };

    points.push({
      x: Number(rel.x.toFixed(6)),
      y: Number(rel.y.toFixed(6)),
      z: Number(rel.z.toFixed(6)),
    });
  }
  return points;
}

// === Simplificare meteorit ===
function simplifyNeo(neo) {
  const od = neo.orbital_data;
  if (!od) return null;

  const a = parseFloat(od.semi_major_axis);
  const e = parseFloat(od.eccentricity);
  const i = deg2rad(parseFloat(od.inclination || 0));
  const Ω = deg2rad(parseFloat(od.ascending_node_longitude || 0));
  const ω = deg2rad(parseFloat(od.perihelion_argument || 0));
  const M = deg2rad(parseFloat(od.mean_anomaly || 0));

  if (!isFinite(a) || !isFinite(e)) return null;

  const { x, y, z } = orbitalToCartesian(a, e, i, Ω, ω, M);
  const orbit = generateOrbitPoints(a, e, i, Ω, ω); // nou: traiectorie completă

  // estimăm masa din diametru
  const diamKm =
    (neo.estimated_diameter.kilometers.estimated_diameter_min +
      neo.estimated_diameter.kilometers.estimated_diameter_max) /
    2;
  const r_m = (diamKm * 1000) / 2;
  const mass =
    diamKm && !isNaN(r_m)
      ? (4 / 3) * Math.PI * Math.pow(r_m, 3) * 2500
      : null;

  // viteza relativă
  const velocityData = neo.close_approach_data?.[0]?.relative_velocity;
  const velocity = velocityData
    ? parseFloat(velocityData.kilometers_per_hour)
    : null;

  return {
    id: neo.id,
    name: neo.name,
    x: Number(x.toFixed(6)),
    y: Number(y.toFixed(6)),
    z: Number(z.toFixed(6)),
    mass: mass ? Number(mass.toExponential(3)) : null,
    velocity: velocity ? Number(velocity.toFixed(2)) : null,
    orbit, // <--- array cu puncte (x,y,z) pentru orbită completă
  };
}

// === 1️⃣ Endpoint: Lista generală (200 meteoriți) ===
app.get("/meteors", async (req, res) => {
  try {
    const url = `https://api.nasa.gov/neo/rest/v1/neo/browse?page=0&size=200&api_key=${API_KEY}`;
    const response = await axios.get(url);
    const neos = response.data.near_earth_objects || [];

    const simplified = neos.map(simplifyNeo).filter(Boolean);
    res.json(simplified);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch NEO list" });
  }
});

// === 2️⃣ Endpoint: Caută un meteorit după ID ===
app.get("/meteor/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const url = `https://api.nasa.gov/neo/rest/v1/neo/${id}?api_key=${API_KEY}`;
    const response = await axios.get(url);
    const neo = response.data;

    const simplified = simplifyNeo(neo);
    res.json(simplified || { error: "No data for this meteor" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch meteor details" });
  }
});

app.post("/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  const GROQ_API_KEY = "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";
  const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

  try {
    const messages = [
      { role: "system", content: "You are a helpful assistant." }
    ];
    
    if (history && Array.isArray(history)) {
      history.forEach(msg => {
        messages.push({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content
        });
      });
    }
    
    messages.push({
      role: "user",
      content: message
    });

    const response = await axios.post(GROQ_URL, {
      model: "llama-3.3-70b-versatile",
      messages: messages,
      temperature: 0.7,
      max_tokens: 200
    }, {
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      }
    });

    const reply = response.data.choices[0]?.message?.content || "No response generated";

    res.json({
      success: true,
      reply: reply,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error("Groq API Error:", err.response?.data || err.message);
    res.status(500).json({ 
      error: "Failed to get response from AI",
      details: err.response?.data?.error?.message || err.message
    });
  }
});
app.listen(PORT, () =>
  console.log(`✅ NASA backend running at http://localhost:${PORT}`)
);

// === 3️⃣ Endpoint: Planete reale ===
app.get("/planets", async (req, res) => {
  try {
    const response = await axios.get("https://api.le-systeme-solaire.net/rest/bodies/");
    const planets = response.data.bodies.filter((b) => b.isPlanet);

    const simplified = planets.map((p) => {
      const a = parseFloat(p.semimajorAxis) / 1e6; // în milioane km
      const e = parseFloat(p.eccentricity);
      const i = deg2rad(parseFloat(p.inclination || 0));
      const Ω = deg2rad(parseFloat(p.longAscNode || 0));
      const ω = deg2rad(parseFloat(p.argPeriapsis || 0));
      const M = deg2rad(parseFloat(p.meanAnomaly || 0));

      const { x, y, z } = orbitalToCartesian(a, e, i, Ω, ω, M);
      const orbit = generateOrbitPoints(a, e, i, Ω, ω);

      return {
        id: p.id,
        name: p.englishName,
        a,
        e,
        x,
        y,
        z,
        orbit,
        radius: p.meanRadius,
        mass: p.mass?.massValue ? p.mass.massValue * Math.pow(10, p.mass.massExponent) : null,
      };
    });

    res.json(simplified);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch planet data" });
  }
});
