import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AIModel {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const AI_MODELS: AIModel[] = [
  { id: "chatgpt", name: "ChatGPT", icon: "🤖", color: "142 71% 45%" },
  { id: "gemini", name: "Gemini", icon: "✨", color: "217 91% 60%" },
  { id: "perplexity", name: "Perplexity", icon: "🔍", color: "280 70% 60%" },
  { id: "gemini_flash", name: "Gemini Flash", icon: "⚡", color: "45 93% 58%" },
];

interface ModelSelectorProps {
  selected: string[];
  onChange: (models: string[]) => void;
}

const ModelSelector = ({ selected, onChange }: ModelSelectorProps) => {
  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((m) => m !== id)
        : [...selected, id]
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <p className="text-sm text-muted-foreground mb-3 tracking-wide uppercase">Select AI Models</p>
      <div className="flex flex-wrap gap-3">
        {AI_MODELS.map((model) => {
          const isSelected = selected.includes(model.id);
          return (
            <motion.button
              key={model.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggle(model.id)}
              className={cn(
                "flex items-center gap-2.5 px-5 py-3 rounded-xl glass-border transition-all duration-300 cursor-pointer select-none text-sm font-medium",
                isSelected
                  ? "bg-primary/15 border-primary/40 text-foreground shadow-md"
                  : "bg-surface-element text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              style={
                isSelected
                  ? { boxShadow: `0 0 16px hsl(${model.color} / 0.15)` }
                  : undefined
              }
            >
              <span className="text-lg">{model.icon}</span>
              <span>{model.name}</span>
              {isSelected && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-1 w-2 h-2 rounded-full bg-primary"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default ModelSelector;
