import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { TaskCard, Task, TaskType, TaskPriority } from '@/components/TaskCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Filter, SortAsc } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Review Q1 marketing strategy', type: 'deep-work', estimateMinutes: 90, priority: 'high', status: 'todo' },
  { id: '2', title: 'Team standup meeting', type: 'meeting', estimateMinutes: 30, priority: 'medium', status: 'doing' },
  { id: '3', title: 'Reply to client emails', type: 'admin', estimateMinutes: 45, priority: 'medium', status: 'todo' },
  { id: '4', title: '10-min walk break', type: 'health', estimateMinutes: 10, priority: 'low', status: 'done' },
  { id: '5', title: 'Prepare presentation slides', type: 'deep-work', estimateMinutes: 120, priority: 'high', status: 'todo' },
  { id: '6', title: 'Weekly yoga session', type: 'health', estimateMinutes: 60, priority: 'medium', status: 'todo' },
  { id: '7', title: 'Client call follow-up', type: 'meeting', estimateMinutes: 45, priority: 'high', status: 'todo' },
  { id: '8', title: 'Expense report', type: 'admin', estimateMinutes: 30, priority: 'low', status: 'todo' },
];

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<'all' | TaskType>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    type: 'deep-work' as TaskType,
    estimateMinutes: 30,
    priority: 'medium' as TaskPriority,
  });
  
  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.type === filter);
  
  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const doingTasks = filteredTasks.filter(t => t.status === 'doing');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');
  
  const handleStatusChange = (taskId: string, status: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };
  
  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    
    const task: Task = {
      id: Date.now().toString(),
      ...newTask,
      status: 'todo',
    };
    
    setTasks(prev => [...prev, task]);
    setNewTask({ title: '', type: 'deep-work', estimateMinutes: 30, priority: 'medium' });
    setIsAddOpen(false);
  };
  
  return (
    <Layout>
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold">Tasks</h1>
            <p className="text-muted-foreground mt-1">
              Manage your tasks and let AI optimize your schedule
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="deep-work">🧠 Deep Work</SelectItem>
                <SelectItem value="admin">📋 Admin</SelectItem>
                <SelectItem value="meeting">👥 Meeting</SelectItem>
                <SelectItem value="health">💚 Health</SelectItem>
              </SelectContent>
            </Select>
            
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button variant="hero">
                  <Plus className="w-4 h-4" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display">Add New Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label>Task Title</Label>
                    <Input 
                      placeholder="What do you need to do?"
                      value={newTask.title}
                      onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Type</Label>
                      <Select 
                        value={newTask.type} 
                        onValueChange={(v) => setNewTask(prev => ({ ...prev, type: v as TaskType }))}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="deep-work">🧠 Deep Work</SelectItem>
                          <SelectItem value="admin">📋 Admin</SelectItem>
                          <SelectItem value="meeting">👥 Meeting</SelectItem>
                          <SelectItem value="health">💚 Health</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Priority</Label>
                      <Select 
                        value={newTask.priority} 
                        onValueChange={(v) => setNewTask(prev => ({ ...prev, priority: v as TaskPriority }))}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">🟢 Low</SelectItem>
                          <SelectItem value="medium">🟡 Medium</SelectItem>
                          <SelectItem value="high">🔴 High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label>Estimated Duration (minutes)</Label>
                    <Input 
                      type="number"
                      min="5"
                      step="5"
                      value={newTask.estimateMinutes}
                      onChange={(e) => setNewTask(prev => ({ ...prev, estimateMinutes: parseInt(e.target.value) || 30 }))}
                      className="mt-1.5"
                    />
                  </div>
                  
                  <Button onClick={handleAddTask} className="w-full" variant="hero">
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        {/* Task columns */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* To Do */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-muted-foreground" />
              <h2 className="font-semibold">To Do</h2>
              <span className="text-sm text-muted-foreground">({todoTasks.length})</span>
            </div>
            {todoTasks.map(task => (
              <TaskCard 
                key={task.id} 
                task={task}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
            {todoTasks.length === 0 && (
              <div className="bg-muted/30 rounded-xl p-6 text-center border border-dashed border-border">
                <p className="text-sm text-muted-foreground">No tasks yet</p>
              </div>
            )}
          </div>
          
          {/* In Progress */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-energy-medium" />
              <h2 className="font-semibold">In Progress</h2>
              <span className="text-sm text-muted-foreground">({doingTasks.length})</span>
            </div>
            {doingTasks.map(task => (
              <TaskCard 
                key={task.id} 
                task={task}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
            {doingTasks.length === 0 && (
              <div className="bg-muted/30 rounded-xl p-6 text-center border border-dashed border-border">
                <p className="text-sm text-muted-foreground">Nothing in progress</p>
              </div>
            )}
          </div>
          
          {/* Done */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-energy-high" />
              <h2 className="font-semibold">Done</h2>
              <span className="text-sm text-muted-foreground">({doneTasks.length})</span>
            </div>
            {doneTasks.map(task => (
              <TaskCard 
                key={task.id} 
                task={task}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
            {doneTasks.length === 0 && (
              <div className="bg-muted/30 rounded-xl p-6 text-center border border-dashed border-border">
                <p className="text-sm text-muted-foreground">Complete tasks to see them here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
