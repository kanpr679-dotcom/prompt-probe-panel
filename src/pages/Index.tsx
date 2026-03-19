import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Brain, Search, BarChart3 } from "lucide-react";
import PromptInput from "@/components/PromptInput";
import ModelSelector from "@/components/ModelSelector";
import ResultsGrid from "@/components/ResultsGrid";
import AppSidebar from "@/components/AppSidebar";
import AppHeader from "@/components/AppHeader";
import GuestLimitModal from "@/components/GuestLimitModal";
import { useAuth } from "@/contexts/AuthContext";
import { useGuestLimit } from "@/hooks/useGuestLimit";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ChatHistoryItem {
  id: string;
  prompt: string;
  timestamp: Date;
}

type ModelResult = {
  response: string | null;
  isLoading: boolean;
  error?: string | null;
};

const WELCOME_CARDS = [
  { icon: Brain, title: "Compare AI reasoning", desc: "See how different models think" },
  { icon: Search, title: "Research questions", desc: "Get multi-perspective answers" },
  { icon: Zap, title: "Speed vs quality", desc: "Compare response times" },
  { icon: BarChart3, title: "Benchmark models", desc: "Evaluate output quality" },
];

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tryPrompt, recordPrompt, showLimitModal, setShowLimitModal, remainingPrompts } = useGuestLimit();

  const [selectedModels, setSelectedModels] = useState<string[]>(["chatgpt", "gemini"]);
  const [results, setResults] = useState<Record<string, ModelResult>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);

  const handleGenerate = useCallback(
    async (prompt: string) => {
      // Check guest limit
      if (!tryPrompt()) return;

      if (selectedModels.length === 0) {
        toast.error("Please select at least one AI model");
        return;
      }

      setIsGenerating(true);

      // Record prompt usage for guests
      recordPrompt();

      const loadingState: Record<string, ModelResult> = {};
      selectedModels.forEach((id) => {
        loadingState[id] = { response: null, isLoading: true };
      });
      setResults(loadingState);

      setHistory((prev) => [
        { id: crypto.randomUUID(), prompt, timestamp: new Date() },
        ...prev.slice(0, 19),
      ]);

      try {
        const { data, error: fnError } = await supabase.functions.invoke("generate", {
          body: { prompt, models: selectedModels },
        });

        if (fnError) throw fnError;

        const { results: apiResults, errors: apiErrors } = data as {
          results: Record<string, string>;
          errors: Record<string, string>;
        };

        const finalState: Record<string, ModelResult> = {};
        selectedModels.forEach((id) => {
          finalState[id] = {
            response: apiResults?.[id] ?? null,
            isLoading: false,
            error: apiErrors?.[id] ?? null,
          };
        });
        setResults(finalState);
      } catch (e) {
        console.error("Generate error:", e);
        toast.error("Failed to generate responses");
        const errorState: Record<string, ModelResult> = {};
        selectedModels.forEach((id) => {
          errorState[id] = { response: null, isLoading: false, error: "Request failed" };
        });
        setResults(errorState);
      }

      setIsGenerating(false);
    },
    [selectedModels, tryPrompt, recordPrompt]
  );

  const handleSelectHistory = (item: ChatHistoryItem) => {
    handleGenerate(item.prompt);
    setSidebarOpen(false);
  };

  const hasResults = Object.values(results).some((r) => r.response || r.isLoading);

  return (
    <div className="min-h-screen flex w-full">
      <AppSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        history={history}
        onSelectHistory={handleSelectHistory}
        onClearHistory={() => setHistory([])}
      />

      <div className="flex-1 flex flex-col min-h-screen">
        <AppHeader onMenuToggle={() => setSidebarOpen((o) => !o)} />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
            <AnimatePresence>
              {!hasResults && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="text-center pt-8 pb-4"
                >
                  <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
                    Compare AI Models
                  </h1>
                  <p className="text-muted-foreground text-lg max-w-lg mx-auto mb-10">
                    Send one prompt, get responses from multiple AI platforms side-by-side.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mb-8">
                    {WELCOME_CARDS.map((card) => (
                      <div
                        key={card.title}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-panel glass-border text-center"
                      >
                        <card.icon className="h-6 w-6 text-primary" />
                        <span className="text-xs font-medium">{card.title}</span>
                        <span className="text-xs text-muted-foreground">{card.desc}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <PromptInput onSubmit={handleGenerate} isLoading={isGenerating} />

            {/* Guest prompt counter */}
            {!user && (
              <p className="text-center text-xs text-muted-foreground">
                {remainingPrompts > 0
                  ? `${remainingPrompts} free prompt${remainingPrompts !== 1 ? "s" : ""} remaining`
                  : "Free limit reached — sign in to continue"}
              </p>
            )}

            <ModelSelector selected={selectedModels} onChange={setSelectedModels} />
            <ResultsGrid results={results} selectedModels={selectedModels} />
          </div>
        </main>
      </div>

      {/* Guest limit modal */}
      <GuestLimitModal
        open={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        onSignUp={() => {
          setShowLimitModal(false);
          navigate("/auth?mode=signup");
        }}
        onSignIn={() => {
          setShowLimitModal(false);
          navigate("/auth?mode=signin");
        }}
      />
    </div>
  );
};

export default Index;
