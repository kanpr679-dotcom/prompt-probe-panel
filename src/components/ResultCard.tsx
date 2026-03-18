import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { AI_MODELS } from "./ModelSelector";

interface ResultCardProps {
  modelId: string;
  response: string | null;
  isLoading: boolean;
  error?: string | null;
}

const ResultCard = ({ modelId, response, isLoading, error }: ResultCardProps) => {
  const [copied, setCopied] = useState(false);
  const model = AI_MODELS.find((m) => m.id === modelId);

  const handleCopy = async () => {
    if (!response) return;
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex flex-col rounded-2xl bg-surface-panel glass-border overflow-hidden h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{model?.icon}</span>
          <span className="font-semibold text-sm tracking-tight">{model?.name}</span>
        </div>
        {response && (
          <button
            onClick={handleCopy}
            className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-surface-element"
          >
            {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-5 overflow-y-auto max-h-[400px] scrollbar-thin">
        {isLoading && (
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded-md w-full animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-muted via-surface-element to-muted" />
            <div className="h-4 bg-muted rounded-md w-4/5 animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-muted via-surface-element to-muted" />
            <div className="h-4 bg-muted rounded-md w-3/5 animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-muted via-surface-element to-muted" />
          </div>
        )}

        {error && (
          <p className="text-destructive text-sm">{error}</p>
        )}

        {response && !isLoading && (
          <div className="prose prose-invert prose-sm max-w-none text-muted-foreground leading-relaxed">
            <ReactMarkdown>{response}</ReactMarkdown>
          </div>
        )}

        {!response && !isLoading && !error && (
          <p className="text-muted-foreground text-sm italic">Waiting for prompt...</p>
        )}
      </div>
    </motion.div>
  );
};

export default ResultCard;
