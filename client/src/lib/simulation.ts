import { useState, useEffect, useCallback, useRef } from 'react';

export type SystemState = 'idle' | 'planning' | 'executing' | 'feedback' | 'done';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success' | 'debug';
  source: 'Orchestrator' | 'LLM-Engine' | 'Toolchain' | 'Feedback-Loop' | 'System';
  message: string;
}

export interface Artifact {
  id: string;
  name: string;
  type: 'schematic' | 'pcb' | 'bom' | 'spec' | 'gerber';
  status: 'pending' | 'generated' | 'validated';
  url?: string;
}

export interface ProjectStats {
  iterations: number;
  drcErrors: number;
  ercErrors: number;
  componentCount: number;
  estimatedCost: number;
}

const MOCK_LOGS = [
  { source: 'Orchestrator', message: 'Initializing AEDA session...' },
  { source: 'LLM-Engine', message: 'Analyzing requirements prompt...' },
  { source: 'LLM-Engine', message: 'Identified key constraints: MCU=ESP32, Power=USB-C, Sensors=[BME280, MPU6050]' },
  { source: 'Orchestrator', message: 'Transitioning to Planning Phase' },
  { source: 'LLM-Engine', message: 'Generating Action Plan v1.0' },
  { source: 'Toolchain', message: 'Validating component availability in library...' },
  { source: 'Toolchain', message: 'Fetching footprint for ESP32-WROOM-32E' },
  { source: 'Orchestrator', message: 'Plan approved. Executing...' },
  { source: 'Toolchain', message: 'Generating Netlist...' },
  { source: 'Toolchain', message: 'Running Electrical Rules Check (ERC)...' },
  { source: 'Feedback-Loop', message: 'Detected missing decoupling capacitor on VCC pin 3' },
  { source: 'LLM-Engine', message: 'Correcting design: Adding 100nF capacitor (C14)' },
  { source: 'Toolchain', message: 'Re-running ERC...' },
  { source: 'Toolchain', message: 'ERC Passed. Starting PCB Layout routing...' },
  { source: 'Toolchain', message: 'Autorouting 45/48 nets...' },
  { source: 'Toolchain', message: 'Autorouting 48/48 nets. 100% complete.' },
  { source: 'Toolchain', message: 'Running Design Rules Check (DRC)...' },
  { source: 'Orchestrator', message: 'Design synthesized successfully.' },
  { source: 'System', message: 'Artifacts ready for download.' },
] as const;

export function useSimulation() {
  const [state, setState] = useState<SystemState>('idle');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<ProjectStats>({
    iterations: 0,
    drcErrors: 0,
    ercErrors: 0,
    componentCount: 0,
    estimatedCost: 0,
  });

  const [artifacts, setArtifacts] = useState<Artifact[]>([
    { id: '1', name: 'design_spec.md', type: 'spec', status: 'pending' },
    { id: '2', name: 'schematic.pdf', type: 'schematic', status: 'pending' },
    { id: '3', name: 'board_render.png', type: 'pcb', status: 'pending' },
    { id: '4', name: 'bom.csv', type: 'bom', status: 'pending' },
  ]);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const addLog = useCallback((source: LogEntry['source'], message: string, level: LogEntry['level'] = 'info') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString(),
      source,
      message,
      level
    }]);
  }, []);

  const startSimulation = useCallback((prompt: string) => {
    if (state !== 'idle' && state !== 'done') return;
    
    setLogs([]);
    setProgress(0);
    setState('planning');
    setStats({ iterations: 1, drcErrors: 0, ercErrors: 0, componentCount: 0, estimatedCost: 0 });
    setArtifacts(prev => prev.map(a => ({ ...a, status: 'pending' })));

    addLog('System', `New session started: "${prompt.substring(0, 30)}..."`, 'info');

    let step = 0;
    
    intervalRef.current = setInterval(() => {
      step++;
      
      // Simulation Logic
      if (step === 2) {
        addLog('Orchestrator', 'Analyzing user intent and constraints...', 'info');
      } 
      else if (step === 5) {
        addLog('LLM-Engine', 'Identified core components: MCU, Power Management, Sensors', 'success');
        setStats(s => ({ ...s, componentCount: 12, estimatedCost: 15.40 }));
      }
      else if (step === 8) {
        setState('executing');
        addLog('Orchestrator', 'Transitioning to Execution Phase', 'info');
        setArtifacts(prev => prev.map(a => a.type === 'spec' ? { ...a, status: 'generated' } : a));
      }
      else if (step === 12) {
        addLog('Toolchain', 'Generating schematic symbols...', 'debug');
        setProgress(20);
      }
      else if (step === 15) {
        addLog('Toolchain', 'Wiring netlist connections...', 'debug');
        setProgress(40);
        setArtifacts(prev => prev.map(a => a.type === 'schematic' ? { ...a, status: 'generated' } : a));
      }
      else if (step === 18) {
        setState('feedback');
        addLog('Feedback-Loop', 'Running ERC/DRC validation...', 'warn');
        setStats(s => ({ ...s, ercErrors: 3 }));
      }
      else if (step === 22) {
        addLog('Feedback-Loop', 'Found 3 floating pins. Requesting fix from LLM...', 'error');
        setProgress(50);
      }
      else if (step === 26) {
        addLog('LLM-Engine', 'Applying fix: Added pull-up resistors on I2C lines', 'success');
        setStats(s => ({ ...s, ercErrors: 0, iterations: 2, componentCount: 14, estimatedCost: 15.45 }));
        setState('executing');
      }
      else if (step === 30) {
        addLog('Toolchain', 'Routing PCB traces...', 'info');
        setProgress(70);
      }
      else if (step === 35) {
        addLog('Toolchain', 'Optimization pass complete. Ground planes poured.', 'success');
        setProgress(90);
        setArtifacts(prev => prev.map(a => a.type === 'pcb' || a.type === 'bom' ? { ...a, status: 'generated' } : a));
      }
      else if (step === 40) {
        setState('done');
        addLog('Orchestrator', 'Project completed successfully.', 'success');
        setProgress(100);
        if (intervalRef.current) clearInterval(intervalRef.current);
      }

    }, 800);

  }, [state, addLog]);

  const stopSimulation = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setState('idle');
  }, []);

  return {
    state,
    logs,
    progress,
    stats,
    artifacts,
    startSimulation,
    stopSimulation
  };
}
