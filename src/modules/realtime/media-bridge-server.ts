import WebSocket, { WebSocketServer } from "ws";

import { logLifecycleEvent } from "@/modules/logging/lifecycle-logger";
import {
  isTwilioMediaEvent,
  isTwilioStartEvent,
  isTwilioStopEvent,
  mapOpenAIAudioDeltaToTwilioMedia,
  mapTwilioMediaToOpenAIInputAudio,
  parseTwilioStreamEvent
} from "@/modules/realtime/bridge-events";

type BridgeOptions = {
  port: number;
  path: string;
  openAiApiKey: string;
  openAiRealtimeModel: string;
};

function parseOpenAiAudioDelta(messageRaw: string): string | null {
  try {
    const parsed = JSON.parse(messageRaw) as {
      type?: string;
      delta?: string;
      audio?: string;
    };

    // OpenAI Realtime event naming can vary by model/version.
    if (parsed.type === "response.audio.delta" && typeof parsed.delta === "string") {
      return parsed.delta;
    }
    if (parsed.type === "response.output_audio.delta" && typeof parsed.delta === "string") {
      return parsed.delta;
    }
    if (parsed.type === "response.audio" && typeof parsed.audio === "string") {
      return parsed.audio;
    }
    return null;
  } catch {
    return null;
  }
}

function createOpenAiRealtimeSocket(options: BridgeOptions) {
  const url = new URL("wss://api.openai.com/v1/realtime");
  url.searchParams.set("model", options.openAiRealtimeModel);

  return new WebSocket(url, {
    headers: {
      Authorization: `Bearer ${options.openAiApiKey}`,
      "OpenAI-Beta": "realtime=v1"
    }
  });
}

export function startMediaBridgeServer(options: BridgeOptions) {
  const wss = new WebSocketServer({
    port: options.port,
    path: options.path
  });

  wss.on("connection", (twilioSocket: WebSocket) => {
    let streamSid: string | null = null;
    let callSid: string | null = null;

    const openAiSocket = createOpenAiRealtimeSocket(options);

    openAiSocket.on("open", () => {
      logLifecycleEvent("realtime_bridge_connected", {
        side: "openai"
      });

      openAiSocket.send(
        JSON.stringify({
          type: "session.update",
          session: {
            modalities: ["audio", "text"],
            input_audio_format: "g711_ulaw",
            output_audio_format: "g711_ulaw",
            turn_detection: { type: "server_vad" }
          }
        })
      );
    });

    openAiSocket.on("message", (rawData: WebSocket.RawData) => {
      if (twilioSocket.readyState !== WebSocket.OPEN || !streamSid) {
        return;
      }

      const audioBase64 = parseOpenAiAudioDelta(String(rawData));
      if (!audioBase64) {
        return;
      }

      twilioSocket.send(
        JSON.stringify(
          mapOpenAIAudioDeltaToTwilioMedia({
            streamSid,
            audioBase64
          })
        )
      );
    });

    openAiSocket.on("error", (error: Error) => {
      logLifecycleEvent("realtime_bridge_failed", {
        side: "openai",
        message: error.message,
        callSid
      });
      if (twilioSocket.readyState === WebSocket.OPEN) {
        twilioSocket.close();
      }
    });

    twilioSocket.on("message", (rawData: WebSocket.RawData) => {
      const twilioEvent = parseTwilioStreamEvent(String(rawData));
      if (!twilioEvent) {
        return;
      }

      if (isTwilioStartEvent(twilioEvent)) {
        streamSid = twilioEvent.start.streamSid;
        callSid = twilioEvent.start.callSid ?? null;
        return;
      }

      if (isTwilioMediaEvent(twilioEvent)) {
        if (openAiSocket.readyState !== WebSocket.OPEN) {
          return;
        }

        openAiSocket.send(
          JSON.stringify(
            mapTwilioMediaToOpenAIInputAudio(twilioEvent.media.payload)
          )
        );
        return;
      }

      if (isTwilioStopEvent(twilioEvent)) {
        openAiSocket.close();
      }
    });

    twilioSocket.on("close", () => {
      if (openAiSocket.readyState === WebSocket.OPEN) {
        openAiSocket.close();
      }
    });
  });

  return wss;
}

if (process.argv[1]?.endsWith("media-bridge-server.ts")) {
  const openAiApiKey = process.env.OPENAI_API_KEY;
  if (!openAiApiKey) {
    throw new Error("OPENAI_API_KEY is required to run media bridge server.");
  }

  const port = Number(process.env.MEDIA_STREAM_PORT ?? 3001);
  const path = process.env.MEDIA_STREAM_PATH ?? "/api/media-stream";
  const model = process.env.OPENAI_REALTIME_MODEL ?? "gpt-realtime";

  startMediaBridgeServer({
    port,
    path,
    openAiApiKey,
    openAiRealtimeModel: model
  });

  console.log(`Media bridge server listening on ws://localhost:${port}${path}`);
}
