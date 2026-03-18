import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Brain, Search, BarChart3 } from "lucide-react";
import PromptInput from "@/components/PromptInput";
import ModelSelector from "@/components/ModelSelector";
import ResultsGrid from "@/components/ResultsGrid";
import AppSidebar from "@/components/AppSidebar";
import AppHeader from "@/components/AppHeader";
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

const MOCK_RESPONSES: Record<string, (prompt: string) => string> = {
  chatgpt: (p) =>
    `**ChatGPT Response**\n\nHere's my analysis of: "${p}"\n\nThis is a comprehensive response that demonstrates ChatGPT's reasoning capabilities. The model processes your prompt through multiple layers of understanding:\n\n1. **Context Analysis** — Understanding the nuance of your question\n2. **Knowledge Retrieval** — Drawing from training data\n3. **Response Generation** — Crafting a coherent, helpful answer\n\n> The key insight here is that modern language models excel at synthesizing information from diverse sources.\n\nLet me know if you'd like me to elaborate on any particular aspect.`,
  gemini: (p) =>
    `**Gemini Response**\n\nRegarding: "${p}"\n\nGoogle's Gemini model brings a multimodal perspective to this query. Here are the key points:\n\n- **Deep Understanding**: Leveraging Google's vast knowledge graph\n- **Factual Grounding**: Cross-referencing multiple data sources\n- **Structured Thinking**: Breaking down complex topics systematically\n\nGemini's approach emphasizes accuracy and breadth of coverage, making it particularly well-suited for research-oriented queries.\n\n\`\`\`\nConfidence: High\nSources: Multiple verified databases\n\`\`\``,
  perplexity: (p) =>
    `**Perplexity Response**\n\nSearching for: "${p}"\n\nBased on my real-time web search and analysis:\n\n📊 **Key Findings:**\n\n1. The latest research indicates several important developments in this area\n2. Multiple credible sources corroborate these findings\n3. Expert consensus supports a nuanced interpretation\n\n🔗 **Sources:**\n- Academic journals and peer-reviewed papers\n- Industry reports and whitepapers\n- Expert commentary and analysis\n\nPerplexity's strength lies in providing sourced, up-to-date information with citations.`,
  gemini_flash: (p) =>
    `**Gemini Flash Response**\n\nQuick answer for: "${p}"\n\n⚡ Gemini Flash delivers rapid, efficient responses:\n\n• Fast processing with optimized inference\n• Concise yet comprehensive answers\n• Cost-effective for high-volume queries\n\nThe Flash variant prioritizes speed while maintaining quality, making it ideal for applications requiring low latency.\n\n---\n*Processed in milliseconds with Gemini Flash architecture*`,
};

const WELCOME_CARDS = [
  { icon: Brain, title: "Compare AI reasoning", desc: "See how different models think" },
  { icon: Search, title: "Research questions", desc: "Get multi-perspective answers" },
  { icon: Zap, title: "Speed vs quality", desc: "Compare response times" },
  { icon: BarChart3, title: "Benchmark models", desc: "Evaluate output quality" },
];

const Index = () => {
  const [selectedModels, setSelectedModels] = useState<string[]>(["chatgpt", "gemini"]);
  const [results, setResults] = useState<Record<string, ModelResult>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);

  const handleGenerate = useCallback(
    async (prompt: string) => {
      if (selectedModels.length === 0) {
        toast.error("Please select at least one AI model");
        return;
      }

      setIsGenerating(true);

      // Set loading state for all selected models
      const loadingState: Record<string, ModelResult> = {};
      selectedModels.forEach((id) => {
        loadingState[id] = { response: null, isLoading: true };
      });
      setResults(loadingState);

      // Add to history
      setHistory((prev) => [
        { id: crypto.randomUUID(), prompt, timestamp: new Date() },
        ...prev.slice(0, 19),
      ]);

      // Simulate parallel API calls with staggered delays
      const promises = selectedModels.map(
        (id) =>
          new Promise<void>((resolve) => {
            const delay = 800 + Math.random() * 2000;
            setTimeout(() => {
              const mockFn = MOCK_RESPONSES[id];
              setResults((prev) => ({
                ...prev,
                [id]: {
                  response: mockFn ? mockFn(prompt) : "Response unavailable",
                  isLoading: false,
                },
              }));
              resolve();
            }, delay);
          })
      );

      await Promise.all(promises);
      setIsGenerating(false);
    },
    [selectedModels]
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
            {/* Welcome state */}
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

            {/* Prompt input */}
            <PromptInput onSubmit={handleGenerate} isLoading={isGenerating} />

            {/* Model selector */}
            <ModelSelector selected={selectedModels} onChange={setSelectedModels} />

            {/* Results */}
            <ResultsGrid results={results} selectedModels={selectedModels} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
