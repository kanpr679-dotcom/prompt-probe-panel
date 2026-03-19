import { motion, AnimatePresence } from "framer-motion";
import { Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GuestLimitModalProps {
  open: boolean;
  onClose: () => void;
  onSignUp: () => void;
  onSignIn: () => void;
}

const GuestLimitModal = ({ open, onClose, onSignUp, onSignIn }: GuestLimitModalProps) => {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[90%] max-w-md"
          >
            <div className="relative rounded-2xl bg-card/90 backdrop-blur-xl glass-border p-8 text-center shadow-2xl">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-element transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Icon */}
              <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center accent-glow-sm">
                <Lock className="h-8 w-8 text-primary" />
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold tracking-tight mb-2">
                Free Limit Reached
              </h2>

              {/* Message */}
              <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                You've used your 5 free prompts. Please sign up or sign in to continue chatting.
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="hero"
                  size="lg"
                  className="flex-1"
                  onClick={onSignUp}
                >
                  Sign Up
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  onClick={onSignIn}
                >
                  Sign In
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GuestLimitModal;
