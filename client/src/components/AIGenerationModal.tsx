import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface AIGenerationModalProps {
  open: boolean;
  onClose: () => void;
  isGenerating: boolean;
}

export default function AIGenerationModal({ open, onClose, isGenerating }: AIGenerationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" data-testid="ai-generation-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <i className="fas fa-magic text-primary"></i>
            <span>AI Generation in Progress</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-check text-primary-foreground text-sm"></i>
            </div>
            <span className="text-foreground">Analyzing exam board specifications...</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-check text-primary-foreground text-sm"></i>
            </div>
            <span className="text-foreground">Reviewing prior knowledge requirements...</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`w-6 h-6 border-2 border-primary rounded-full flex items-center justify-center ${isGenerating ? 'animate-spin' : ''}`}>
              {isGenerating ? (
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              ) : (
                <i className="fas fa-check text-primary text-sm"></i>
              )}
            </div>
            <span className="text-foreground">Generating structured lesson content...</span>
          </div>
          
          <div className={`flex items-center space-x-3 ${!isGenerating ? '' : 'opacity-50'}`}>
            <div className="w-6 h-6 border-2 border-border rounded-full"></div>
            <span className="text-muted-foreground">Creating practice activities...</span>
          </div>
          
          <div className={`flex items-center space-x-3 ${!isGenerating ? '' : 'opacity-50'}`}>
            <div className="w-6 h-6 border-2 border-border rounded-full"></div>
            <span className="text-muted-foreground">Finalizing presentation format...</span>
          </div>
        </div>
        
        <div className="p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground mb-2">Estimated completion:</p>
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-background rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-1000" 
                style={{ width: isGenerating ? "45%" : "100%" }}
              ></div>
            </div>
            <span className="text-sm font-medium text-foreground">
              {isGenerating ? "30 seconds" : "Complete"}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
