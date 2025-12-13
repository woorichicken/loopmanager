import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Power, RotateCw } from 'lucide-react';
import { LogConsole } from './components/LogConsole';
import { TaskList } from './components/TaskList';
import clsx from 'clsx';

// Constants
const API_URL = import.meta.env.DEV ? 'http://localhost:3000/api' : '/api';

interface StatusResponse {
  status: 'IDLE' | 'WORKING' | 'PAUSED' | 'ERROR';
  currentTask: string | null;
  logs: LogEntry[];
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
}

function App() {
  const [status, setStatus] = useState<StatusResponse['status']>('IDLE');
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Poll status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get<StatusResponse>(`${API_URL}/status`);
        setStatus(res.data.status);
        setCurrentTask(res.data.currentTask);
        setLogs(res.data.logs);
        setIsConnected(true);
      } catch (err) {
        setIsConnected(false);
      }
    };

    const interval = setInterval(fetchStatus, 1000);
    fetchStatus();
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    try {
      await axios.post(`${API_URL}/start`);
    } catch (err) {
      console.error('Failed to start agent');
    }
  };

  const handleStop = async () => {
    try {
      await axios.post(`${API_URL}/stop`);
    } catch (err) {
      console.error('Failed to stop agent');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 p-8 flex flex-col gap-8">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <RotateCw className={clsx("w-6 h-6 text-indigo-500", status === 'WORKING' && "animate-spin")} />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Loop Manager
            </h1>
            <p className="text-zinc-500 text-sm">Autonomous Linear Agent</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={clsx("flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border",
            isConnected ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border-red-500/20 text-red-500"
          )}>
            <div className={clsx("w-2 h-2 rounded-full", isConnected ? "bg-emerald-500" : "bg-red-500")} />
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          
          <div className="h-8 w-[1px] bg-zinc-800 mx-2" />

          {status === 'WORKING' ? (
            <button 
              onClick={handleStop}
              className="group flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded-lg transition-all"
            >
              <Power className="w-4 h-4" />
              Stop Agent
            </button>
          ) : (
            <button 
              onClick={handleStart}
              className="group flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-500 rounded-lg transition-all"
            >
              <Activity className="w-4 h-4 group-hover:animate-pulse" />
              Start Loop
            </button>
          )}
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        
        {/* Status Panel (Left) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card-gradient p-6 rounded-xl border border-zinc-800/50 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-50" />
            
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Current Activity
            </h2>

            <div className="relative z-10">
              {currentTask ? (
                <div className="flex items-center gap-4 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                  <span className="text-lg font-medium text-zinc-100">{currentTask}</span>
                </div>
              ) : (
                 <div className="flex items-center gap-4 p-4 bg-zinc-900/30 rounded-lg border border-zinc-800/50 text-zinc-500">
                  <div className="w-2 h-2 rounded-full bg-zinc-700" />
                  <span>Waiting for tasks...</span>
                </div>
              )}
            </div>

            {/* Status Indicator Big */}
            <div className="absolute top-6 right-6">
              <div className={clsx("text-xs font-bold px-2 py-1 rounded border",
                status === 'WORKING' ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-400" :
                status === 'IDLE' ? "bg-zinc-500/20 border-zinc-500/30 text-zinc-400" :
                status === 'ERROR' ? "bg-red-500/20 border-red-500/30 text-red-400" : ""
              )}>
                {status}
              </div>
            </div>
          </div>

          <LogConsole logs={logs} />
        </div>

        {/* Sidebar (Right) */}
        <div className="flex flex-col gap-6">
           <TaskList />
        </div>

      </main>
    </div>
  )
}

export default App
