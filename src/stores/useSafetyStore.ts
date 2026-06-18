import { create } from "zustand";
import { getStoryById, getStoryNode, StoryNode } from "@/data/mockStories";

interface SafetyState {
  currentStoryId: string | null;
  currentNodeId: string | null;
  isTyping: boolean;
  displayedText: string;
  history: string[];
  completedStories: string[];
  showChoices: boolean;
  selectedChoice: number | null;
  showResult: boolean;
  earnedBadge: boolean;
  isInStory: boolean;
  startStory: (storyId: string) => void;
  goToNode: (nodeId: string) => void;
  chooseOption: (nextNodeId: string, choiceIndex: number) => void;
  restartStory: () => void;
  exitStory: () => void;
  skipTyping: () => void;
  setEarnedBadge: (val: boolean) => void;
  resetResult: () => void;
}

export const useSafetyStore = create<SafetyState>((set, get) => ({
  currentStoryId: null,
  currentNodeId: null,
  isTyping: false,
  displayedText: "",
  history: [],
  completedStories: [],
  showChoices: false,
  selectedChoice: null,
  showResult: false,
  earnedBadge: false,
  isInStory: false,

  startStory: (storyId) => {
    const story = getStoryById(storyId);
    if (!story) return;

    const startNode = story.nodes.find((n) => n.id === "start");
    if (!startNode) return;

    set({
      currentStoryId: storyId,
      currentNodeId: "start",
      history: ["start"],
      isTyping: true,
      displayedText: "",
      showChoices: false,
      selectedChoice: null,
      showResult: false,
      earnedBadge: false,
      isInStory: true,
    });

    typeText(startNode.text);
  },

  goToNode: (nodeId) => {
    const story = getStoryById(get().currentStoryId!);
    if (!story) return;

    const node = getStoryNode(story, nodeId);
    if (!node) return;

    set({
      currentNodeId: nodeId,
      history: [...get().history, nodeId],
      isTyping: true,
      displayedText: "",
      showChoices: false,
      selectedChoice: null,
      showResult: false,
    });

    typeText(node.text);
  },

  chooseOption: (nextNodeId, choiceIndex) => {
    if (get().isTyping) return;

    set({
      selectedChoice: choiceIndex,
      showResult: true,
      showChoices: false,
    });

    setTimeout(() => {
      const state = get();
      const nextStory = getStoryById(state.currentStoryId!);
      const nextNode = nextStory?.nodes.find((n) => n.id === nextNodeId);

      if (nextNode) {
        set({
          currentNodeId: nextNodeId,
          history: [...state.history, nextNodeId],
          isTyping: true,
          displayedText: "",
          showChoices: false,
          selectedChoice: null,
          showResult: false,
        });

        typeText(nextNode.text);
      }
    }, 1500);
  },

  restartStory: () => {
    const storyId = get().currentStoryId;
    if (!storyId) return;
    get().startStory(storyId);
  },

  exitStory: () => {
    set({
      currentStoryId: null,
      currentNodeId: null,
      isTyping: false,
      displayedText: "",
      history: [],
      showChoices: false,
      selectedChoice: null,
      showResult: false,
      earnedBadge: false,
      isInStory: false,
    });
  },

  skipTyping: () => {
    const state = get();
    if (!state.isTyping) return;

    const story = getStoryById(state.currentStoryId!);
    if (!story) return;
    const node = getStoryNode(story, state.currentNodeId!);
    if (!node) return;

    set({
      displayedText: node.text,
      isTyping: false,
      showChoices: true,
    });
  },

  setEarnedBadge: (val) => {
    set({ earnedBadge: val });
  },

  resetResult: () => {
    set({
      showResult: false,
      selectedChoice: null,
    });
  },
}));

let typingTimer: number | null = null;

function typeText(text: string) {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }

  let index = 0;
  const speed = 45;

  typingTimer = window.setInterval(() => {
    const state = useSafetyStore.getState();
    if (!state.isTyping) {
      if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = null;
      }
      return;
    }

    index += 1;
    if (index >= text.length) {
      useSafetyStore.setState({
        displayedText: text,
        isTyping: false,
        showChoices: true,
      });
      if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = null;
      }
    } else {
      useSafetyStore.setState({ displayedText: text.substring(0, index) });
    }
  }, speed);
}

export function getCurrentNode(): StoryNode | null {
  const state = useSafetyStore.getState();
  if (!state.currentStoryId || !state.currentNodeId) return null;

  const story = getStoryById(state.currentStoryId);
  if (!story) return null;

  return getStoryNode(story, state.currentNodeId) || null;
}

export function isStoryInProgress(): boolean {
  const state = useSafetyStore.getState();
  if (!state.isInStory || !state.currentStoryId || !state.currentNodeId) {
    return false;
  }
  if (state.currentNodeId === "start") {
    return false;
  }
  const story = getStoryById(state.currentStoryId);
  if (!story) return false;
  const node = getStoryNode(story, state.currentNodeId);
  if (node?.isEnding) {
    return false;
  }
  return true;
}
