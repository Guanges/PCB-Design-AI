import { useState, useEffect } from 'react';
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useToast } from "@/hooks/use-toast";
import { useSimulation } from "@/lib/simulation";
import { Terminal } from "@/components/terminal";
import { Play, Square, Save, Download, Share2, Layers, Cpu, FileText, Settings, Sparkles, MessageSquare, Box } from "lucide-react";
import { ReactFlow, Background, Controls, useNodesState, useEdgesState, Position, MarkerType, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { WorkflowNode } from "@/components/workflow-node";
import { cn } from '@/lib/utils';

const initialNodes = [
  { id: '1', position: { x: 50, y: 50 }, data: { label: 'Start', type: 'start', status: 'ready', isActive: false, isDone: false }, type: 'custom' },
  { id: '2', position: { x: 50, y: 150 }, data: { label: 'Planning', type: 'planning', status: 'waiting', isActive: false, isDone: false }, type: 'custom' },
  { id: '3', position: { x: 50, y: 280 }, data: { label: 'Executing', type: 'executing', status: 'waiting', isActive: false, isDone: false }, type: 'custom' },
  { id: '4', position: { x: 50, y: 410 }, data: { label: 'Feedback', type: 'feedback', status: 'waiting', isActive: false, isDone: false }, type: 'custom' },
  { id: '5', position: { x: 50, y: 540 }, data: { label: 'Done', type: 'done', status: 'waiting', isActive: false, isDone: false }, type: 'custom' },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#334155' } },
  { id: 'e2-3', source: '2', target: '3', animated: false, style: { stroke: '#334155' } },
  { id: 'e3-4', source: '3', target: '4', animated: false, style: { stroke: '#334155' } },
  { id: 'e4-5', source: '4', target: '5', animated: false, style: { stroke: '#334155' } },
  { id: 'e4-3', source: '4', target: '3', sourceHandle: 'right', targetHandle: 'right', type: 'smoothstep', animated: false, label: 'Retry', style: { stroke: '#334155', strokeDasharray: '5,5' } },
];

const nodeTypes = { custom: WorkflowNode };

export default function Workspace() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("Design a low-power IoT sensor node with ESP32, BME280 sensor, and USB-C charging.");
  const { state, logs, progress, stats, artifacts, startSimulation, stopSimulation } = useSimulation();
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync simulation state with visualization
  useEffect(() => {
    setNodes((nds) => nds.map((node) => {
      const isStart = node.id === '1';
      const isPlanning = node.id === '2';
      const isExecuting = node.id === '3';
      const isFeedback = node.id === '4';
      const isDone = node.id === '5';

      let isActive = false;
      let isDoneState = false;

      if (state === 'idle') {
        if (isStart) isActive = true;
      } else if (state === 'planning') {
        if (isStart) isDoneState = true;
        if (isPlanning) isActive = true;
      } else if (state === 'executing') {
        if (isStart || isPlanning) isDoneState = true;
        if (isExecuting) isActive = true;
      } else if (state === 'feedback') {
        if (isStart || isPlanning || isExecuting) isDoneState = true;
        if (isFeedback) isActive = true;
      } else if (state === 'done') {
        isDoneState = true;
        if (isDone) isActive = true; // Highlight done node
      }

      return {
        ...node,
        data: {
          ...node.data,
          isActive,
          isDone: isDoneState,
          status: isActive ? 'Active' : isDoneState ? 'Done' : 'Waiting'
        }
      };
    }));

    // Update edges animation
    setEdges((eds) => eds.map((edge) => {
      let animated = false;
      let stroke = '#334155'; // Default slate

      if (state === 'planning' && edge.id === 'e1-2') { animated = true; stroke = '#00ffff'; }
      if (state === 'executing' && edge.id === 'e2-3') { animated = true; stroke = '#00ffff'; }
      if (state === 'feedback' && edge.id === 'e3-4') { animated = true; stroke = '#00ffff'; }
      if (state === 'done' && edge.id === 'e4-5') { animated = true; stroke = '#00ffff'; }
      
      // Feedback loop active
      if (state === 'feedback' && edge.id === 'e4-3') { animated = true; stroke = '#fbbf24'; }

      return { ...edge, animated, style: { ...edge.style, stroke } };
    }));

  }, [state, setNodes, setEdges]);

  const handleExport = () => {
    // Generate a simple blob to simulate source code download
    const sourceCode = `/* AEDA Generated PCB Project: ESP32-IoT-Node */\n\n${prompt}\n\n// Design Specs\n// MCU: ESP32-WROOM-32E\n// Components: ${stats.componentCount}\n// Iterations: ${stats.iterations}`;
    const blob = new Blob([sourceCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aeda_pcb_project.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Exporting Project",
      description: "Source code and CAD files have been packaged for download.",
    });
  };

  return (
    <Layout>
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card/50 backdrop-blur px-4 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="font-display font-bold text-lg">Project: ESP32-IoT-Node-v1</h2>
            <Badge variant="outline" className="font-mono text-xs">
              {state.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExport} disabled={state !== 'done'}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button 
              size="sm" 
              className={cn("gap-2", state === 'idle' || state === 'done' ? "bg-primary hover:bg-primary/90" : "bg-destructive hover:bg-destructive/90")}
              onClick={state === 'idle' || state === 'done' ? handleStart : stopSimulation}
            >
              {state === 'idle' || state === 'done' ? <Play className="w-4 h-4" /> : <Square className="w-4 h-4" />}
              {state === 'idle' || state === 'done' ? "Start Generation" : "Stop"}
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <ResizablePanelGroup direction="horizontal">
            
            {/* Left: Workflow Visualization */}
            <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="bg-sidebar/50">
              <div className="h-full flex flex-col">
                <div className="p-3 border-b border-sidebar-border bg-sidebar/50">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Orchestrator
                  </h3>
                </div>
                <div className="flex-1 relative">
                  <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    fitView
                    proOptions={{ hideAttribution: true }}
                    className="bg-grid-pattern"
                  >
                    <Background color="#334155" gap={20} size={1} />
                  </ReactFlow>
                </div>
                
                {/* Metrics */}
                <div className="p-4 border-t border-sidebar-border bg-sidebar/80 text-xs font-mono space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Iterations:</span>
                    <span className="text-foreground">{stats.iterations}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Components:</span>
                    <span className="text-foreground">{stats.componentCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Est. Cost:</span>
                    <span className="text-foreground">${stats.estimatedCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-amber-400">
                    <span>Errors:</span>
                    <span>{stats.drcErrors + stats.ercErrors}</span>
                  </div>
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle />

            {/* Center: Main View (Schematic/PCB/Spec) */}
            <ResizablePanel defaultSize={55}>
              <Tabs defaultValue="pcb" className="h-full flex flex-col">
                <div className="border-b border-border bg-card/50 px-4">
                  <TabsList className="h-12 bg-transparent">
                    <TabsTrigger value="spec" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-full px-4">
                      Design Spec
                    </TabsTrigger>
                    <TabsTrigger value="schematic" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-full px-4">
                      Schematic
                    </TabsTrigger>
                    <TabsTrigger value="pcb" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-full px-4">
                      PCB 3D View
                    </TabsTrigger>
                    <TabsTrigger value="bom" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none h-full px-4">
                      Bill of Materials
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 bg-background overflow-hidden relative">
                  <TabsContent value="spec" className="h-full m-0 p-6 overflow-auto">
                    <div className="max-w-3xl mx-auto prose prose-invert prose-headings:font-display prose-headings:text-foreground prose-p:text-muted-foreground">
                      <h1>Design Specification</h1>
                      <div className="p-4 bg-muted/30 rounded-lg border border-border font-mono text-sm mb-6">
                        {prompt}
                      </div>
                      <h3>Architecture Overview</h3>
                      <p>The system is built around the ESP32-WROOM-32E module, providing Wi-Fi/BLE connectivity. Power is managed via a TP4056 charger IC connected to a USB-C port.</p>
                      <h3>Constraints</h3>
                      <ul>
                        <li>Max PCB Size: 50x50mm</li>
                        <li>Layer Count: 2</li>
                        <li>Trace Width: 0.2mm (signal), 0.5mm (power)</li>
                      </ul>
                    </div>
                  </TabsContent>

                  <TabsContent value="schematic" className="h-full m-0 relative bg-[#0f172a]">
                    {artifacts.find(a => a.type === 'schematic')?.status === 'generated' ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <img src="/schematic-preview.png" alt="Schematic" className="max-w-full max-h-full opacity-90" />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground flex-col gap-2">
                        <Cpu className="w-12 h-12 opacity-20" />
                        <p>Waiting for generation...</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="pcb" className="h-full m-0 relative bg-black">
                     {artifacts.find(a => a.type === 'pcb')?.status === 'generated' ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <img src="/pcb-preview.png" alt="PCB 3D" className="max-w-full max-h-full object-contain" />
                         <div className="absolute bottom-4 right-4 bg-black/80 text-white text-xs px-2 py-1 rounded font-mono border border-white/20">
                          Rendering: High Quality
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground flex-col gap-2">
                        <Box className="w-12 h-12 opacity-20" />
                        <p>Waiting for layout...</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="bom" className="h-full m-0 p-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Bill of Materials</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
                            <tr>
                              <th className="px-4 py-2">Ref</th>
                              <th className="px-4 py-2">Value</th>
                              <th className="px-4 py-2">Part Number</th>
                              <th className="px-4 py-2">Qty</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {['U1', 'C1', 'C2', 'R1', 'J1'].map((ref, i) => (
                              <tr key={ref}>
                                <td className="px-4 py-2 font-mono">{ref}</td>
                                <td className="px-4 py-2 text-muted-foreground">10k</td>
                                <td className="px-4 py-2 font-mono">RC0603FR-0710KL</td>
                                <td className="px-4 py-2">1</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </div>
              </Tabs>
            </ResizablePanel>

            <ResizableHandle />

            {/* Right: Interaction & Logs */}
            <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
              <div className="h-full flex flex-col bg-sidebar/30">
                <div className="p-3 border-b border-border">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" /> AI Assistant
                  </h3>
                </div>
                
                {/* Chat Input */}
                <div className="p-4 space-y-3 border-b border-border">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Design Prompt</label>
                    <textarea 
                      className="w-full bg-background border border-input rounded-md p-2 text-sm min-h-[80px] focus:ring-1 focus:ring-primary focus:outline-none resize-none font-sans"
                      placeholder="Describe your board requirements..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      disabled={state !== 'idle' && state !== 'done'}
                    />
                  </div>
                  {state === 'feedback' && (
                     <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded text-amber-200 text-xs">
                       <p className="font-bold flex items-center gap-2"><MessageSquare className="w-3 h-3" /> User Feedback Required</p>
                       <p className="mt-1">The AI suggests adding a heatsink. Approve?</p>
                       <div className="flex gap-2 mt-2">
                         <Button size="sm" variant="outline" className="h-6 text-xs bg-amber-500/20 border-amber-500/50 hover:bg-amber-500/30">Approve</Button>
                         <Button size="sm" variant="outline" className="h-6 text-xs">Reject</Button>
                       </div>
                     </div>
                  )}
                </div>

                {/* Logs */}
                <div className="flex-1 overflow-hidden flex flex-col">
                   <Terminal logs={logs} className="flex-1 rounded-none border-x-0 border-b-0" />
                </div>
              </div>
            </ResizablePanel>

          </ResizablePanelGroup>
        </div>
        
        {/* Footer */}
        <div className="h-6 bg-sidebar border-t border-border flex items-center px-4 text-[10px] text-muted-foreground justify-between font-mono">
          <div className="flex items-center gap-4">
            <span>READY</span>
            <span>WS: CONNECTED</span>
            <span>LATENCY: 12ms</span>
          </div>
          <div>
            AEDA ENGINE v2.4.0-beta
          </div>
        </div>
      </div>
    </Layout>
  );
}
