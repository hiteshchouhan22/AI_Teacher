const { create } = require("zustand");
import { modelConfig } from "@/config/models";

export const teachers = ["Nanami", "Naoki"];

export const useAITeacher = create((set, get) => ({
  messages: [],
  currentMessage: null,
  teacher: teachers[0],
  setTeacher: (teacher) => {
    set(() => ({
      teacher,
      messages: get().messages.map((message) => {
        message.audioPlayer = null; // New teacher, new Voice
        return message;
      }),
    }));
  },
  classroom: "default",
  setClassroom: (classroom) => {
    set(() => ({
      classroom,
    }));
  },
  loading: false,
  furigana: true,
  setFurigana: (furigana) => {
    set(() => ({
      furigana,
    }));
  },
  english: true,
  setEnglish: (english) => {
    set(() => ({
      english,
    }));
  },
  speech: "formal",
  setSpeech: (speech) => {
    set(() => ({
      speech,
    }));
  },
  askAI: async (question) => {
    if (!question) {
      return;
    }
    const message = {
      question,
      id: get().messages.length,
    };
    set(() => ({
      loading: true,
    }));

    const speech = get().speech;

    // Ask AI
    const res = await fetch(`/api/ai?question=${question}&speech=${speech}`);
    const data = await res.json();
    message.answer = data;
    message.speech = speech;

    set(() => ({
      currentMessage: message,
    }));

    set((state) => ({
      messages: [...state.messages, message],
      loading: false,
    }));
    get().playMessage(message);
  },
  playMessage: async (message) => {
    set(() => ({
      currentMessage: message,
    }));

    // Get Japanese text
    const text = Array.isArray(message.answer.japanese)
      ? message.answer.japanese.map((word) => word.word).join(" ")
      : "";
    console.log("[TTS Client] Requesting TTS for:", text);

    // Fetch Deepgram TTS audio and play
    try {
      const audioRes = await fetch(`/api/tts?text=${encodeURIComponent(text)}`);
      console.log("[TTS Client] Response status:", audioRes.status);
      if (audioRes.headers.get("Content-Type") === "application/json") {
        const error = await audioRes.json();
        console.error("[TTS Client] Error from TTS API:", error);
        set(() => ({ currentMessage: null }));
        return;
      }
      const audio = await audioRes.blob();
      console.log("[TTS Client] Audio blob size:", audio.size);
      const audioUrl = URL.createObjectURL(audio);
      let audioPlayer;
      try {
        audioPlayer = new Audio(audioUrl);
        audioPlayer.onended = () => {
          set(() => ({
            currentMessage: null,
          }));
        };
        audioPlayer.play();
      } catch (err) {
        // If browser cannot play WAV, show a download link
        console.error("[TTS Client] Audio playback failed, providing download link.", err);
        const link = document.createElement('a');
        link.href = audioUrl;
        link.download = 'tts.wav';
        link.textContent = 'Download TTS Audio';
        document.body.appendChild(link);
        setTimeout(() => document.body.removeChild(link), 10000);
        set(() => ({ currentMessage: null }));
      }
    } catch (err) {
      console.error("[TTS Client] Exception:", err);
      set(() => ({
        currentMessage: null,
      }));
    }
  },
  stopMessage: (message) => {
    message.audioPlayer.pause();
    set(() => ({
      currentMessage: null,
    }));
  },
}));