
import React, { useState } from 'react';
import { Task, Member, Meeting, Status, Priority, Group } from '../types';
import { Calendar, CheckSquare, Clock, MoreHorizontal, Plus, Search, X, Trash2, Users, AlertTriangle } from 'lucide-react';

interface ProjectBoardProps {
  tasks: Task[];
  members: Member[];
  groups: Group[];
  meetings: Meeting[];
  onUpdateStatus: (taskId: string, newStatus: Status) => void;
  onAddTask: (newTask: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const STATUS_MAP: Record<Status, string> = {
    'Todo': 'Cần làm',
    'In Progress': 'Đang làm',
    'Review': 'Đánh giá',
    'Done': 'Hoàn thành'
};

const STATUS_COLORS: Record<Status, string> = {
    'Todo': 'bg-slate-400',
    'In Progress': 'bg-orange-500',
    'Review': 'bg-yellow-500',
    'Done': 'bg-green-500'
}

const ProjectBoard: React.FC<ProjectBoardProps> = ({ tasks, members, groups, meetings, onUpdateStatus, onAddTask, onDeleteTask }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'Day' | 'Week'>('Day');

  // New Task State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('Medium');
  const [newTaskEndDate, setNewTaskEndDate] = useState('');

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
      e.dataTransfer.setData('taskId', taskId);
      e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('taskId');
      if (taskId) {
          onUpdateStatus(taskId, status);
      }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!newTaskTitle || !newTaskEndDate) return;

      const newTask: Task = {
          id: `t-${Date.now()}`,
          title: newTaskTitle,
          assigneeId: newTaskAssignee,
          status: 'Todo',
          priority: newTaskPriority,
          startDate: new Date().toISOString().split('T')[0],
          endDate: newTaskEndDate,
          progress: 0,
          subtasks: []
      };

      onAddTask(newTask);
      setIsModalOpen(false);
      setNewTaskTitle('');
      setNewTaskEndDate('');
      setNewTaskAssignee('');
  };

  // Helper to check member availability
  const renderMemberOption = (m: Member) => {
    let statusText = '';
    if (m.busyMorning && m.busyAfternoon) statusText = '(Bận cả ngày)';
    else if (m.busyMorning) statusText = '(Bận sáng)';
    else if (m.busyAfternoon) statusText = '(Bận chiều)';
    
    if (m.availabilityNote) statusText += ` - ${m.availabilityNote}`;

    return `${m.name} ${statusText}`;
  };

