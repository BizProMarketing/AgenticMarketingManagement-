import React, { useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  Node, 
  Edge,
  MarkerType,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Network, Loader2, Brain, Zap, LineChart, Target, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const nodeTypes = {
  agent: ({ data }: any) => {
    const Icon = data.icon || Brain;
    return (
      <div className={`p-4 rounded-2xl border bg-zinc-900/90 backdrop-blur-xl shadow-2xl min-w-[180px] transition-all ${
        data.status === 'executing' ? 'border-emerald-500 shadow-emerald-500/20 animate-pulse' : 
        data.status === 'completed' ? 'border-emerald-500/50' : 'border-zinc-800'
      }`}>
        <Handle type="target" position={Position.Top} className="w-2 h-2 bg-emerald-500 border-none" />
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 rounded-lg ${
            data.status === 'executing' ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400'
          }`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{data.type}</div>
        </div>
        <div className="font-bold text-sm text-zinc-100">{data.label}</div>
        {data.status === 'completed' && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
            <ShieldCheck className="w-3 h-3" />
            VERIFIED
          </div>
        )}
        <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-emerald-500 border-none" />
      </div>
    );
  }
};

interface WorkflowTabProps {
  workflow: any[];
  initializeWorkflow: () => Promise<void>;
  isProcessing: boolean;
}

export const WorkflowTab: React.FC<WorkflowTabProps> = ({ workflow, initializeWorkflow, isProcessing }) => {
  const { nodes, edges } = useMemo(() => {
    const initialNodes: Node[] = workflow.map((node, i) => ({
      id: node.id,
      type: 'agent',
      position: { x: (i % 3) * 250, y: Math.floor(i / 3) * 150 },
      data: { 
        ...node,
        icon: node.type === 'Strategy' ? Target : 
              node.type === 'Creative' ? Zap : 
              node.type === 'Analytics' ? LineChart : Brain
      },
    }));

    const initialEdges: Edge[] = [];
    for (let i = 0; i < workflow.length - 1; i++) {
      initialEdges.push({
        id: `e${workflow[i].id}-${workflow[i+1].id}`,
        source: workflow[i].id,
        target: workflow[i+1].id,
        animated: workflow[i].status === 'executing',
        style: { stroke: workflow[i].status === 'completed' ? '#10b981' : '#3f3f46', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: workflow[i].status === 'completed' ? '#10b981' : '#3f3f46',
        },
      });
    }

    return { nodes: initialNodes, edges: initialEdges };
  }, [workflow]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 h-full flex flex-col">
      <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-3xl space-y-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Agentic Workflow Canvas</h2>
            <p className="text-sm text-zinc-500">Visual map of how your marketing agents are collaborating on this goal.</p>
          </div>
          <button 
            onClick={initializeWorkflow}
            disabled={isProcessing}
            className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-xl hover:bg-zinc-700 transition-colors flex items-center gap-2 text-sm font-bold"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Network className="w-4 h-4" />}
            Map Workflow
          </button>
        </div>

        <div className="relative flex-1 bg-black border border-zinc-800 rounded-3xl overflow-hidden">
          {workflow.length > 0 ? (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              className="bg-black"
            >
              <Background color="#18181b" gap={20} />
              <Controls className="bg-zinc-900 border-zinc-800 fill-zinc-400" />
            </ReactFlow>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 p-12">
              <div className="p-4 bg-zinc-900 rounded-full">
                <Network className="w-8 h-8 text-zinc-500" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold">No Workflow Mapped</h3>
                <p className="text-sm text-zinc-500 max-w-xs">
                  Initialize workflow to see agent orchestration.
                </p>
              </div>
              <button 
                onClick={initializeWorkflow}
                disabled={isProcessing}
                className="px-6 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all flex items-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Generate Workflow
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
