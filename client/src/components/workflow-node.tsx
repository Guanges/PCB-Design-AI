import { Handle, Position, NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { Brain, Cpu, MessageSquare, CheckCircle, GitBranch, PlayCircle } from "lucide-react";

interface WorkflowNodeData extends Record<string, unknown> {
  label: string;
  type: string;
  status: string;
  isActive: boolean;
  isDone: boolean;
}

// Custom node types for the workflow visualization
export const WorkflowNode = ({ data, selected }: NodeProps) => {
  const nodeData = data as WorkflowNodeData;
  const isActive = nodeData.isActive;
  const isDone = nodeData.isDone;

  const getIcon = () => {
    switch (nodeData.type) {
      case 'planning': return <Brain className="w-5 h-5" />;
      case 'executing': return <Cpu className="w-5 h-5" />;
      case 'feedback': return <MessageSquare className="w-5 h-5" />;
      case 'done': return <CheckCircle className="w-5 h-5" />;
      case 'start': return <PlayCircle className="w-5 h-5" />;
      default: return <GitBranch className="w-5 h-5" />;
    }
  };

  return (
    <div className={cn(
      "px-4 py-3 rounded-lg border-2 min-w-[150px] transition-all duration-300 shadow-lg",
      isActive ? "bg-primary/10 border-primary shadow-primary/20 scale-105" : "bg-card border-border",
      isDone ? "border-green-500/50 bg-green-500/5" : "",
      selected ? "ring-2 ring-ring" : ""
    )}>
      <Handle type="target" position={Position.Top} className="!bg-muted-foreground" />
      
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
          isActive ? "bg-primary text-primary-foreground animate-pulse" : "bg-secondary text-muted-foreground",
          isDone ? "bg-green-500 text-white" : ""
        )}>
          {getIcon()}
        </div>
        <div>
          <div className="text-sm font-bold">{nodeData.label}</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{nodeData.status}</div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-muted-foreground" />
    </div>
  );
};
