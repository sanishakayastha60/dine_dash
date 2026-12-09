import { generateKeyPair, exportJWK } from "jose";
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";

const { publicKey, privateKey } = await generateKeyPair("ES256", {
  extractable: true,
});

const publicJwk = await exportJWK(publicKey);
const privateJwk = await exportJWK(privateKey);

const kid = randomUUID();

publicJwk.kid = kid;
publicJwk.alg = "ES256";
publicJwk.use = "sig";

privateJwk.kid = kid;
privateJwk.alg = "ES256";
privateJwk.use = "sig";

writeFileSync("realtime-public-key.json", JSON.stringify(publicJwk, null, 2));

writeFileSync("realtime-private-key.json", JSON.stringify(privateJwk, null, 2));

console.log("ES256 key pair generated successfully.");
console.log("Key ID:", kid);
