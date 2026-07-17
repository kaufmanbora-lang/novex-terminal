import { createHumanChallenge, getHumanSessionExpiresAt, verifyHumanChallenge } from "../../server/human-check";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const expiresAt = await getHumanSessionExpiresAt(request);
  if (expiresAt) return Response.json({ verified: true, expiresAt }, { headers });
  const challengeId = await createHumanChallenge(request);
  return Response.json({ verified: false, challengeId }, { headers });
}

export async function POST(request: Request) {
  let body: { challengeId?: unknown };
  try {
    body = await request.json() as typeof body;
  } catch {
    return Response.json({ verified: false, error: "Некоректний запит." }, { status: 400, headers });
  }

  const challengeId = typeof body.challengeId === "string" ? body.challengeId : "";
  const verified = await verifyHumanChallenge(request, challengeId);
  if (!verified) {
    return Response.json({ verified: false, error: "Перевірку не пройдено. Спробуйте ще раз." }, { status: 400, headers });
  }

  return Response.json({ verified: true, expiresAt: verified.expiresAt }, {
    headers: { ...headers, "Set-Cookie": verified.cookie },
  });
}
