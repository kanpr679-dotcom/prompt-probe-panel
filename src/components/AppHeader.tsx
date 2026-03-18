import { Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  onMenuToggle: () => void;
}

const AppHeader = ({ onMenuToggle }: AppHeaderProps) => {
  return (
    <header className="h-14 px-4 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Button variant="icon" size="icon" onClick={onMenuToggle} className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-semibold tracking-tight hidden sm:inline">NexusAI Compare</span>
        </div>
      </div>
      <div className="text-xs text-muted-foreground">v1.0</div>
    </header>
  );
};

export default AppHeader;
