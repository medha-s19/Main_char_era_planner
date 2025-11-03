import React, { useEffect, useState } from "react";

// MainCharacterApp.jsx
// A single-file React (TailwindCSS) UI-only prototype that combines:
// - Vision Board (simple grid)
// - Customizable To-Do List (colors, reminders (UI), priority, link to vision items)
// - Simple Calendar view showing task dots on dates
// - Daily Quote box (placeholder for AI integration)
// - LocalStorage persistence
// NOTE: This is UI-first: reminder notifications are simulated by the UI (no background scheduler).

function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {}
  }, [key, state]);
  return [state, setState];
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function sampleCards() {
  return [
    { id: "v1", title: "Dream Apartment", color: "#FFD5EC" },
    { id: "v2", title: "Study Routine", color: "#FFF6E5" },
    { id: "v3", title: "Travel: Kyoto", color: "#E7E2FF" },
  ];
}

export default function MainCharacterApp() {
  const [visions, setVisions] = useLocalStorage("mc_visions", sampleCards());
  const [tasks, setTasks] = useLocalStorage("mc_tasks", []);
  const [quote, setQuote] = useLocalStorage("mc_quote", "\u201CYou are the main character of your story. Make today a scene worth watching.\u201D");

  // UI state
  const [showAddTask, setShowAddTask] = useState(false);
  const [filterDate, setFilterDate] = useState(null);
  const [month, setMonth] = useState(() => new Date());

  // temporary form state for adding tasks
  const [form, setForm] = useState({
    title: "",
    dueDate: "",
    color: "#C38181",
    priority: "Medium",
    reminder: false,
    reminderTime: "",
    visionId: "",
  });

  useEffect(() => {
    // simple demo: rotate quote every day (placeholder for AI)
    const idx = new Date().getDate() % 5;
    const q = [
      "\u201CThis is your scene. Show up.\u201D",
      "\u201CSmall choices write big arcs.\u201D",
      "\u201CYou are here to be the lead. Own it.\u201D",
      "\u201CToday: one brave tiny action.\u201D",
      "\u201CYour story matters. Start the scene.\u201D",
    ][idx];
    setQuote(q);
  }, []);

  function addTask(e) {
    e && e.preventDefault();
    const t = { id: uid(), ...form, completed: false, createdAt: new Date().toISOString() };
    setTasks([t, ...tasks]);
    setForm({ title: "", dueDate: "", color: "#C38181", priority: "Medium", reminder: false, reminderTime: "", visionId: "" });
    setShowAddTask(false);
  }

  function toggleComplete(id) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function removeTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  function editTask(id, patch) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  // Calendar helpers
  function startOfMonth(d) {
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }
  function getDaysMatrix(d) {
    const start = startOfMonth(d);
    const firstDay = start.getDay();
    const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const matrix = [];
    let week = new Array(7).fill(null);
    let dayIdx = 1;
    for (let i = 0; i < firstDay; i++) week[i] = null;
    for (let i = firstDay; i < 7; i++) {
      week[i] = new Date(d.getFullYear(), d.getMonth(), dayIdx++);
    }
    matrix.push(week);
    while (dayIdx <= daysInMonth) {
      const w = new Array(7).fill(null);
      for (let i = 0; i < 7 && dayIdx <= daysInMonth; i++) {
        w[i] = new Date(d.getFullYear(), d.getMonth(), dayIdx++);
      }
      matrix.push(w);
    }
    return matrix;
  }

  function tasksForDate(date) {
    if (!date) return [];
    const dstr = date.toISOString().slice(0, 10);
    return tasks.filter((t) => t.dueDate === dstr);
  }

  // UI render
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFDF8] to-[#F9E9EC] text-[#2D2A32] pb-16">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">Main Character Era</h1>
            <p className="text-sm text-[#6B6570] mt-1">Scene by scene — manage your dreams & to-dos</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm">Today</div>
              <div className="font-medium">{new Date().toLocaleDateString()}</div>
            </div>
            <button className="px-4 py-2 rounded-lg bg-gradient-to-br from-[#FFD5EC] to-[#E2E4FF] shadow" onClick={() => setShowAddTask(true)}>
              + Add Task
            </button>
          </div>
        </header>

        <main className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Vision Board preview & Quote */}
          <section className="col-span-1">
            <div className="rounded-2xl p-4 bg-white/60 backdrop-blur-sm shadow">
              <h3 className="font-semibold">Daily Inspiration</h3>
              <p className="mt-3 text-lg italic text-[#453F45]">{quote}</p>
              <div className="mt-4">
                <button className="text-sm underline" onClick={() => alert('AI integration placeholder: fetch fresh motivational quote')}>Refresh quote</button>
              </div>
            </div>

            <div className="mt-6 rounded-2xl p-4 bg-white/60 backdrop-blur-sm shadow">
              <h3 className="font-semibold mb-3">Vision Board</h3>
              <div className="grid grid-cols-1 gap-3">
                {visions.map((v) => (
                  <div key={v.id} className="rounded-xl p-3 flex items-center justify-between" style={{ background: v.color }}>
                    <div>
                      <div className="text-sm font-semibold">{v.title}</div>
                    </div>
                    <div className="text-xs text-[#453F45]">Link</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Middle column: Task list */}
          <section className="col-span-1 lg:col-span-1">
            <div className="rounded-2xl p-4 bg-white/60 backdrop-blur-sm shadow">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Today's Script</h3>
                <div className="text-sm text-[#6B6570]">{tasks.filter((t) => t.dueDate === new Date().toISOString().slice(0, 10)).length} due today</div>
              </div>

              <div className="mt-4 space-y-3">
                {tasks.length === 0 && <div className="text-sm text-[#6B6570]">No tasks yet — add your first scene.</div>}
                {tasks.map((t) => (
                  <div key={t.id} className={`p-3 rounded-lg flex items-start gap-3 shadow-sm ${t.completed ? 'opacity-70' : ''}`}>
                    <div className="flex-shrink-0">
                      <input type="checkbox" checked={t.completed} onChange={() => toggleComplete(t.id)} className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold">{t.title}</div>
                        <div className="text-xs text-[#6B6570]">{t.priority}</div>
                      </div>
                      <div className="text-sm text-[#6B6570] mt-1">Due: {t.dueDate || '—'}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ background: t.color }} />
                        {t.visionId && <div className="text-xs text-[#453F45]">Linked to vision</div>}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-3">
                      <button className="text-sm" onClick={() => editTask(t.id, { completed: !t.completed })}>{t.completed ? 'Undo' : 'Done'}</button>
                      <button className="text-sm text-red-500" onClick={() => removeTask(t.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Right column: Calendar */}
          <section className="col-span-1 lg:col-span-1">
            <div className="rounded-2xl p-4 bg-white/60 backdrop-blur-sm shadow">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Calendar</div>
                  <div className="text-sm text-[#6B6570]">{month.toLocaleString('default', { month: 'long', year: 'numeric' })}</div>
                </div>
                <div className="flex gap-2">
                  <button className="px-2 py-1 rounded bg-white/80" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>{'<'}</button>
                  <button className="px-2 py-1 rounded bg-white/80" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>{'>'}</button>
                </div>
              </div>

              <div className="mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-[#6B6570]">
                      <th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getDaysMatrix(month).map((week, widx) => (
                      <tr key={widx} className="h-20 align-top">
                        {week.map((d, idx) => (
                          <td key={idx} className="border p-1 align-top">
                            {d ? (
                              <div>
                                <div className="text-xs font-semibold">{d.getDate()}</div>
                                <div className="mt-1 space-y-1">
                                  {tasksForDate(d).slice(0, 3).map((t) => (
                                    <div key={t.id} className="text-[11px] rounded px-2 py-1" style={{ background: t.color }}>{t.title}</div>
                                  ))}
                                  {tasksForDate(d).length > 3 && <div className="text-[11px] text-[#6B6570]">+{tasksForDate(d).length - 3} more</div>}
                                </div>
                              </div>
                            ) : null}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-3 text-sm text-[#6B6570]">Click a date to filter tasks or add a new task due that day.</div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowAddTask(false)} />
          <form onSubmit={addTask} className="relative z-50 w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-semibold mb-2">Add Task / Scene</h3>
            <div className="grid grid-cols-1 gap-3">
              <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="p-3 rounded border" />
              <div className="flex gap-2">
                <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="p-3 rounded border" />
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="p-3 rounded border">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
              <div className="flex gap-2 items-center">
                <label className="text-sm">Color</label>
                <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                <label className="ml-4 text-sm">Link to Vision</label>
                <select value={form.visionId} onChange={(e) => setForm({ ...form, visionId: e.target.value })} className="p-2 rounded border ml-2">
                  <option value="">None</option>
                  {visions.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
                </select>
              </div>

              <div className="flex gap-2 items-center">
                <label className="text-sm">Reminder</label>
                <input type="checkbox" checked={form.reminder} onChange={(e) => setForm({ ...form, reminder: e.target.checked })} />
                {form.reminder && <input type="time" value={form.reminderTime} onChange={(e) => setForm({ ...form, reminderTime: e.target.value })} className="p-2 rounded border ml-2" />}
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={() => setShowAddTask(false)} className="px-4 py-2 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-gradient-to-br from-[#FFD5EC] to-[#E2E4FF]">Add Task</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
