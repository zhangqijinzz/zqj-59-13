import { create } from "zustand";
import { getStorage, setStorage, generateId } from "@/utils/storage";
import { getRandomReply, ParentReply } from "@/data/mockMessages";

export type MessageType = "voice" | "drawing";
export type MessengerTab = "voice" | "drawing" | "history";

export interface Message {
  id: string;
  type: MessageType;
  content: string;
  timestamp: number;
  isFromParent: boolean;
  parentName?: string;
  replyText?: string;
  replyVoice?: string;
  mood?: "happy" | "touched" | "encouraging" | "missing";
}

export interface VoiceDraft {
  recorded: boolean;
  duration: number;
}

interface MessengerState {
  messages: Message[];
  isSending: boolean;
  isReceiving: boolean;
  currentReply: ParentReply | null;
  activeTab: MessengerTab;
  voiceDraft: VoiceDraft | null;
  drawingDataUrl: string | null;
  drawingColor: string;
  setActiveTab: (tab: MessengerTab) => void;
  setVoiceDraft: (draft: VoiceDraft | null) => void;
  setDrawingDataUrl: (data: string | null) => void;
  setDrawingColor: (color: string) => void;
  clearDrafts: () => void;
  sendMessage: (type: MessageType, content: string) => void;
  simulateReceive: () => void;
  clearCurrentReply: () => void;
}

function loadMessages(): Message[] {
  return getStorage<Message[]>("messenger_messages", []);
}

function saveMessages(messages: Message[]) {
  setStorage("messenger_messages", messages);
}

const DEFAULT_DRAWING_COLOR = "#333333";

export const useMessengerStore = create<MessengerState>((set, get) => {
  const messages = loadMessages();

  return {
    messages,
    isSending: false,
    isReceiving: false,
    currentReply: null,
    activeTab: "voice",
    voiceDraft: null,
    drawingDataUrl: null,
    drawingColor: DEFAULT_DRAWING_COLOR,

    setActiveTab: (tab) => {
      set({ activeTab: tab });
    },

    setVoiceDraft: (draft) => {
      set({ voiceDraft: draft });
    },

    setDrawingDataUrl: (data) => {
      set({ drawingDataUrl: data });
    },

    setDrawingColor: (color) => {
      set({ drawingColor: color });
    },

    clearDrafts: () => {
      set({
        voiceDraft: null,
        drawingDataUrl: null,
        drawingColor: DEFAULT_DRAWING_COLOR,
      });
    },

    sendMessage: (type, content) => {
      const newMessage: Message = {
        id: generateId(),
        type,
        content,
        timestamp: Date.now(),
        isFromParent: false,
      };

      const newMessages = [newMessage, ...get().messages];
      set({ messages: newMessages, isSending: true });
      saveMessages(newMessages);

      if (type === "voice") {
        set({ voiceDraft: null });
      } else if (type === "drawing") {
        set({ drawingDataUrl: null });
      }

      setTimeout(() => {
        set({ isSending: false, isReceiving: true });

        setTimeout(() => {
          const reply = getRandomReply();
          const parentMessage: Message = {
            id: generateId(),
            type: "voice",
            content: reply.voiceText,
            timestamp: Date.now(),
            isFromParent: true,
            parentName: "妈妈",
            replyText: reply.text,
            replyVoice: reply.voiceText,
            mood: reply.mood,
          };

          const updated = [parentMessage, ...get().messages];
          set({
            messages: updated,
            isReceiving: false,
            currentReply: reply,
          });
          saveMessages(updated);
        }, 2500);
      }, 2000);
    },

    simulateReceive: () => {
      set({ isReceiving: true });
      setTimeout(() => {
        const reply = getRandomReply();
        set({ currentReply: reply, isReceiving: false });
      }, 2000);
    },

    clearCurrentReply: () => {
      set({ currentReply: null });
    },
  };
});
