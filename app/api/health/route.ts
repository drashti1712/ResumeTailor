export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  return Response.json(
    {
      ok: true,
      timestamp: new Date().toISOString(),
      hasApiKey: typeof apiKey === "string" && apiKey.length >= 8,
      version: process.env.npm_package_version ?? "0.0.0",
      runtime: "nodejs",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
