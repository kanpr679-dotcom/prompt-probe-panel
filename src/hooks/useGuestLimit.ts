import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const STORAGE_KEY = "nexusai_guest_prompts";
const MAX_GUEST_PROMPTS = 5;

export const useGuestLimit = () => {
  const { user } = useAuth();

  const getCount = (): number => {
    try {
      return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
    } catch {
      return 0;
    }
  };

  const [showLimitModal, setShowLimitModal] = useState(false);

  const canSendPrompt = useCallback((): boolean => {
    if (user) return true;
    return getCount() < MAX_GUEST_PROMPTS;
  }, [user]);

  const recordPrompt = useCallback(() => {
    if (user) return;
    const current = getCount();
    localStorage.setItem(STORAGE_KEY, String(current + 1));
  }, [user]);

  const tryPrompt = useCallback((): boolean => {
    if (user) return true;
    if (getCount() >= MAX_GUEST_PROMPTS) {
      setShowLimitModal(true);
      return false;
    }
    return true;
  }, [user]);

  const remainingPrompts = user ? Infinity : Math.max(0, MAX_GUEST_PROMPTS - getCount());

  return {
    canSendPrompt,
    recordPrompt,
    tryPrompt,
    showLimitModal,
    setShowLimitModal,
    remainingPrompts,
  };
};
