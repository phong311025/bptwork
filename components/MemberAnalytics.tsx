
import React from 'react';
import { Member, Task } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ShieldCheck, Zap, Award, FileText, BrainCircuit, Target } from 'lucide-react';

interface MemberAnalyticsProps {
  member: Member;
  tasks: Task[];
}

const MemberAnalytics: React.FC<MemberAnalyticsProps> = ({ member, tasks }) => {
  
  // Logic for Task Completion Rate
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'Done').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  // Mock History Data
  const historyData = [
    { name: 'Thứ 2', completed: 2 },
    { name: 'Thứ 3', completed: 5 },
    { name: 'Thứ 4', completed: 3 },
    { name: 'Thứ 5', completed: 6 },
    { name: 'Thứ 6', completed: 4 },
  ];

  const disciplineData = [
    { name: 'Đúng hạn', value: member.disciplineRate, color: '#0F766E' }, // Teal 700
    { name: 'Trễ', value: 100 - member.disciplineRate, color: '#E2E8F0' }, // Slate 200
  ];

  return (
    <div className="p-8 h-full overflow-y-auto">
       {/* Profile Header */}
       <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm mb-8 flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
             <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-teal-400 to-indigo-500">
                <img src={member.avatar} className="w-full h-full rounded-full border-4 border-white object-cover" alt={member.name} />
             </div>
             <div className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md">
                <Award className="w-6 h-6 text-orange-500" />
             </div>
          </div>
          
          <div className="flex-1 text-center md:text-left">
             <h2 className="text-3xl font-bold text-slate-800">{member.name}</h2>
             <p className="text-lg text-slate-500 mb-4">{member.role}</p>
             <div className="flex flex-wrap justify-center md:justify-start gap-2">
                {member.skills.map(skill => (
                   <span key={skill} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold border border-slate-200">
                      {skill}
                   </span>
                ))}
             </div>
          </div>

          <div className="flex gap-8 border-l border-slate-100 pl-8">
             <div className="text-center">
                <span className="block text-3xl font-bold text-slate-800">{member.tasksCompleted}</span>
                <span className="text-xs text-slate-400 uppercase tracking-widest">Hoàn thành</span>
             </div>
             <div className="text-center">
                <span className="block text-3xl font-bold text-teal-600">{member.workload}%</span>
                <span className="text-xs text-slate-400 uppercase tracking-widest">Tải hiện tại</span>
             </div>
          </div>
       </div>

       {/* Metrics Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* Efficiency Score - Speedometer Style */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
             <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" /> Điểm Hiệu Quả
             </h3>
             <div className="flex items-center justify-center h-40">
                <PieChart width={200} height={100}>
                   <Pie
                      data={[{value: member.efficiencyScore}, {value: 100 - member.efficiencyScore}]}
                      cy={100}
                      startAngle={180}
                      endAngle={0}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={0}
                      dataKey="value"
                   >
                      <Cell fill="#0F766E" />
                      <Cell fill="#E2E8F0" />
                   </Pie>
                </PieChart>
                <div className="absolute bottom-10 text-center">
                   <span className="text-3xl font-bold text-teal-800">{member.efficiencyScore}</span>
                   <span className="text-sm text-slate-400">/100</span>
                </div>
             </div>
             <p className="text-center text-xs text-slate-400">Top 5% hiệu suất nhóm</p>
          </div>

          {/* Discipline Rate - Pie */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" /> Tỷ lệ Kỷ luật
             </h3>
             <div className="h-40 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                      <Pie
                         data={disciplineData}
                         innerRadius={40}
                         outerRadius={70}
                         paddingAngle={5}
                         dataKey="value"
                      >
                         {disciplineData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                         ))}
                      </Pie>
                      <Tooltip />
                   </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="flex justify-center gap-4 text-xs">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-teal-800"></div> Đúng hạn</div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-200"></div> Trễ</div>
             </div>
          </div>

          {/* Task Completion Rate - New KPI Bar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" /> Tỷ lệ Hoàn thành
             </h3>
             <div className="flex flex-col h-40 justify-center">
                <div className="flex justify-between items-end mb-2">
                   <span className="text-4xl font-bold text-slate-800">{completionRate}%</span>
                   <span className="text-sm text-slate-500">{completedTasksCount}/{totalTasks} Task</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                   <div 
                      className="h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-emerald-400 to-teal-600"
                      style={{ width: `${completionRate}%` }}
                   ></div>
                </div>
                <p className="text-xs text-slate-400 mt-4 text-center">Dựa trên tổng nhiệm vụ được giao</p>
             </div>
          </div>

          {/* Task History - Line */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" /> Lịch sử công việc
             </h3>
             <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={historyData}>
                      <XAxis dataKey="name" hide />
                      <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                      <Line type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={3} dot={{fill: '#6366f1'}} />
                   </LineChart>
                </ResponsiveContainer>
             </div>
             <p className="text-center text-xs text-slate-400 mt-2">Nhiệm vụ hoàn thành 5 ngày qua</p>
          </div>
       </div>

       {/* AI Workload Analysis */}
       <div className="bg-slate-800 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 p-6 opacity-10">
             <BrainCircuit className="w-32 h-32" />
          </div>
          <div className="relative z-10">
             <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-teal-400" /> Phân tích AI
             </h3>
             <div className="bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-md max-w-2xl">
                <p className="text-sm leading-relaxed text-slate-200">
                   <strong className="text-white">{member.name}</strong> duy trì điểm hiệu quả cao (92) nhưng khối lượng công việc đang chạm ngưỡng (85%). 
                   <br/><br/>
                   <span className="text-teal-300 font-bold">Khuyến nghị:</span> Tránh giao thêm nhiệm vụ quan trọng trong 48 giờ tới để tránh kiệt sức. Cân nhắc chuyển giao các tác vụ nhỏ cho thành viên khác để cân bằng tốc độ Sprint.
                </p>
             </div>
          </div>
       </div>
    </div>
  );
};

export default MemberAnalytics;
