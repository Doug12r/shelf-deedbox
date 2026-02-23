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
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Maintenance Tasks</h2>
        <button
          onClick={() => setEditor({ show: true, task: null })}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">🔧</p>
          <p className="text-slate-500 dark:text-slate-400">No maintenance tasks yet.</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track recurring home maintenance and never miss a task.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {overdue.length > 0 && (
            <div className="animate-fadeIn">
              <h3 className="text-sm font-semibold text-red-500 dark:text-red-400 mb-3">Overdue ({overdue.length})</h3>
              <div className="space-y-2">
                {overdue.map((t) => (
                  <TaskRow key={t.id} task={t} onComplete={handleComplete} onEdit={(task) => setEditor({ show: true, task })} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}

          {upcoming.length > 0 && (
            <div className="animate-fadeIn">
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Upcoming</h3>
              <div className="space-y-2">
                {upcoming.map((t) => (
                  <TaskRow key={t.id} task={t} onComplete={handleComplete} onEdit={(task) => setEditor({ show: true, task })} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}

          {noDate.length > 0 && (
            <div className="animate-fadeIn">
              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">No Due Date</h3>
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
    <div className={`rounded-2xl shadow-md p-4 card-enter ${
      task.is_overdue
        ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30"
        : "apple-card"
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            onClick={() => onComplete(task.id)}
            className="mt-0.5 w-6 h-6 rounded-lg border-2 border-slate-300 dark:border-slate-600 hover:border-teal-500 flex items-center justify-center apple-button shrink-0 group"
            title="Mark complete"
          >
            <span className="text-xs text-transparent group-hover:text-teal-500">✓</span>
          </button>
          <div>
            <p className={`font-medium ${task.is_overdue ? "text-red-600 dark:text-red-300" : "text-gray-800 dark:text-gray-100"}`}>{task.title}</p>
            <div className="flex gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
              {task.next_due && <span className={task.is_overdue ? "text-red-500 dark:text-red-400 font-medium" : ""}>Due: {task.next_due}</span>}
              {task.frequency_days && <span>· Every {task.frequency_days}d</span>}
              {task.last_completed && <span>· Last: {task.last_completed}</span>}
            </div>
          </div>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl px-3 py-1.5 text-xs font-medium apple-button"
          >
            Del
          </button>
        </div>
      </div>
    </div>
  );
}
