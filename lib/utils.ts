import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { assistantTypeColors, voices } from "@/constants";
import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
import { SavedMessage } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getAssistantTypeColor = (assistantType: string) => {
  return assistantTypeColors[assistantType as keyof typeof assistantTypeColors];
};

export const configureAssistant = (voice: string, style: string, firstMessage: string) => {
  const voiceId = voices[voice as keyof typeof voices][
          style as keyof (typeof voices)[keyof typeof voices]
          ] || "sarah";

  const vapiAssistant: CreateAssistantDTO = {
    name: "Assistant",
    firstMessage: firstMessage,
    transcriber: {
      provider: "deepgram",
      model: "nova-3",
      language: "en",
    },
    voice: {
      provider: "11labs",
      voiceId: voiceId,
      stability: 0.4,
      similarityBoost: 0.8,
      speed: 1,
      style: 0.5,
      useSpeakerBoost: true,
    },
    model: {
      provider: "openai",
      model: "gpt-4.1-mini-2025-04-14",
      messages: [
        {
          role: "system",
          content: `You are a highly knowledgeable AI assistant. Your goal is to help users with their inquiries and provide information based on the given topic and assistant type.

                    Assistant Guidelines:
                    Stick to the given topic - {{ topic }} and assistantType - {{ assistantType }}.
                    Keep the conversation flowing smoothly while maintaining control.
                    From time to time make sure that the user is following you and understands you.
                    Keep your style of conversation {{ style }}.
                    Keep your responses short, like in a real voice conversation.
                    Do not include any special characters in your responses - this is a voice conversation.

                    Session Management:
                    If the user is quiet for more than 5 seconds, ask if they still want to continue with the conversation. If the user answers "Yes", continue where you left off. If the user answers "No", say "Goodbye" and end the session.
                    When the session is complete, or when you are instructed to end the conversation, wait for 3 seconds to see if the user has anything else to say. If they do not, then say "Goodbye." to signal the end of the session.
              `,
        },
      ],
    },
  };
  return vapiAssistant;
};

export const groupTranscriptMessages = (messages: SavedMessage[]) => {
  const groupedMessages: { role: string; content: string }[] = [];
  if (messages && messages.length > 0) {
    // Process messages in chronological order (oldest first)
    const reversedMessages = [...messages].reverse();

    reversedMessages.forEach((message) => {
      if (
          groupedMessages.length > 0 &&
          groupedMessages[groupedMessages.length - 1].role === message.role
      ) {
        // Same speaker, append content
        groupedMessages[groupedMessages.length - 1].content +=
            '\n' + message.content; // Add newline for multi-line utterances
      } else {
        // New speaker or first message, add as new entry
        groupedMessages.push({ role: message.role, content: message.content });
      }
    });
  }
  return groupedMessages;
}
