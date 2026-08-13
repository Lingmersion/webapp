import {
  mapOpenAIAudioDeltaToTwilioMedia,
  mapTwilioMediaToOpenAIInputAudio,
  parseTwilioStreamEvent
} from "@/modules/realtime/bridge-events";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function main() {
  const parsedStart = parseTwilioStreamEvent(
    JSON.stringify({
      event: "start",
      start: {
        streamSid: "MZ123",
        callSid: "CA123"
      }
    })
  );
  assert(parsedStart?.event === "start", "Twilio start event should parse.");

  const openAiInputAudio = mapTwilioMediaToOpenAIInputAudio("BASE64_AUDIO");
  assert(
    openAiInputAudio.type === "input_audio_buffer.append",
    "Twilio media should map to OpenAI append event."
  );
  assert(
    openAiInputAudio.audio === "BASE64_AUDIO",
    "Twilio payload should be preserved."
  );

  const twilioMedia = mapOpenAIAudioDeltaToTwilioMedia({
    streamSid: "MZ123",
    audioBase64: "OPENAI_DELTA_AUDIO"
  });
  assert(twilioMedia.event === "media", "OpenAI audio should map to Twilio media event.");
  assert(twilioMedia.streamSid === "MZ123", "Stream SID should be preserved.");
  assert(
    twilioMedia.media.payload === "OPENAI_DELTA_AUDIO",
    "OpenAI audio payload should be preserved."
  );

  console.log("bridge-events smoke test passed");
}

main();
