import crypto from "crypto";

const SCRIPT_LUA = `
print("Script privado cargado")
-- TU SCRIPT REAL AQUI
`;

const SERVER_SECRET = "SECRETO_SERVIDOR";
const VALID_KEY = "LICENCIA123";

function encrypt(text, secret) {
  const iv = crypto.randomBytes(16);
  const key = crypto.createHash("sha256").update(secret).digest();
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

  let enc = cipher.update(text, "utf8", "base64");
  enc += cipher.final("base64");

  return iv.toString("base64") + ":" + enc;
}

export default function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).end();

  const { hwid, key } = req.body || {};

  if (!hwid || key !== VALID_KEY)
    return res.status(403).json({ error: "unauthorized" });

  // clave dinámica (rompe reutilización)
  const dynamicKey = key + hwid + new Date().toDateString();

  const encrypted = encrypt(SCRIPT_LUA, dynamicKey);

  res.json({ data: encrypted });
}
