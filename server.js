
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

const faqsPath = path.join(__dirname, "faqs.json");
const FAQS = JSON.parse(fs.readFileSync(faqsPath, "utf-8"));

const RE_PII = /(nhs\s*number|\b\d{10}\b|\b\d{2}\/\d{2}\/\d{4}\b|\bdob\b|date of birth|address|postcode|post code)/i;
const RE_CLINICAL = /(chest pain|shortness of breath|bleeding|severe|urgent|emergency|suicid|overdose|rash|fever|symptom|pain)/i;

function matchIntent(message) {
  const msg = message.toLowerCase().trim();
  let best = null;
  let bestScore = 0;
  for (const entry of FAQS) {
    const patterns = (entry.question_patterns || "")
      .split("|")
      .map(p => p.trim())
      .filter(Boolean);
    const hits = patterns.reduce((acc, p) => acc + (msg.includes(p) ? 1 : 0), 0);
    if (hits > 0) {
      const score = hits / Math.max(patterns.length, 1);
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }
  }
  return { best, bestScore };
}

app.post("/ask", (req, res) => {
  const { practiceId, message = "" } = req.body || {};
  const trimmed = String(message).slice(0, 180);

  if (RE_PII.test(trimmed) || RE_CLINICAL.test(trimmed)) {
    return res.json({
      reply_html:
        "I can’t process personal medical details here. For clinical queries or anything involving personal information, please use our online consultation form or call the practice. If you think it’s an emergency, call 999.",
      suggestions: ["Appointments", "Prescriptions", "Registration"],
      actions: []
    });
  }

  const { best, bestScore } = matchIntent(trimmed);
  if (best && bestScore >= 0.4) {
    const actions = (best.actions || "").split("|").filter(Boolean);
    return res.json({
      reply_html: best.answer_html || "Sorry, I couldn't find an answer.",
      suggestions: [],
      actions
    });
  }

  return res.json({
    reply_html:
      "I’m not sure I’ve got that. Try one of these topics: <ul><li>Prescriptions</li><li>Appointments</li><li>Test results</li><li>Registration</li><li>Admin requests</li></ul>",
    suggestions: ["Prescriptions", "Appointments", "Test results", "Registration", "Admin requests"],
    actions: []
  });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

const port = process.env.PORT ? Number(process.env.PORT) : 8080;
app.listen(port, "0.0.0.0");
