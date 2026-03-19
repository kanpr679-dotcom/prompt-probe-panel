import { Sparkles, History, Trash2, X, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface ChatHistoryItem {
  id: string;
  prompt: string;
  timestamp: Date;
}

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: ChatHistoryItem[];
  onSelectHistory: (item: ChatHistoryItem) => void;
  onClearHistory: () => void;
}

const AppSidebar = ({ isOpen, onClose, history, onSelectHistory, onClearHistory }: AppSidebarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 lg:hidden",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 w-[300px] bg-sidebar z-50 border-r border-sidebar-border flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          "lg:relative lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold tracking-tight text-lg">NexusAI</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-element transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="flex items-center justify-between px-2 mb-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
              <History className="h-3.5 w-3.5" />
              Recent
            </div>
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {history.length === 0 && (
            <p className="text-muted-foreground text-sm px-2 py-4 italic">No history yet</p>
          )}

          <div className="space-y-1">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectHistory(item)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-surface-element transition-all duration-200 truncate"
              >
                {item.prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border space-y-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                {user.email?.charAt(0).toUpperCase() ?? "U"}
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-medium truncate">{user.email}</p>
              </div>
              <button
                onClick={signOut}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-surface-element transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Button
              variant="hero"
              size="sm"
              className="w-full"
              onClick={() => { onClose(); navigate("/auth"); }}
            >
              Sign In / Sign Up
            </Button>
          )}
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;
