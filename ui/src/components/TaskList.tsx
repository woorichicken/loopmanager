import { List, Circle, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';

// Type definition based on Linear Issue (simplified)
interface Task {
  id: string;
  identifier: string; // e.g., LIN-123
  title: string;
  state?: {
    name: string;
    type?: string;
  };
  priority?: number;
}

const API_URL = import.meta.env.DEV ? 'http://localhost:3000/api' : '/api';

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Task[]>(`${API_URL}/tasks`);
      setTasks(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // Refresh every 10 seconds or when the agent loop might change things?
    // For now, simple polling is safe.
    const interval = setInterval(fetchTasks, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-zinc-300">
          <List className="w-5 h-5" />
          <h3 className="font-semibold">Assigned Issues</h3>
        </div>
        <button 
          onClick={fetchTasks}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Refresh
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
        {loading && tasks.length === 0 && (
          <div className="text-center text-zinc-600 py-8 animate-pulse">Loading tasks...</div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-red-400 text-sm py-4 justify-center">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {!loading && tasks.length === 0 && !error && (
          <div className="text-sm text-zinc-500 text-center py-8 border border-dashed border-zinc-800 rounded-lg">
            No issues assigned to you.
          </div>
        )}

        {tasks.map(task => (
           <div key={task.id} className="group p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 hover:border-indigo-500/30 hover:bg-zinc-900 transition-all cursor-default">
             <div className="flex items-start justify-between gap-3">
               <div className="flex-1 min-w-0">
                 <div className="flex items-center gap-2 mb-1">
                   <span className="text-xs font-mono text-zinc-500 group-hover:text-indigo-400 transition-colors">
                     {task.identifier}
                   </span>
                   {/* We might not get state directly without complex query, but we try */}
                   {/* If backend returns it (it awaits the promise?), we can show it */}
                 </div>
                 <p className="text-zinc-200 text-sm font-medium truncate leading-tight">
                   {task.title}
                 </p>
               </div>
               
               {/* Status Icon Placeholder */}
               <div className="mt-1">
                 <Circle className="w-4 h-4 text-zinc-600" />
               </div>
             </div>
           </div>
        ))}
      </div>
    </div>
  );
}
