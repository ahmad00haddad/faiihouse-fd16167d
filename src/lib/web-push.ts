// Web Push sender on plain WebCrypto, so it runs on Cloudflare Workers.
// Message encryption: RFC 8291 (aes128gcm). Server identity: RFC 8292 (VAPID).

type Bytes = Uint8Array<ArrayBuffer>;
export type PushTarget = { endpoint: string; p256dh: string; auth: string };
/** publicKey: raw P-256 point, privateKey: the JWK "d" value. Both base64url. */
export type VapidKeys = { publicKey: string; privateKey: string };

const P256 = { name: "ECDH", namedCurve: "P-256" } as const;
const utf8 = (s: string): Bytes => new Uint8Array(new TextEncoder().encode(s));

export function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(value: string): Bytes {
  const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concat(...parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export async function generateVapidKeys(): Promise<VapidKeys> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const raw = (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer;
  const jwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  return { publicKey: toBase64Url(new Uint8Array(raw)), privateKey: jwk.d! };
}

async function vapidHeader(endpoint: string, keys: VapidKeys, subject: string): Promise<string> {
  const point = fromBase64Url(keys.publicKey);
  const key = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: toBase64Url(point.slice(1, 33)),
      y: toBase64Url(point.slice(33, 65)),
      d: keys.privateKey,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const part = (o: object) => toBase64Url(utf8(JSON.stringify(o)));
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const body = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp, sub: subject })}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8(body));
  return `vapid t=${body}.${toBase64Url(new Uint8Array(sig))}, k=${keys.publicKey}`;
}

async function hkdf(salt: Bytes, secret: Bytes, info: Bytes, length: number): Promise<Bytes> {
  const key = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(
    await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8),
  );
}

export async function encryptPayload(target: PushTarget, payload: string): Promise<Bytes> {
  const clientPoint = fromBase64Url(target.p256dh);
  const clientKey = await crypto.subtle.importKey("raw", clientPoint, P256, false, []);
  const pair = (await crypto.subtle.generateKey(P256, true, ["deriveBits"])) as CryptoKeyPair;
  const serverPoint = new Uint8Array(
    (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer,
  );
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "ECDH", public: clientKey }, pair.privateKey, 256),
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const info = concat(utf8("WebPush: info\0"), clientPoint, serverPoint);
  const ikm = await hkdf(fromBase64Url(target.auth), shared, info, 32);
  const cek = await hkdf(salt, ikm, utf8("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, utf8("Content-Encoding: nonce\0"), 12);

  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  // 0x02 marks the last (only) record.
  const plain = concat(utf8(payload), new Uint8Array([2]));
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, plain);
  // Header: salt, record size 4096, key id length, key id (our public point).
  return concat(salt, new Uint8Array([0, 0, 16, 0, 65]), serverPoint, new Uint8Array(sealed));
}

export async function sendPush(
  target: PushTarget,
  payload: string,
  keys: VapidKeys,
  subject: string,
): Promise<Response> {
  const [authorization, body] = await Promise.all([
    vapidHeader(target.endpoint, keys, subject),
    encryptPayload(target, payload),
  ]);
  return fetch(target.endpoint, {
    method: "POST",
    headers: {
      Authorization: authorization,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "86400",
      Urgency: "high",
    },
    body,
    redirect: "manual",
    signal: AbortSignal.timeout(4000),
  });
}
