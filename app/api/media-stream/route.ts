import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      message:
        "This endpoint path is reserved for Twilio Media Streams via WebSocket on the standalone bridge server.",
      expectedWebSocketPath: process.env.MEDIA_STREAM_PATH ?? "/api/media-stream",
      expectedPort: Number(process.env.MEDIA_STREAM_PORT ?? 3001),
      twilioTrialMode: (process.env.TWILIO_TRIAL_MODE ?? "true").toLowerCase() === "true"
    },
    { status: 200 }
  );
}