  // Gantt Chart Logic
  const getTimelineData = () => {
    if (viewMode === 'Day') {
        return Array.from({ length: 14 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - 2 + i);
            return { 
                date: d, 
                label: d.getDate(), 
                subLabel: d.toLocaleDateString('vi-VN', { weekday: 'narrow' }), 
                isToday: d.toDateString() === new Date().toDateString()
            };
        });
    } else {
        // Week View (12 weeks)
        return Array.from({ length: 12 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (d.getDay() - 1) + (i * 7)); // Start of week (Monday)
            return {
                date: d,
                label: `W${i+1}`,
                subLabel: d.toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' }),
                isToday: false // Simplification for week view
            }
        });
    }
  };

  const timelineItems = getTimelineData();

  const getGanttBarPosition = (task: Task) => {
    const start = new Date(task.startDate).getTime();
    const end = new Date(task.endDate).getTime();
    const timelineStart = timelineItems[0].date.getTime();
    
    // Scale factor: Day = 24h, Week = 7 Days
    const unitMs = viewMode === 'Day' ? 1000 * 60 * 60 * 24 : 1000 * 60 * 60 * 24 * 7;
    
    let offset = (start - timelineStart) / unitMs;
    let duration = (end - start) / unitMs;
    
    // Min width
    if (duration < 0.1) duration = 0.5;

    // Viewport width percentage (100% / number of items)
    const itemWidthPct = 100 / timelineItems.length;

    // Bounds checking
    if (offset < 0) { duration += offset; offset = 0; }
    
    return {
      left: `${Math.max(0, offset * itemWidthPct)}%`,
      width: `${Math.max(itemWidthPct / 2, duration * itemWidthPct)}%` 
    };
  };

  return (
    <div className="flex h-full overflow-hidden bg-slate-50 relative">
      
      {/* LEFT: Split View Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-slate-200">
        
        {/* TOP: Timeline / Gantt */}
        <div className="h-1/2 flex flex-col bg-white border-b border-slate-200">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" /> Tiến độ dự án
            </h3>
            <div className="flex gap-2 bg-slate-200 p-1 rounded-lg">
               <button 
                onClick={() => setViewMode('Day')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${viewMode === 'Day' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                   Ngày
               </button>
               <button 
                onClick={() => setViewMode('Week')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${viewMode === 'Week' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                   Tuần
               </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-auto relative custom-scrollbar">
             {/* Header Row */}
             <div className="flex sticky top-0 z-10 bg-white border-b border-slate-100 min-w-[800px]">
               <div className="w-48 p-3 text-xs font-bold text-slate-500 border-r border-slate-100 shrink-0 bg-slate-50">Tên nhiệm vụ</div>
               <div className="flex-1 flex">
                 {timelineItems.map((d, i) => (
                   <div key={i} className={`flex-1 min-w-[40px] border-r border-slate-50 text-center py-2 ${d.isToday ? 'bg-teal-50/50' : ''}`}>
                      <div className="text-[10px] text-slate-400 font-bold">{d.subLabel}</div>
                      <div className={`text-xs font-bold ${d.isToday ? 'text-teal-600' : 'text-slate-700'}`}>{d.label}</div>
                   </div>
                 ))}
               </div>
             </div>

             {/* Rows */}
             <div className="min-w-[800px]">
                {tasks.map(task => {
                   const pos = getGanttBarPosition(task);
                   const assignee = members.find(m => m.id === task.assigneeId);
                   return (
                     <div key={task.id} className="flex border-b border-slate-50 hover:bg-slate-50/50 group transition-colors">
                        <div className="w-48 p-3 text-sm font-medium text-slate-700 border-r border-slate-100 shrink-0 truncate flex items-center gap-2">
                           {assignee && <img src={assignee.avatar} className="w-5 h-5 rounded-full" />}
                           {task.title}
                        </div>
                        <div className="flex-1 relative py-2">
                           {/* Grid Lines */}
                           <div className="absolute inset-0 flex pointer-events-none">
                              {timelineItems.map((_, i) => <div key={i} className="flex-1 border-r border-slate-50"></div>)}
                           </div>
                           
                           {/* Bar */}
                           <div 
                              className={`absolute h-8 rounded-md shadow-sm border opacity-90 text-[10px] text-white flex items-center px-2 truncate transition-all hover:opacity-100 cursor-pointer z-10
                                ${task.status === 'Done' ? 'bg-green-500 border-green-600' : 
                                  task.priority === 'High' ? 'bg-orange-500 border-orange-600' : 'bg-teal-500 border-teal-600'}
                              `}
                              style={{ left: pos.left, width: pos.width, top: '4px' }}
                           >
                              {task.progress}%
                           </div>
                        </div>
                     </div>
                   )
                })}
             </div>
          </div>
        </div>

        {/* BOTTOM: Kanban Board */}
        <div className="h-1/2 bg-slate-100 flex flex-col">
          <div className="p-4 flex justify-between items-center">
             <div className="flex items-center bg-white p-2 rounded-lg border border-slate-200 shadow-sm w-64">
                <Search className="w-4 h-4 text-slate-400 mr-2" />
                <input type="text" placeholder="Tìm kiếm..." className="bg-transparent border-none outline-none text-sm w-full" />
             </div>
             <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-teal-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-teal-900/20 hover:bg-teal-900 transition-colors"
             >
                <Plus className="w-4 h-4" /> Thêm nhiệm vụ
             </button>
          </div>

          <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 pt-0 flex gap-4">
             {(['Todo', 'In Progress', 'Review', 'Done'] as Status[]).map(status => (
                <div 
                    key={status} 
                    className="flex-1 min-w-[280px] flex flex-col h-full"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, status)}
                >
                   <div className="flex items-center justify-between mb-3 px-1">
                      <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]}`}></div>
                        {STATUS_MAP[status]}
                      </h4>
                      <span className="text-xs font-bold text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full">
                        {tasks.filter(t => t.status === status).length}
                      </span>
                   </div>

                   <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pb-4 bg-slate-200/50 rounded-xl p-2">
                      {tasks.filter(t => t.status === status).map(task => {
                         const assignee = members.find(m => m.id === task.assigneeId);
                         return (
                           <div 
                                key={task.id} 
                                draggable
                                onDragStart={(e) => handleDragStart(e, task.id)}
                                className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all cursor-grab active:cursor-grabbing group relative"
                            >
                              <button 
                                onClick={() => onDeleteTask(task.id)}
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1"
                                title="Xóa nhiệm vụ"
                              >
                                  <Trash2 className="w-4 h-4" />
                              </button>

                              <div className="flex justify-between items-start mb-2 pr-6">
                                 <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase
                                    ${task.priority === 'High' ? 'bg-red-50 text-red-500 border border-red-100' : 
                                      task.priority === 'Medium' ? 'bg-yellow-50 text-yellow-600 border border-yellow-100' : 
                                      'bg-slate-100 text-slate-500 border border-slate-200'
                                    }`}>
                                    {task.priority}
                                 </div>
                              </div>
                              <h5 className="text-sm font-bold text-slate-800 mb-3 leading-snug">{task.title}</h5>
                              
                              <div className="flex justify-between items-end border-t border-slate-50 pt-3">
                                 <div className="flex -space-x-2">
                                    {assignee ? (
                                       <img src={assignee.avatar} className="w-6 h-6 rounded-full border-2 border-white ring-1 ring-slate-100" title={assignee.name} />
                                    ) : (
                                       <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[8px] border-2 border-white">?</div>
                                    )}
                                 </div>
                                 <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {new Date(task.endDate).toLocaleDateString('vi-VN', {month: 'numeric', day: 'numeric'})}
                                 </div>
                              </div>
                              
                              {/* Availability Warning */}
                              {assignee && (assignee.busyMorning || assignee.busyAfternoon) && (
                                  <div className="mt-2 bg-red-50 text-red-600 text-[10px] px-2 py-1 rounded border border-red-100 flex items-center gap-1">
                                      <AlertTriangle className="w-3 h-3" /> Lưu ý: {assignee.busyMorning && 'Bận sáng'} {assignee.busyAfternoon && 'Bận chiều'}
                                  </div>
                              )}
                           </div>
                         );
                      })}
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Retractable Sidebar */}
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full shadow-xl z-10">
         <div className="p-6 border-b border-slate-100">
            <h3 className="font-bold text-lg text-slate-800">Hôm nay</h3>
            <p className="text-xs text-slate-500">{new Date().toLocaleDateString('vi-VN', {weekday: 'long', month: 'long', day: 'numeric'})}</p>
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* Meeting Reminders */}
            <div className="space-y-3">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Cuộc họp
               </h4>
               {meetings.length > 0 ? meetings.map(m => (
                  <div key={m.id} className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 flex gap-3 items-start">
                      <div className="bg-white p-2 rounded-lg text-center min-w-[50px] shadow-sm">
                         <span className="block text-xs font-bold text-indigo-400">{m.time.split(' ')[1]}</span>
                         <span className="block text-sm font-bold text-slate-800">{m.time.split(' ')[0]}</span>
                      </div>
                      <div>
                         <h5 className="text-sm font-bold text-slate-800">{m.title}</h5>
                      </div>
                  </div>
               )) : <div className="text-xs text-slate-400 italic">Không có cuộc họp.</div>}
            </div>

            {/* Daily Checklist */}
            <div className="space-y-3">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <CheckSquare className="w-3 h-3" /> Việc cần làm
               </h4>
               {[1,2,3].map(i => (
                  <div key={i} className="group flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                     <div className="w-5 h-5 rounded border-2 border-slate-300 group-hover:border-teal-500 flex items-center justify-center transition-colors">
                        {i === 1 && <div className="w-3 h-3 bg-teal-500 rounded-sm"></div>}
                     </div>
                     <span className={`text-sm ${i === 1 ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                        {i === 1 ? 'Kiểm tra email' : i === 2 ? 'Cập nhật Jira' : 'Review code'}
                     </span>
                  </div>
               ))}
            </div>
         </div>
      </div>

      {/* NEW TASK MODAL */}
      {isModalOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white w-96 rounded-2xl p-6 shadow-2xl animate-fade-in-up">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800">Nhiệm vụ mới</h3>
                      <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  <form onSubmit={handleAddTaskSubmit} className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tên nhiệm vụ</label>
                          <input 
                            type="text" 
                            required
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            className="w-full p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            placeholder="Nhập tên nhiệm vụ..."
                          />
                      </div>
                      
                      {/* Phân công theo nhóm */}
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Người thực hiện (Tự động kiểm tra lịch)</label>
                          <select 
                            value={newTaskAssignee}
                            onChange={(e) => setNewTaskAssignee(e.target.value)}
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          >
                              <option value="">-- Chọn thành viên --</option>
                              {groups.map(group => (
                                  <optgroup key={group.id} label={group.name}>
                                      {members.filter(m => m.groupId === group.id).map(m => (
                                          <option 
                                            key={m.id} 
                                            value={m.id} 
                                            className={(m.busyMorning || m.busyAfternoon) ? "text-red-500 bg-red-50" : ""}
                                          >
                                            {renderMemberOption(m)}
                                          </option>
                                      ))}
                                  </optgroup>
                              ))}
                              <optgroup label="Khác">
                                  {members.filter(m => !m.groupId).map(m => (
                                       <option 
                                            key={m.id} 
                                            value={m.id} 
                                            className={(m.busyMorning || m.busyAfternoon) ? "text-red-500 bg-red-50" : ""}
                                          >
                                            {renderMemberOption(m)}
                                      </option>
                                  ))}
                              </optgroup>
                          </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ưu tiên</label>
                              <select 
                                value={newTaskPriority}
                                onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                                className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                              >
                                  <option value="Low">Low</option>
                                  <option value="Medium">Medium</option>
                                  <option value="High">High</option>
                              </select>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Hạn chót</label>
                              <input 
                                type="date" 
                                required
                                value={newTaskEndDate}
                                onChange={(e) => setNewTaskEndDate(e.target.value)}
                                className="w-full p-2 rounded-lg border border-slate-200"
                              />
                          </div>
                      </div>
                      <button 
                        type="submit"
                        className="w-full bg-teal-600 text-white font-bold py-2 rounded-lg hover:bg-teal-700 transition-colors mt-2"
                      >
                          Tạo Nhiệm Vụ
                      </button>
                  </form>
              </div>
          </div>
      )}

    </div>
  );
};

export default ProjectBoard;
