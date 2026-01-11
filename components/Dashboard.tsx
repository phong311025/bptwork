
import React, { useState } from 'react';
import { Member, Task } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { Sparkles, ArrowRight, TrendingUp, AlertCircle, CheckCircle2, X, FileText, Dices } from 'lucide-react';

interface DashboardProps {
  members: Member[];
  tasks: Task[];
  onGenerateRandom: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ members, tasks, onGenerateRandom }) => {
  const [isReportOpen, setIsReportOpen] = useState(false);
  
  // Data for Charts
  const taskStatusData = [
    { name: 'Cần làm', value: tasks.filter(t => t.status === 'Todo').length, color: '#94A3B8' },
    { name: 'Đang làm', value: tasks.filter(t => t.status === 'In Progress').length, color: '#F97316' },
    { name: 'Review', value: tasks.filter(t => t.status === 'Review').length, color: '#EAB308' },
    { name: 'Hoàn thành', value: tasks.filter(t => t.status === 'Done').length, color: '#22C55E' },
  ];

  // AI Suggestion Logic
  const availableMembers = members.filter(m => !m.busyMorning || !m.busyAfternoon);
  const lowWorkloadMember = availableMembers.length > 0 
    ? availableMembers.reduce((prev, curr) => prev.workload < curr.workload ? prev : curr) 
    : (members.length > 0 ? members[0] : null);
  
  return (
    <div className="p-8 space-y-8 h-full overflow-y-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Bảng Điều Khiển</h2>
          <p className="text-slate-500 mt-1">Tổng quan thời gian thực về hiệu suất nhóm và sức khỏe dự án.</p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={onGenerateRandom}
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl font-bold hover:bg-blue-100 transition-all shadow-sm"
            >
                <Dices className="w-4 h-4" /> Dữ liệu mẫu
            </button>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 shadow-sm flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Cập nhật trực tiếp
            </span>
        </div>
      </header>

      {/* Top Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles className="w-24 h-24" />
          </div>
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-500/30">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="font-bold">Gợi ý phân công AI</h3>
          </div>
          
          {lowWorkloadMember ? (
            <>
                <p className="text-slate-300 text-sm mb-4">
                  Dựa trên phân tích workload và lịch học, tôi đề xuất giao việc cho:
                </p>
                <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10 backdrop-blur-sm">
                    <img src={lowWorkloadMember.avatar} className="w-10 h-10 rounded-full border-2 border-indigo-400" alt="Member" />
                    <div>
                    <p className="font-bold text-sm">{lowWorkloadMember.name}</p>
                    <p className="text-xs text-indigo-300">
                      {lowWorkloadMember.busyMorning ? 'Bận Sáng' : lowWorkloadMember.busyAfternoon ? 'Bận Chiều' : 'Sẵn sàng'} • {lowWorkloadMember.workload}% Tải
                    </p>
                    </div>
                    <button className="ml-auto bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                    Giao việc
                    </button>
                </div>
            </>
          ) : (
            <p className="text-slate-400 text-sm italic">Chưa có dữ liệu thành viên khả dụng.</p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col items-center justify-center relative">
          <h3 className="absolute top-6 left-6 font-bold text-slate-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" /> Hiệu suất
          </h3>
          <div className="relative w-40 h-40 flex items-center justify-center mt-4">
             <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" stroke="#F1F5F9" strokeWidth="12" fill="transparent" />
                <circle cx="80" cy="80" r="70" stroke="#1e40af" strokeWidth="12" fill="transparent" strokeDasharray="440" strokeDashoffset="60" className="transition-all duration-1000 ease-out" />
             </svg>
             <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-bold text-slate-800">87%</span>
                <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-full mt-1">+2.4%</span>
             </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
           <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-orange-500" /> Rủi ro & KPI
           </h3>
           <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-500">Tuân thủ Deadline</span>
                  <span className="font-bold text-slate-700">92%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-500">Chất lượng Nội dung</span>
                  <span className="font-bold text-slate-700">78%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-500">Tiến độ Sprint</span>
                  <span className="font-bold text-slate-700">45%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Phân bổ nhiệm vụ theo trạng thái</h3>
            <button 
                onClick={() => setIsReportOpen(true)}
                className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
            >
              Xem báo cáo chi tiết <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1 w-full min-h-[300px]">
            {tasks.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskStatusData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} tick={{fill: '#64748B', fontSize: 12, fontWeight: 600}} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="value" barSize={32} radius={[0, 4, 4, 0]}>
                    {taskStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                    </Bar>
                </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 italic gap-2">
                    <AlertCircle className="w-8 h-8 opacity-20" />
                    <p>Chưa có dữ liệu nhiệm vụ. Hãy tạo dữ liệu mẫu.</p>
                </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col">
           <h3 className="font-bold text-slate-800 mb-4">Tình trạng nhóm</h3>
           <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {members.length > 0 ? members.map(member => (
                <div key={member.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                  <div className="relative">
                    <img src={member.avatar} className="w-10 h-10 rounded-full object-cover" alt={member.name} />
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${member.busyMorning && member.busyAfternoon ? 'bg-red-500' : 'bg-green-500'}`}></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-slate-700">{member.name}</h4>
                    <p className="text-xs text-slate-400 flex gap-1">
                       {member.busyMorning && <span className="text-red-400">Bận Sáng</span>}
                       {member.busyAfternoon && <span className="text-orange-400">Bận Chiều</span>}
                       {!member.busyMorning && !member.busyAfternoon && 'Sẵn sàng'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold ${member.workload > 80 ? 'text-red-500' : 'text-slate-500'}`}>{member.workload}%</span>
                    <p className="text-[10px] text-slate-300">Tải</p>
                  </div>
                </div>
              )) : (
                  <div className="text-center text-slate-400 py-10 italic text-sm">Chưa có thành viên nào.</div>
              )}
           </div>
        </div>
      </div>
      
      {/* ... MODAL REPORT ... */}
      {isReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-8">
              <div className="bg-white w-full max-w-4xl h-[80vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <div className="flex items-center gap-3">
                          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                              <FileText className="w-5 h-5" />
                          </div>
                          <div>
                              <h3 className="text-xl font-bold text-slate-800">Báo cáo chi tiết</h3>
                              <p className="text-xs text-slate-500">Danh sách toàn bộ nhiệm vụ và trạng thái</p>
                          </div>
                      </div>
                      <button onClick={() => setIsReportOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                          <X className="w-5 h-5 text-slate-500" />
                      </button>
                  </div>
                  <div className="flex-1 overflow-auto p-6">
                      <table className="w-full text-sm text-left">
                          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                              <tr>
                                  <th className="px-6 py-3">Nhiệm vụ</th>
                                  <th className="px-6 py-3">Người phụ trách</th>
                                  <th className="px-6 py-3">Trạng thái</th>
                                  <th className="px-6 py-3">Ưu tiên</th>
                                  <th className="px-6 py-3">Hạn chót</th>
                              </tr>
                          </thead>
                          <tbody>
                              {tasks.map((task) => {
                                  const assignee = members.find(m => m.id === task.assigneeId);
                                  return (
                                    <tr key={task.id} className="bg-white border-b border-slate-100 hover:bg-slate-50">
                                        <td className="px-6 py-4 font-medium text-slate-900">{task.title}</td>
                                        <td className="px-6 py-4 flex items-center gap-2">
                                            {assignee && <img src={assignee.avatar} className="w-6 h-6 rounded-full" />}
                                            {assignee?.name || 'Chưa giao'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold 
                                                ${task.status === 'Done' ? 'bg-green-100 text-green-700' :
                                                  task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                                                  task.status === 'Review' ? 'bg-yellow-100 text-yellow-700' :
                                                  'bg-slate-100 text-slate-700'}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-bold ${
                                                task.priority === 'High' ? 'text-red-500' : 
                                                task.priority === 'Medium' ? 'text-yellow-600' : 'text-slate-500'
                                            }`}>{task.priority}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{task.endDate}</td>
                                    </tr>
                                  )
                              })}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
