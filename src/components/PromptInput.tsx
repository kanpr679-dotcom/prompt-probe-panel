import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
}

const PromptInput = ({ onSubmit, isLoading }: PromptInputProps) => {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = () => {
    if (!prompt.trim() || isLoading) return;
    onSubmit(prompt.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="relative rounded-2xl bg-surface-panel glass-border transition-all duration-300 focus-within:border-primary/40 focus-within:accent-glow">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter your prompt to compare AI responses..."
          rows={3}
          className="w-full resize-none bg-transparent px-5 pt-5 pb-14 text-foreground placeholder:text-muted-foreground focus:outline-none text-base leading-relaxed"
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <span className="text-xs text-muted-foreground mr-2 hidden sm:inline">
            Shift+Enter for new line
          </span>
          <Button
            variant="hero"
            size="lg"
            onClick={handleSubmit}
            disabled={!prompt.trim() || isLoading}
            className="gap-2"
          >
            {isLoading ? (
              <>
                <Sparkles className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Generate Results
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PromptInput;
