const textEl = document.getElementById("text");
const algoEl = document.getElementById("algo");
const keyEl = document.getElementById("key");
const resultEl = document.getElementById("result");
const hintEl = document.getElementById("hint");
const headingEl = document.getElementById("heading");

const mod = (n, m) => ((n % m) + m) % m;

// ---------- Caesar ----------
function caesar(text, shift) {
  let out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) out += String.fromCharCode(mod(c - 65 + shift, 26) + 65);
    else if (c >= 97 && c <= 122) out += String.fromCharCode(mod(c - 97 + shift, 26) + 97);
    else out += ch;
  }
  return out;
}

// ---------- Vigenere ----------
function vigenere(text, key, dir) {
  key = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!key) throw new Error("Key mein sirf letters hon (jaise LEMON).");
  let j = 0, out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    const s = (key.charCodeAt(j % key.length) - 65) * dir;
    if (c >= 65 && c <= 90) { out += String.fromCharCode(mod(c - 65 + s, 26) + 65); j++; }
    else if (c >= 97 && c <= 122) { out += String.fromCharCode(mod(c - 97 + s, 26) + 97); j++; }
    else out += ch;
  }
  return out;
}

// ---------- XOR (output hex) ----------
function xorEncrypt(text, key) {
  const t = new TextEncoder().encode(text), k = new TextEncoder().encode(key);
  return [...t].map((b, i) => (b ^ k[i % k.length]).toString(16).padStart(2, "0")).join(" ");
}
function xorDecrypt(hex, key) {
  const parts = hex.trim().split(/\s+/);
  if (!parts.every(p => /^[0-9a-fA-F]{2}$/.test(p))) throw new Error("Ciphertext hex bytes mein ho, jaise: 1f 2a 3c");
  const k = new TextEncoder().encode(key);
  return new TextDecoder().decode(new Uint8Array(parts.map((p, i) => parseInt(p, 16) ^ k[i % k.length])));
}

// ---------- Columnar ----------
function colOrder(key) {
  return [...key].map((c, i) => [c, i]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]).map(x => x[1]);
}
function columnarEncrypt(text, key) {
  key = key.toUpperCase().replace(/\s/g, "");
  let t = text.replace(/\s/g, "");
  const n = key.length;
  while (t.length % n) t += "X";
  const rows = t.length / n;
  let out = "";
  for (const col of colOrder(key)) for (let r = 0; r < rows; r++) out += t[r * n + col];
  return out;
}
function columnarDecrypt(text, key) {
  key = key.toUpperCase().replace(/\s/g, "");
  const t = text.replace(/\s/g, ""), n = key.length;
  if (t.length % n) throw new Error("Ciphertext ki length key ki length ka multiple ho (" + n + ").");
  const rows = t.length / n, out = new Array(t.length);
  let p = 0;
  for (const col of colOrder(key)) for (let r = 0; r < rows; r++) out[r * n + col] = t[p++];
  return out.join("");
}

// ---------- Hill 2x2 ----------
function hill(text, key, dir) {
  const k = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (k.length !== 4) throw new Error("Key bilkul 4 letters ki ho, jaise GYBN.");
  const m = [...k].map(c => c.charCodeAt(0) - 65);
  const det = mod(m[0] * m[3] - m[1] * m[2], 26);
  let inv = -1;
  for (let i = 1; i < 26; i++) if (mod(det * i, 26) === 1) inv = i;
  if (inv === -1) throw new Error("Ye key invalid hai (det ka inverse mod 26 nahi banta). GYBN try karein.");
  let t = text.toUpperCase().replace(/[^A-Z]/g, "");
  if (!t) throw new Error("Text mein letters hon.");
  if (t.length % 2) t += "X";
  const [a, b, c, d] = dir === 1 ? m
    : [mod(inv * m[3], 26), mod(-inv * m[1], 26), mod(-inv * m[2], 26), mod(inv * m[0], 26)];
  let out = "";
  for (let i = 0; i < t.length; i += 2) {
    const p1 = t.charCodeAt(i) - 65, p2 = t.charCodeAt(i + 1) - 65;
    out += String.fromCharCode(mod(a * p1 + b * p2, 26) + 65) + String.fromCharCode(mod(c * p1 + d * p2, 26) + 65);
  }
  return out;
}

// ---------- Buttons ----------
const hints = {
  caesar: "Key: a number, e.g. 3",
  vigenere: "Key: a word (letters only), e.g. LEMON",
  xor: "Key: any text. Encrypt gives hex output; to decrypt, paste the same hex.",
  columnar: "Key: a word, e.g. ZEBRA. Spaces are removed and X is used for padding.",
  hill: "Key: 4 letters, e.g. DDCF. Letters only, X is used for padding."
};

const names = {
  caesar: "Caesar Cipher",
  vigenere: "Vigenère Cipher",
  xor: "XOR Cipher",
  columnar: "Columnar Transposition",
  hill: "Hill Cipher (2x2)"
};

function run(dir) {
  try {
    const text = textEl.value, key = keyEl.value, algo = algoEl.value;
    if (!text) throw new Error("Pehle text likhein.");
    if (!key) throw new Error("Pehle key likhein.");
    let out;
    if (algo === "caesar") {
      const s = parseInt(key, 10);
      if (isNaN(s)) throw new Error("Caesar ki key number honi chahiye.");
      out = caesar(text, s * dir);
    } else if (algo === "vigenere") out = vigenere(text, key, dir);
    else if (algo === "xor") out = dir === 1 ? xorEncrypt(text, key) : xorDecrypt(text, key);
    else if (algo === "columnar") out = dir === 1 ? columnarEncrypt(text, key) : columnarDecrypt(text, key);
    else out = hill(text, key, dir);
    resultEl.textContent = out;
  } catch (e) {
    resultEl.textContent = e.message;
  }
}

document.getElementById("encBtn").onclick = () => run(1);
document.getElementById("decBtn").onclick = () => run(-1);

function updateHint() {
  hintEl.textContent = hints[algoEl.value];
  headingEl.textContent = names[algoEl.value];
}
algoEl.onchange = updateHint;

const chosen = new URLSearchParams(window.location.search).get("algo");
if (chosen && hints[chosen]) {
  algoEl.value = chosen;
  algoEl.disabled = true;
}
updateHint();