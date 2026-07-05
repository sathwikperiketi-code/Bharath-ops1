import React, { useState, useMemo } from 'react';
import { useHrAsset, HrTask } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { 
  CheckSquare, Calendar, Clock, AlertCircle, Plus, 
  MessageSquare, Send, Paperclip, ChevronRight, User, Check, Trash2 
} from 'lucide-react';
import { motion } from 'motion/react';

export const TaskWorkforce: React.FC = () => {
  const { 
    tasks, 
    employees, 
    addTask, 
    updateTaskStatus, 
    addCommentToTask, 
    toggleSubtask 
  } = useHrAsset();
  
  const { showToast } = useToast();

  const [selectedTask, setSelectedTask] = useState<HrTask | null>(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  // Form State
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedToId: 'emp-1',
    priority: 'Medium' as HrTask['priority'],
    deadline: new Date().toISOString().split('T')[0],
    subtasksRaw: ''
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.description) {
      showToast('Validation Error', 'Please complete the title and scope descriptions.', 'warning');
      return;
    }

    const assignedStaff = employees.find(emp => emp.id === taskForm.assignedToId);
    if (!assignedStaff) return;

    // parse subtasks
    const subtaskTitles = taskForm.subtasksRaw.split('\n').map(t => t.trim()).filter(t => t.length > 0);
    const subtasks = subtaskTitles.map((title, index) => ({
      id: `sub-${Date.now()}-${index}`,
      title,
      completed: false
    }));

    addTask({
      title: taskForm.title,
      description: taskForm.description,
      assignedToId: assignedStaff.id,
      assignedToName: assignedStaff.name,
      priority: taskForm.priority,
      deadline: taskForm.deadline,
      status: 'To Do',
      subtasks,
      attachments: []
    });

    setIsNewTaskOpen(false);
    setTaskForm({
      title: '',
      description: '',
      assignedToId: 'emp-1',
      priority: 'Medium',
      deadline: new Date().toISOString().split('T')[0],
      subtasksRaw: ''
    });
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !selectedTask) return;

    addCommentToTask(selectedTask.id, commentInput);
    
    // Sync local selection state
    const refreshed = tasks.find(t => t.id === selectedTask.id);
    if (refreshed) {
      setSelectedTask({
        ...refreshed,
        comments: [...refreshed.comments, {
          id: `CMT-new`,
          author: 'Current User (HQ Manager)',
          text: commentInput,
          timestamp: new Date().toISOString()
        }]
      });
    }

    setCommentInput('');
  };

  const getPriorityBadge = (p: HrTask['priority']) => {
    switch (p) {
      case 'Critical':
        return <Badge variant="error">Critical</Badge>;
      case 'High':
        return <Badge variant="warning">High Priority</Badge>;
      case 'Medium':
        return <Badge variant="info">Medium</Badge>;
      default:
        return <Badge variant="neutral">Low</Badge>;
    }
  };

  const getStatusBadge = (s: HrTask['status']) => {
    switch (s) {
      case 'Completed':
        return <Badge variant="success">Completed</Badge>;
      case 'Under Review':
        return <Badge variant="info">Under Review</Badge>;
      case 'In Progress':
        return <Badge variant="warning">In Progress</Badge>;
      default:
        return <Badge variant="neutral">To Do</Badge>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Internal Task Management</h2>
          <p className="text-xs text-slate-400">Dispatch, audit, and compliance work orders allocated across staff groups</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIsNewTaskOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Assign Work Task
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Tasks Board or list */}
        <Card variant="default" className="lg:col-span-2 p-0 overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-900">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className={`px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors ${selectedTask?.id === task.id ? 'bg-blue-50/25 dark:bg-blue-900/5' : ''}`}
                onClick={() => setSelectedTask(task)}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] text-slate-400">{task.id}</span>
                    {getPriorityBadge(task.priority)}
                    {getStatusBadge(task.status)}
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">{task.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-1">{task.description}</p>
                  
                  {/* Progress bar */}
                  <div className="flex items-center gap-2 max-w-xs pt-1">
                    <span className="text-[9px] text-slate-400 font-mono font-bold">{task.progress}%</span>
                    <div className="h-1 w-24 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${task.progress}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-xs text-slate-500 shrink-0" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1.5">
                    <User className="w-4.5 h-4.5 text-slate-400" />
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-350 block">{task.assignedToName}</span>
                      <span className="text-[9px] text-slate-400 font-mono">By 15:00 PM</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="font-mono text-[10px]">{task.deadline}</span>
                  </div>

                  <select 
                    className="px-2 py-1 text-[10px] font-bold border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={task.status}
                    onChange={(e) => updateTaskStatus(task.id, e.target.value as any)}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right Side: Task Workspace / Comment section */}
        <div className="space-y-6">
          {selectedTask ? (
            <Card variant="default">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">{selectedTask.id}</span>
                  {getPriorityBadge(selectedTask.priority)}
                </div>
                <CardTitle className="text-base font-black text-slate-800 dark:text-white mt-1.5">{selectedTask.title}</CardTitle>
                <CardDescription className="text-xs pt-1">{selectedTask.description}</CardDescription>
              </CardHeader>

              <CardContent className="pt-4 space-y-5 text-xs">
                {/* Details list */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Assignee</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{selectedTask.assignedToName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Deadline</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{selectedTask.deadline}</span>
                  </div>
                </div>

                {/* Subtask checklist */}
                {selectedTask.subtasks && selectedTask.subtasks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Subtask Checklist</h4>
                    <div className="space-y-1.5">
                      {selectedTask.subtasks.map((sub) => (
                        <div 
                          key={sub.id} 
                          className="flex items-center gap-2.5 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                          onClick={() => toggleSubtask(selectedTask.id, sub.id)}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${sub.completed ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300 bg-white dark:bg-slate-900'}`}>
                            {sub.completed && <Check className="w-3 h-3" />}
                          </div>
                          <span className={`text-xs ${sub.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>{sub.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attachments */}
                <div className="space-y-1.5">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Attachments</h4>
                  {selectedTask.attachments && selectedTask.attachments.length > 0 ? (
                    selectedTask.attachments.map((att, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 rounded border border-slate-100 dark:border-slate-800 text-[11px]">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono text-slate-700 dark:text-slate-350">{att}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-400 italic text-[10px]">No compliance files attached yet.</span>
                  )}
                </div>

                {/* Internal Logs & Comments */}
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-900">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Internal Workspace Comments</h4>
                  
                  <div className="space-y-2 max-h-[140px] overflow-y-auto">
                    {selectedTask.comments && selectedTask.comments.map((cmt) => (
                      <div key={cmt.id} className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded border border-slate-100 dark:border-slate-850">
                        <div className="flex justify-between items-center text-[9px] text-slate-400 mb-0.5">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{cmt.author}</span>
                          <span>{new Date(cmt.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">{cmt.text}</p>
                      </div>
                    ))}
                    {(!selectedTask.comments || selectedTask.comments.length === 0) && (
                      <p className="text-[10px] text-slate-400 italic">No notes logged yet. Post a comment below.</p>
                    )}
                  </div>

                  <form onSubmit={handlePostComment} className="flex gap-2">
                    <input 
                      type="text"
                      className="flex-1 p-2 border border-slate-200 dark:border-slate-800 rounded text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
                      placeholder="Write workspace note..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                    />
                    <Button variant="outline" size="xs" type="submit">
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card variant="default" className="p-8 text-center text-slate-400 text-xs">
              Select any work ticket from the ledger to view checklist subtasks, review attached compliance documents, or write coordination comments.
            </Card>
          )}
        </div>
      </div>

      {/* Assign New Task Modal */}
      {isNewTaskOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Assign Work Task</CardTitle>
              <CardDescription>Allocate compliance or dispatch tasks across staff registers</CardDescription>
            </CardHeader>
            <form onSubmit={handleCreateTask}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Task Title</label>
                  <input 
                    type="text"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    placeholder="Brief objective summary..."
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Scope Description</label>
                  <textarea 
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    rows={2}
                    placeholder="Describe operational scope..."
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300 block">Assigned Staff</label>
                    <select 
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={taskForm.assignedToId}
                      onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
                    >
                      {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300 block">Priority Level</label>
                    <select 
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Deadline Date</label>
                  <input 
                    type="date"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={taskForm.deadline}
                    onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Checklist Subtasks (One per line)</label>
                  <textarea 
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    rows={2}
                    placeholder="Gather audit report&#10;Verify input credits"
                    value={taskForm.subtasksRaw}
                    onChange={(e) => setTaskForm({ ...taskForm, subtasksRaw: e.target.value })}
                  />
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsNewTaskOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Assign Task</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

    </div>
  );
};
