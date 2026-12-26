import { findPayoutBank } from "./payoutBankList.js";

const BLOCKED_WORDS = new Set([
  // English profanity / abuse
  "fuck", "fucking", "fucker", "shit", "bitch", "asshole", "bastard", "dick", "cock",
  "pussy", "cunt", "whore", "slut", "motherfucker", "bullshit", "damn", "nigger", "faggot",
  // Tagalog / Filipino profanity
  "puta", "putangina", "tangina", "taena", "gago", "gaga", "tanga", "bobo", "boba",
  "ulol", "tarantado", "hayop", "punyeta", "leche", "letse", "kupal", "kantot", "jakol",
  "pakyu", "pota", "potangina", "kingina", "hinayupak", "bwisit", "peste", "inutil",
  "engot", "ungas", "burat", "tite", "pepe", "kiki", "bayag", "supot",
  // Spam / placeholder / junk
  "test", "testing", "asdf", "qwerty", "admin", "null", "undefined", "none", "anonymous",
  "unknown", "holder", "scam", "scammer", "hacker", "hack", "dummy", "fake", "sample",
]);

export function validateGcashNumber(raw: string): { ok: true; normalized: string } | { ok: false; message: string } {
  const stripped = String(raw || "").trim().replace(/[\s-]/g, "");
  let normalized = stripped;
  if (/^\+639\d{9}$/.test(stripped)) {
    normalized = "0" + stripped.slice(3);
  } else if (/^639\d{9}$/.test(stripped)) {
    normalized = "0" + stripped.slice(2);
  }

  if (!/^09\d{9}$/.test(normalized)) {
    return {
      ok: false,
      message: "Invalid GCash number. Must be an exact 11-digit PH mobile number starting with 09 (e.g. 09360636936).",
    };
  }
  return { ok: true, normalized };
}

export function validatePayoutAccount(
  bankCode: string,
  raw: string
): { ok: true; normalized: string } | { ok: false; message: string } {
  const bank = findPayoutBank(bankCode);
  const type = bank?.type || "bank_account";
  const label = bank?.name || bankCode || "Bank";

  if (type === "mobile") {
    const result = validateGcashNumber(raw);
    if (!result.ok) {
      return {
        ok: false,
        message: `Invalid ${label} number. Must be an exact 11-digit PH mobile number starting with 09 (e.g. 09360636936).`,
      };
    }
    return result;
  }

  const stripped = String(raw || "").trim().replace(/[\s-]/g, "");
  if (!stripped) {
    return { ok: false, message: `Invalid ${label} account number. Account number is required.` };
  }

  if (type === "crypto") {
    if (!/^[A-Za-z0-9]{20,64}$/.test(stripped)) {
      return { ok: false, message: `Invalid ${label} wallet address. Use a valid USDT address.` };
    }
    return { ok: true, normalized: stripped };
  }

  if (!/^\d{6,20}$/.test(stripped)) {
    return {
      ok: false,
      message: `Invalid ${label} account number. Use digits only (6 to 20 digits, no spaces).`,
    };
  }
  return { ok: true, normalized: stripped };
}

export function validateRecipientName(raw: string): { ok: true; cleanName: string } | { ok: false; message: string } {
  const cleanName = String(raw || "").replace(/\s+/g, " ").trim();
  const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ .'-]{1,79}$/;
  const words = cleanName.split(" ").filter(Boolean);

  const hasFullName =
    words.length >= 2 &&
    words.every((w) => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(w)) &&
    words[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "").length >= 2 &&
    words[words.length - 1].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "").length >= 2;

  if (!nameRegex.test(cleanName) || !hasFullName) {
    return {
      ok: false,
      message: "Invalid recipient full name. Must be First & Last name (letters only, no numbers or special characters).",
    };
  }

  const normalizedWords = words.map((w) => w.toLowerCase().replace(/[^a-z]/g, ""));
  if (normalizedWords.some((w) => BLOCKED_WORDS.has(w))) {
    return {
      ok: false,
      message: "Recipient name contains prohibited or invalid words. Please provide a real full name.",
    };
  }

  return { ok: true, cleanName };
}
