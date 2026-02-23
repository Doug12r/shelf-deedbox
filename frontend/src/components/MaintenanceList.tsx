import { useState, useEffect } from "react";
import type { MaintenanceTask } from "../types";
import * as api from "../api";
import MaintenanceEditor from "./MaintenanceEditor";

export default function MaintenanceList() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [editor, setEditor] = useState<{ show: boolean; task: MaintenanceTask | null }>({ show: false, task: null });

  const load = () => {
    api.getMaintenance().then(setTasks).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleComplete = async (id: string) => {
    await api.completeMaintenance(id);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this task?")) return;
    await api.deleteMaintenance(id);
    load();
  };

  if (editor.show) {
    return (
      <MaintenanceEditor
        task={editor.task}
        onSaved={() => { setEditor({ show: false, task: null }); load(); }}
        onCancel={() => setEditor({ show: false, task: null })}
      />
    );
  }

  const overdue = tasks.filter((t) => t.is_overdue);
  const upcoming = tasks.filter((t) => !t.is_overdue && t.next_due);
  const noDate = tasks.filter((t) => !t.next_due);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Maintenance Tasks</h2>
        <button
          onClick={() => setEditor({ show: true, task: null })}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔧</p>
          <p className="text-slate-400">No maintenance tasks yet.</p>
          <p className="text-slate-500 text-sm mt-1">Track recurring home maintenance and never miss a task.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {overdue.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-red-400 mb-3">Overdue ({overdue.length})</h3>
              <div className="space-y-2">
                {overdue.map((t) => (
                  <TaskRow key={t.id} task={t} onComplete={handleComplete} onEdit={(task) => setEditor({ show: true, task })} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}

          {upcoming.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-3">Upcoming</h3>
              <div className="space-y-2">
                {upcoming.map((t) => (
                  <TaskRow key={t.id} task={t} onComplete={handleComplete} onEdit={(task) => setEditor({ show: true, task })} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}

          {noDate.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-3">No Due Date</h3>
              <div className="space-y-2">
                {noDate.map((t) => (
                  <TaskRow key={t.id} task={t} onComplete={handleComplete} onEdit={(task) => setEditor({ show: true, task })} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TaskRow({ task, onComplete, onEdit, onDelete }: {
  task: MaintenanceTask;
  onComplete: (id: string) => void;
  onEdit: (t: MaintenanceTask) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className={`p-4 rounded-xl border ${task.is_overdue ? "bg-red-950/20 border-red-800/30" : "bg-slate-900/80 border-slate-800/60"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            onClick={() => onComplete(task.id)}
            className="mt-0.5 w-5 h-5 rounded-md border-2 border-slate-600 hover:border-teal-500 flex items-center justify-center transition-colors shrink-0"
            title="Mark complete"
          >
            <span className="text-xs text-transparent hover:text-teal-400">✓</span>
          </button>
          <div>
            <p className={`font-medium ${task.is_overdue ? "text-red-300" : "text-slate-200"}`}>{task.title}</p>
            <div className="flex gap-2 mt-1 text-xs text-slate-500">
              {task.next_due && <span className={task.is_overdue ? "text-red-400" : ""}>Due: {task.next_due}</span>}
              {task.frequency_days && <span>· Every {task.frequency_days}d</span>}
              {task.last_completed && <span>· Last: {task.last_completed}</span>}
            </div>
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button onClick={() => onEdit(task)} className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors">
            Edit
          </button>
          <button onClick={() => onDelete(task.id)} className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors">
            Del
          </button>
        </div>
      </div>
    </div>
  );
}
