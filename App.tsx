
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProjectBoard from './components/ProjectBoard';
import MemberAnalytics from './components/MemberAnalytics';
import ChatBot from './components/ChatBot';
import DataImport from './components/DataImport';
import ProductionSchedule from './components/ProductionSchedule';
import { db, isConfigured } from './firebase'; // Đảm bảo import đúng file local
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  writeBatch
} from 'firebase/firestore';
import { Plus, X, UserPlus, Users, Trash2, Dices, AlertTriangle, ExternalLink } from 'lucide-react';
import { Member, Task, Status, Group, Priority } from './types';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'kanban' | 'members' | 'data' | 'production'>('dashboard');
  
  // State data fetched from Firestore
  const [groups, setGroups] = useState<Group[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isAddGroupModalOpen, setIsAddGroupModalOpen] = useState(false);

  // Form States
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('');
  const [newMemberGroupId, setNewMemberGroupId] = useState('');
  const [newGroupName, setNewGroupName] = useState('');

  // 1. Real-time Listening to Firestore
  useEffect(() => {
    if (!isConfigured) {
      setIsLoading(false);
      return;
    }

    const unsubscribeFunctions: (() => void)[] = [];

    try {
      const unsubGroups = onSnapshot(collection(db, "groups"), (snapshot) => {
        setGroups(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Group)));
      }, (err) => setConnectionError(err.message));
      
      const unsubMembers = onSnapshot(collection(db, "members"), (snapshot) => {
        const membersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Member));
        setMembers(membersData);
        if (!selectedMemberId && membersData.length > 0) setSelectedMemberId(membersData[0].id);
      }, (err) => setConnectionError(err.message));

      const unsubTasks = onSnapshot(collection(db, "tasks"), (snapshot) => {
        setTasks(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Task)));
        setIsLoading(false);
      }, (err) => setConnectionError(err.message));

      unsubscribeFunctions.push(unsubGroups, unsubMembers, unsubTasks);
    } catch (e: any) {
      setConnectionError(e.message);
      setIsLoading(false);
    }

    return () => unsubscribeFunctions.forEach(fn => fn());
  }, [selectedMemberId]);

  const currentMember = members.find(m => m.id === selectedMemberId);
  const memberTasks = tasks.filter(t => t.assigneeId === currentMember?.id);

  // --- Firestore Handlers ---

  const handleGenerateRandomData = async () => {
    if (!isConfigured) return;
    try {
      const batch = writeBatch(db);
      const sampleGroups = [
        { name: 'Ban Biên Tập', description: 'Nội dung & Kịch bản' },
        { name: 'Tổ Kỹ Thuật', description: 'Quay phim & Hậu kỳ' },
        { name: 'Ban Truyền Thông', description: 'Social Media' }
      ];
      sampleGroups.forEach(g => {
        const gRef = doc(collection(db, "groups"));
        batch.set(gRef, g);
      });
      await batch.commit();
      alert("Đã khởi tạo dữ liệu nhóm mẫu trên Firestore!");
    } catch (e: any) {
      alert("Lỗi: " + e.message);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: Status) => {
    try {
      const taskRef = doc(db, "tasks", taskId);
      await updateDoc(taskRef, { status: newStatus });
    } catch (e: any) {
      console.error("Lỗi cập nhật trạng thái:", e);
    }
  };

  const handleAddTask = async (newTask: Task) => {
    try {
      const { id, ...data } = newTask;
      await setDoc(doc(db, "tasks", id), data);
    } catch (e: any) {
      alert("Không thể thêm nhiệm vụ: " + e.message);
    }
  };

  const handleAddTasksBatch = async (newTasks: Task[]) => {
    try {
      const batch = writeBatch(db);
      newTasks.forEach(t => {
        const { id, ...data } = t;
        const tRef = doc(db, "tasks", id);
        batch.set(tRef, data);
      });
      await batch.commit();
    } catch (e: any) {
      alert("Lỗi import hàng loạt: " + e.message);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm("Xóa nhiệm vụ này trên toàn hệ thống?")) {
      try {
        await deleteDoc(doc(db, "tasks", taskId));
      } catch (e: any) {
        alert("Lỗi xóa nhiệm vụ: " + e.message);
      }
    }
  };

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName) return;
    try {
      await addDoc(collection(db, "groups"), {
        name: newGroupName,
        description: 'Nhóm dự án mới'
      });
      setNewGroupName('');
      setIsAddGroupModalOpen(false);
    } catch (e: any) {
      alert("Lỗi thêm nhóm: " + e.message);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (window.confirm("Xóa nhóm này?")) {
      try {
        await deleteDoc(doc(db, "groups", groupId));
      } catch (e: any) {
        alert("Lỗi xóa nhóm: " + e.message);
      }
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName || !newMemberRole) return;
    try {
      const memberData = {
        name: newMemberName,
        role: newMemberRole,
        groupId: newMemberGroupId,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newMemberName)}&background=random`,
        efficiencyScore: 70,
        disciplineRate: 100,
        tasksCompleted: 0,
        workload: 0,
        skills: ['Thành viên mới']
      };
      await addDoc(collection(db, "members"), memberData);
      setNewMemberName('');
      setNewMemberRole('');
      setNewMemberGroupId('');
      setIsAddMemberModalOpen(false);
    } catch (e: any) {
      alert("Lỗi thêm thành viên: " + e.message);
    }
  };

  // UI Setup Overlay if not configured
  if (!isConfigured) {
    return (
      <div className="h-screen w-full bg-slate-900 flex items-center justify-center p-6 text-center">
        <div className="bg-white max-w-md w-full rounded-3xl p-8 shadow-2xl animate-fade-in-up">
          <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto">
            <AlertTriangle className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Chưa cấu hình Firebase</h2>
          <p className="text-slate-500 mb-6 leading-relaxed text-sm">
            Vui lòng điền thông tin <strong>firebaseConfig</strong> thực tế trong file <code className="bg-slate-100 px-1 rounded text-blue-600 font-bold">firebase.ts</code> để ứng dụng hoạt động.
          </p>
          <div className="space-y-4">
            <a 
              href="https://console.firebase.google.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Mở Firebase Console <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-red-50 p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-red-800 mb-2">Lỗi kết nối Firestore</h2>
        <p className="text-red-600 text-sm max-w-md mb-6">{connectionError}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold">Thử lại</button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900">
      <Sidebar currentTab={currentTab} setTab={setCurrentTab} />
      <main className="flex-1 h-full overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center">
             <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-bold text-blue-800">Đang đồng bộ...</p>
             </div>
          </div>
        )}
        {currentTab === 'dashboard' && (
          <Dashboard members={members} tasks={tasks} onGenerateRandom={handleGenerateRandomData} />
        )}
        {currentTab === 'production' && (
          <ProductionSchedule members={members} onAddTasks={handleAddTasksBatch} />
        )}
        {currentTab === 'kanban' && (
          <ProjectBoard 
            tasks={tasks} 
            members={members}
            groups={groups} 
            meetings={[]} 
            onUpdateStatus={handleUpdateTaskStatus}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
          />
        )}
        {currentTab === 'data' && (
          <DataImport members={members} setMembers={async (ms) => {
            const batch = writeBatch(db);
            ms.forEach(m => {
              const { id, ...data } = m;
              const mRef = doc(db, "members", id || `m-${Date.now()}-${Math.random()}`);
              batch.set(mRef, data);
            });
            await batch.commit();
          }} onGenerateRandom={handleGenerateRandomData} />
        )}
        {currentTab === 'members' && (
          <div className="h-full flex flex-col p-6 overflow-hidden">
             <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold text-slate-800">Quản lý Đội ngũ</h2>
                 <div className="flex gap-3">
                     <button onClick={() => setIsAddGroupModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-50"><Users className="w-4 h-4" /> Tạo Nhóm</button>
                     <button onClick={() => setIsAddMemberModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20"><UserPlus className="w-4 h-4" /> Thêm Thành viên</button>
                 </div>
             </div>
             <div className="flex-1 flex gap-6 overflow-hidden">
                <div className="w-1/3 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                    <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-500 text-sm uppercase">Cấu trúc tổ chức (Cloud)</div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {groups.map(group => (
                            <div key={group.id} className="space-y-2">
                                <div className="flex justify-between items-center group/header">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2"><Users className="w-4 h-4 text-blue-600" /> {group.name}</h3>
                                    <button onClick={() => handleDeleteGroup(group.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover/header:opacity-100 transition-opacity"><Trash2 className="w-3 h-3" /></button>
                                </div>
                                <div className="space-y-1 ml-2 pl-4 border-l-2 border-slate-100">
                                    {members.filter(m => m.groupId === group.id).map(m => (
                                        <button key={m.id} onClick={() => setSelectedMemberId(m.id)} className={`w-full text-left flex items-center gap-2 p-2 rounded-lg transition-colors ${selectedMemberId === m.id ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-600'}`}>
                                            <img src={m.avatar} className="w-6 h-6 rounded-full" />
                                            <span className="text-sm block truncate">{m.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="w-2/3 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                     {currentMember ? <MemberAnalytics member={currentMember} tasks={memberTasks} /> : <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2"><Users className="w-12 h-12 opacity-20" /><p>Chọn một thành viên để xem phân tích</p></div>}
                </div>
             </div>
          </div>
        )}
      </main>
      <ChatBot />

      {/* MODALS */}
      {isAddGroupModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white w-96 rounded-2xl p-6 shadow-2xl">
                  <div className="flex justify-between items-center mb-6"><h3 className="text-lg font-bold text-slate-800">Tạo Nhóm Mới</h3><button onClick={() => setIsAddGroupModalOpen(false)}><X className="w-5 h-5" /></button></div>
                  <form onSubmit={handleAddGroup} className="space-y-4">
                      <input type="text" required value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Tên Nhóm (Ví dụ: BBT)" />
                      <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors">Lưu vào Cloud</button>
                  </form>
              </div>
          </div>
      )}

      {isAddMemberModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white w-96 rounded-2xl p-6 shadow-2xl animate-fade-in-up">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                          <UserPlus className="w-5 h-5 text-blue-600" /> Thêm thành viên
                      </h3>
                      <button onClick={() => setIsAddMemberModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  <form onSubmit={handleAddMember} className="space-y-4">
                      <input type="text" required value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Họ và tên" />
                      <input type="text" required value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Vai trò (VD: MC, Kỹ thuật)" />
                      <select value={newMemberGroupId} onChange={(e) => setNewMemberGroupId(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 bg-white">
                          <option value="">-- Thuộc nhóm --</option>
                          {groups.map(g => (<option key={g.id} value={g.id}>{g.name}</option>))}
                      </select>
                      <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">Xác nhận</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;
