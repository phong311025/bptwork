
export type Status = 'Todo' | 'In Progress' | 'Review' | 'Done';
export type Priority = 'High' | 'Medium' | 'Low';

export interface Group {
  id: string;
  name: string;
  description: string;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  avatar: string;
  groupId: string; // Link to Group
  efficiencyScore: number; // 0-100
  disciplineRate: number; // 0-100
  tasksCompleted: number;
  workload: number; // 0-100% capacity
  skills: string[];
  // New Availability Fields
  busyMorning?: boolean; // True nếu bận học sáng
  busyAfternoon?: boolean; // True nếu bận học chiều
  availabilityNote?: string; // Lý do khác
}

export interface Task {
  id: string;
  title: string;
  assigneeId: string;
  status: Status;
  priority: Priority;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  progress: number; // 0-100
  subtasks: { id: string; title: string; done: boolean }[];
  source?: 'Manual' | 'ExcelImport'; // Track origin
}

export interface Meeting {
  id: string;
  title: string;
  time: string;
  attendees: string[]; // member IDs
  type: 'Standup' | 'Review' | 'Client';
}

// Interface mới cho dòng lịch sản xuất từ Excel
export interface ProductionRow {
  id: string;
  category: string; // Chuyên mục
  timeLoc: string; // Thời gian/Địa điểm
  content: string; // Nội dung
  mc: string; // BTV-MC
  tech: string; // Kĩ thuật
  media: string; // Truyền thông
  script: string; // Kịch bản
  product: string; // Sản phẩm
  status: string; // Trạng thái text (Đang dựng, chờ duyệt...)
}

export interface AppState {
  currentTab: 'dashboard' | 'kanban' | 'members' | 'data' | 'production';
  groups: Group[];
  members: Member[];
  tasks: Task[];
  meetings: Meeting[];
  selectedMemberId?: string;
}
