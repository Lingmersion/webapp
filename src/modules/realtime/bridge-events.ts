export type TwilioStreamStartEvent = {
  event: "start";
  start: {
    streamSid: string;
    callSid?: string;
    accountSid?: string;
  };
};

export type TwilioStreamMediaEvent = {
  event: "media";
  media: {
    payload: string;
  };
};

export type TwilioStreamStopEvent = {
  event: "stop";
};

export type TwilioStreamEvent =
  | TwilioStreamStartEvent
  | TwilioStreamMediaEvent
  | TwilioStreamStopEvent
  | { event: string; [key: string]: unknown };

export function parseTwilioStreamEvent(raw: string): TwilioStreamEvent | null {
  try {
    const parsed = JSON.parse(raw) as TwilioStreamEvent;
    if (!parsed || typeof parsed !== "object" || typeof parsed.event !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isTwilioStartEvent(event: TwilioStreamEvent): event is TwilioStreamStartEvent {
  const start = (event as { start?: { streamSid?: unknown } }).start;
  return (
    event.event === "start" &&
    typeof start === "object" &&
    start !== null &&
    typeof start.streamSid === "string"
  );
}

export function isTwilioMediaEvent(event: TwilioStreamEvent): event is TwilioStreamMediaEvent {
  const media = (event as { media?: { payload?: unknown } }).media;
  return (
    event.event === "media" &&
    typeof media === "object" &&
    media !== null &&
    typeof media.payload === "string"
  );
}

export function isTwilioStopEvent(event: TwilioStreamEvent): event is TwilioStreamStopEvent {
  return event.event === "stop";
}

export function mapTwilioMediaToOpenAIInputAudio(payload: string) {
  return {
    type: "input_audio_buffer.append",
    audio: payload
  };
}

export function mapOpenAIAudioDeltaToTwilioMedia(params: {
  streamSid: string;
  audioBase64: string;
}) {
  return {
    event: "media",
    streamSid: params.streamSid,
    media: {
      payload: params.audioBase64
    }
  };
}
