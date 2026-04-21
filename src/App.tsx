import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Calendar, Tag, Filter, CheckCircle2, Circle, Trash2, LayoutGrid, List, AlertCircle } from 'lucide-react';
import { Task, Category, Priority } from './types';
import { cn } from './lib/utils';
import { format } from 'date-fns';

const CATEGORIES: Category[] = ['Work', 'Personal', 'Health', 'Finance', 'Learning', 'Other'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

function getPriorityColor(p: Priority) {
  switch (p) {
    case 'High': return 'text-rose-400 bg-rose-500/10 border-rose-500/20 text-[10px] uppercase font-bold tracking-widest';
    case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20 text-[10px] uppercase font-bold tracking-widest';
    case 'Low': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 text-[10px] uppercase font-bold tracking-widest';
    default: return 'text-slate-400 bg-slate-500/10 border-slate-700/50 text-[10px] uppercase font-bold tracking-widest';
  }
}

function getCategoryColor(c: Category) {
  switch (c) {
    case 'Work': return 'text-violet-400';
    case 'Personal': return 'text-emerald-400';
    case 'Health': return 'text-rose-400';
    case 'Finance': return 'text-blue-400';
    case 'Learning': return 'text-amber-400';
    default: return 'text-slate-400';
  }
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('modern_todos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Completed'>('All');
  
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: '',
    description: '',
    category: 'Personal',
    priority: 'Medium',
  });

  useEffect(() => {
    localStorage.setItem('modern_todos', JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                          t.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'All' || t.category === categoryFilter;
      const matchStatus = statusFilter === 'All' 
        ? true 
        : statusFilter === 'Active' ? !t.isCompleted : t.isCompleted;
      
      return matchSearch && matchCategory && matchStatus;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [tasks, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    return { total, completed, active: total - completed };
  }, [tasks]);

  const toggleComplete = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title?.trim()) return;
    
    const task: Task = {
      id: crypto.randomUUID(),
      title: newTask.title.trim(),
      description: newTask.description?.trim() || '',
      isCompleted: false,
      category: newTask.category as Category || 'Personal',
      priority: newTask.priority as Priority || 'Medium',
      createdAt: Date.now(),
    };

    setTasks([task, ...tasks]);
    setNewTask({ title: '', description: '', category: 'Personal', priority: 'Medium' });
    setIsAdding(false);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f1f5f9] font-sans flex flex-col md:flex-row p-4 md:p-8 gap-6 overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col bento-card z-10">
        <div className="flex items-center gap-2 mb-10">
          <div className="h-8 w-8 rounded-xl accent-gradient flex items-center justify-center text-white font-bold tracking-tight shadow-lg shadow-violet-500/20">
            ✓
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Nexus Tasks</span>
        </div>

        <div className="space-y-8 flex-1">
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Status</h3>
            <div className="space-y-1">
              {['All', 'Active', 'Completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status as any)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    statusFilter === status 
                      ? "bg-violet-500/10 text-violet-400" 
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {status === 'All' && <LayoutGrid className="w-4 h-4" />}
                    {status === 'Active' && <Circle className="w-4 h-4" />}
                    {status === 'Completed' && <CheckCircle2 className="w-4 h-4" />}
                    {status}
                  </div>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-semibold border",
                    statusFilter === status ? "bg-violet-500/20 text-violet-400 border-violet-500/30" : "bg-slate-800 text-slate-500 border-slate-700/50"
                  )}>
                    {status === 'All' ? stats.total : status === 'Active' ? stats.active : stats.completed}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Categories</h3>
            <div className="space-y-1">
              <button
                onClick={() => setCategoryFilter('All')}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  categoryFilter === 'All' ? "bg-slate-800 text-slate-200" : "text-slate-400 hover:bg-slate-800"
                )}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    categoryFilter === cat ? "bg-slate-800 text-slate-200" : "text-slate-400 hover:bg-slate-800"
                  )}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 gap-6">
        {/* Header */}
        <header className="bento-card !py-4 flex flex-wrap gap-4 items-center justify-between z-10 relative">
          <div className="flex-1 min-w-[200px] max-w-xl">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/40 border border-slate-700/50 rounded-xl text-sm focus:bg-slate-800 focus:border-violet-500 outline-none transition-all text-slate-200 placeholder:text-slate-500"
              />
            </div>
          </div>
          
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 accent-gradient text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-500/20 active:scale-95 transition-transform whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </header>

        {/* Scrollable Content Container */}
        <div className="bento-card flex-1 flex flex-col min-h-0 overflow-hidden relative !p-0">
          <div className="flex-1 overflow-y-auto w-full h-full p-6 custom-scrollbar flex flex-col">
          
          {/* Create Task Form slide down */}
          <AnimatePresence>
            {isAdding && (
              <motion.div
                initial={{ opacity: 0, y: -20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -20, height: 0 }}
                className="mb-6 flex-shrink-0"
              >
                <div className="bg-slate-900/40 rounded-2xl border border-slate-700/50 p-6 shadow-sm">
                  <h2 className="text-lg font-bold mb-4 text-slate-200">Create New Task</h2>
                  <form onSubmit={handleAddTask}>
                    <div className="space-y-4">
                      <div>
                        <input
                          type="text"
                          placeholder="What needs to be done?"
                          className="w-full text-lg px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl focus:bg-slate-800 focus:border-violet-500 outline-none transition-all placeholder:text-slate-500 text-slate-100 font-medium"
                          value={newTask.title}
                          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                          autoFocus
                        />
                      </div>
                      
                      <div>
                        <textarea
                          placeholder="Add a description (optional)..."
                          className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl focus:bg-slate-800 focus:border-violet-500 outline-none transition-all text-sm min-h-[80px] resize-none text-slate-300 placeholder:text-slate-500"
                          value={newTask.description}
                          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                        />
                      </div>

                      <div className="flex flex-wrap gap-4 items-center">
                        <select
                          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm font-medium outline-none text-slate-300 hover:bg-slate-700 cursor-pointer"
                          value={newTask.category}
                          onChange={(e) => setNewTask({ ...newTask, category: e.target.value as Category })}
                        >
                          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        
                        <select
                          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm font-medium outline-none text-slate-300 hover:bg-slate-700 cursor-pointer"
                          value={newTask.priority}
                          onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Priority })}
                        >
                          {PRIORITIES.map(p => <option key={p} value={p}>{p} Priority</option>)}
                        </select>

                        <div className="flex-1"></div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="px-5 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!newTask.title?.trim()}
                            className="px-5 py-2.5 accent-gradient text-white rounded-xl text-sm font-bold shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                          >
                            Save Task
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* List Header */}
          <div className="flex items-end justify-between mb-6 flex-shrink-0">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100">
                {statusFilter === 'All' ? 'All Tasks' : `${statusFilter} Tasks`}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'} found
              </p>
            </div>
            
            {/* Mobile Category Dropdown */}
            <div className="md:hidden">
              <select
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm font-medium outline-none text-slate-200"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as any)}
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Tasks List */}
          <div className="flex flex-col gap-3 flex-1">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-700/50 group transition-all",
                    task.isCompleted && "opacity-60 bg-slate-900/20"
                  )}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <button 
                      onClick={() => toggleComplete(task.id)}
                      className="flex-shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
                    >
                      {task.isCompleted 
                        ? <div className="w-6 h-6 rounded-md border-2 border-emerald-500 bg-emerald-500 flex items-center justify-center">
                            <svg className="w-4 h-4 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                          </div>
                        : <div className="w-6 h-6 rounded-md border-2 border-slate-600 flex items-center justify-center transition-colors group-hover:border-violet-500"></div>
                      }
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className={cn(
                        "font-semibold text-slate-200 truncate",
                        task.isCompleted && "line-through text-slate-500"
                      )}>
                        {task.title}
                      </h4>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={cn(
                          "text-xs font-semibold",
                          getCategoryColor(task.category)
                        )}>
                          {task.category}
                        </span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(task.createdAt, 'MMM d, yyyy')}
                        </span>
                        {task.description && (
                          <>
                            <span className="text-xs text-slate-600 hidden sm:inline">•</span>
                            <span className="text-xs text-slate-500 truncate max-w-[150px] hidden sm:inline">
                              {task.description}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto mt-2 sm:mt-0 pl-10 sm:pl-0">
                    <span className={cn(
                      "px-3 py-1 rounded-full border",
                      getPriorityColor(task.priority)
                    )}>
                      {task.priority}
                    </span>
                    
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all focus:opacity-100 p-1.5 hover:bg-slate-800 rounded-lg outline-none flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              
              {filteredTasks.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="text-center py-20 flex flex-col items-center flex-1 justify-center min-h-[300px]"
                >
                  <div className="w-16 h-16 bg-slate-800/50 border border-slate-700/50 rounded-2xl flex items-center justify-center mb-4 text-violet-400">
                    <List className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-200 mb-1">No tasks found</h3>
                  <p className="text-slate-500 max-w-sm text-sm">
                    {search || categoryFilter !== 'All' 
                      ? "Try adjusting your search or filters to find what you're looking for."
                      : "You're all caught up! Take a break or add a new task to get started."}
                  </p>
                  {!(search || categoryFilter !== 'All') && (
                    <button
                      onClick={() => setIsAdding(true)}
                      className="mt-6 font-bold text-violet-400 hover:text-violet-300 focus:outline-none transition-colors"
                    >
                      + Create a task
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}
