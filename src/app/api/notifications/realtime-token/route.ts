import { NextResponse } from "next/server";
import { connection } from "next/server";
import { SignJWT, importJWK } from "jose";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user || !["USER", "BUSINESS", "SUPERADMIN"].includes(user.role)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const jwkValue = process.env.SUPABASE_REALTIME_PRIVATE_JWK;

    if (!jwkValue) {
      throw new Error("Realtime private JWK is missing");
    }

    const jwk = JSON.parse(jwkValue);

    if (!jwk.kid || jwk.alg !== "ES256") {
      throw new Error("Invalid ES256 signing key configuration");
    }

    const privateKey = await importJWK(jwk, "ES256");

    const token = await new SignJWT({
      role: "authenticated",
    })
      .setProtectedHeader({
        alg: "ES256",
        kid: jwk.kid,
        typ: "JWT",
      })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);

    return NextResponse.json(
      { token },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("REALTIME TOKEN ERROR:", error);

    return NextResponse.json(
      { message: "Unable to authorize realtime connection" },
      { status: 500 },
    );
  }
}
