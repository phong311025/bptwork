
import React, { useState, useRef } from 'react';
import { read, utils } from 'xlsx';
import { Upload, FileSpreadsheet, Plus, Users, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { ProductionRow, Member, Task } from '../types';

interface ProductionScheduleProps {
  members: Member[];
  onAddTasks: (newTasks: Task[]) => void;
}

const ProductionSchedule: React.FC<ProductionScheduleProps> = ({ members, onAddTasks }) => {
  const [scheduleData, setScheduleData] = useState<ProductionRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Xử lý upload Excel
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      
      // Chuyển sang JSON array of arrays để dễ xử lý header phức tạp
      const rawData = utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

      // Tìm dòng chứa header chính (tìm từ khóa "NỘI DUNG" hoặc "CHUYÊN MỤC")
      let headerRowIndex = -1;
      const columnMap: Record<string, number> = {};

      for (let i = 0; i < Math.min(rawData.length, 10); i++) {
         const row = rawData[i];
         row.forEach((cell: any, colIndex: number) => {
             if (typeof cell === 'string') {
                 const text = cell.toUpperCase().trim();
                 if (text.includes('NỘI DUNG')) columnMap['content'] = colIndex;
                 if (text.includes('CHUYÊN MỤC') || text.includes('THỂ LOẠI')) columnMap['category'] = colIndex;
                 if (text.includes('THỜI GIAN') || text.includes('ĐỊA ĐIỂM')) columnMap['timeLoc'] = colIndex;
                 if (text.includes('BTV') || text.includes('MC')) columnMap['mc'] = colIndex;
                 if (text.includes('KĨ THUẬT') || text.includes('KỸ THUẬT')) columnMap['tech'] = colIndex;
                 if (text.includes('TRUYỀN THÔNG')) columnMap['media'] = colIndex;
                 if (text.includes('KỊCH BẢN')) columnMap['script'] = colIndex;
                 if (text.includes('TRẠNG THÁI')) columnMap['status'] = colIndex;
             }
         });
         if (columnMap['content'] !== undefined) {
             headerRowIndex = i;
             break;
         }
      }

      if (headerRowIndex === -1) {
          alert("Không tìm thấy dòng tiêu đề (chứa cột 'NỘI DUNG') trong file Excel.");
          return;
      }

      // Parse dữ liệu từ dòng header + 1
      const parsedRows: ProductionRow[] = [];
      for (let i = headerRowIndex + 1; i < rawData.length; i++) {
          const row = rawData[i];
          if (!row || row.length === 0) continue;
          
          // Chỉ lấy dòng có nội dung
          const content = row[columnMap['content']];
          if (!content) continue;

          parsedRows.push({
              id: `prod-${i}`,
              category: row[columnMap['category']] || '',
              timeLoc: row[columnMap['timeLoc']] || '',
              content: content,
              mc: row[columnMap['mc']] || '',
              tech: row[columnMap['tech']] || '',
              media: row[columnMap['media']] || '',
              script: row[columnMap['script']] || '',
              product: '', // Tùy chọn
              status: row[columnMap['status']] || 'Chưa thực hiện'
          });
      }

      setScheduleData(parsedRows);

    } catch (error) {
      console.error("Lỗi đọc file:", error);
      alert("Đã xảy ra lỗi khi đọc file Excel.");
    }
  };

  // Helper tìm Member ID từ tên (fuzzy match đơn giản)
  const findMemberIdByName = (nameStr: string): string => {
      if (!nameStr) return '';
      // Tách tên, ví dụ "Nguyễn Văn A K62" -> lấy "Nguyễn Văn A" hoặc "Văn A"
      // Simplest: Tìm xem tên member có nằm trong chuỗi excel không
      const matchedMember = members.find(m => nameStr.toLowerCase().includes(m.name.toLowerCase()));
      return matchedMember ? matchedMember.id : '';
  };

  // Tính năng "Phân việc": Convert Production Rows -> Tasks
  const handleAssignTasks = () => {
      setIsProcessing(true);
      const newTasks: Task[] = [];
      let assignedCount = 0;

      scheduleData.forEach(row => {
          // Các vai trò cần phân công
          const roles = [
              { code: 'MC', raw: row.mc, titlePrefix: 'MC/BTV' },
              { code: 'TECH', raw: row.tech, titlePrefix: 'Kĩ thuật' },
              { code: 'MEDIA', raw: row.media, titlePrefix: 'Truyền thông' },
              { code: 'SCRIPT', raw: row.script, titlePrefix: 'Kịch bản' }
          ];

          roles.forEach(role => {
              if (role.raw && typeof role.raw === 'string') {
                  // Xử lý trường hợp 1 ô có nhiều tên (vd: "A K62, B K63")
                  // Tách bằng dấu phẩy hoặc xuống dòng
                  const names = role.raw.split(/[\n,;]+/).map(n => n.trim()).filter(n => n);
                  
                  names.forEach(name => {
                      const memberId = findMemberIdByName(name);
                      
                      // Xác định trạng thái Task dựa trên Status của dòng
                      let taskStatus: any = 'Todo';
                      if (row.status.includes('Đang')) taskStatus = 'In Progress';
                      if (row.status.includes('duyệt')) taskStatus = 'Review';
                      if (row.status.includes('Xong') || row.status.includes('Hoàn thiện')) taskStatus = 'Done';

                      const newTask: Task = {
                          id: `auto-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,
                          title: `[${role.titlePrefix}] ${row.content}`,
                          assigneeId: memberId, // Có thể rỗng nếu không tìm thấy, user sẽ assign thủ công sau
                          status: taskStatus,
                          priority: 'Medium',
                          startDate: new Date().toISOString().split('T')[0],
                          endDate: new Date().toISOString().split('T')[0], // Mặc định hôm nay
                          progress: taskStatus === 'Done' ? 100 : 0,
                          subtasks: [],
                          source: 'ExcelImport'
                      };
                      newTasks.push(newTask);
                      if (memberId) assignedCount++;
                  });
              }
          });
      });

      onAddTasks(newTasks);
      setIsProcessing(false);
      alert(`Đã tạo thành công ${newTasks.length} nhiệm vụ!\nĐã tự động gán ${assignedCount} người dựa trên tên.`);
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* HEADER ACTION BAR */}
      <div className="p-6 border-b border-slate-200 flex justify-between items-end bg-slate-50">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             <FileSpreadsheet className="w-6 h-6 text-blue-600" /> Lịch Sản Xuất (AOF News)
          </h2>
          <p className="text-slate-500 mt-1 text-sm">Upload file Excel lịch sản xuất để xem và tự động phân việc.</p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-100 shadow-sm transition-all"
            >
                <Upload className="w-4 h-4" /> Upload Excel
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".xlsx, .xls" 
                className="hidden" 
            />
            
            {scheduleData.length > 0 && (
                <button 
                    onClick={handleAssignTasks}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all animate-fade-in-up"
                >
                    {isProcessing ? <ArrowRight className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
                    Phân việc Tự động
                </button>
            )}
        </div>
      </div>

      {/* TABLE CONTENT */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-100">
         {scheduleData.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-3xl bg-white/50">
                 <FileSpreadsheet className="w-16 h-16 opacity-20 mb-4" />
                 <p className="font-bold text-lg">Chưa có dữ liệu lịch sản xuất</p>
                 <p className="text-sm">Vui lòng tải lên file Excel theo mẫu AOF News.</p>
             </div>
         ) : (
             <div className="bg-white border border-slate-300 shadow-sm overflow-hidden">
                 {/* Table mimics Excel style */}
                 <table className="w-full text-sm border-collapse">
                     <thead>
                         {/* Blue Header Row */}
                         <tr className="bg-[#4472C4] text-white font-bold text-center uppercase text-xs tracking-wider">
                             <th className="border border-slate-400 p-3 w-24">Chuyên Mục</th>
                             <th className="border border-slate-400 p-3 w-32">Thời Gian/ĐĐ</th>
                             <th className="border border-slate-400 p-3">Nội Dung</th>
                             <th className="border border-slate-400 p-3 w-32">BTV-MC</th>
                             <th className="border border-slate-400 p-3 w-32">Kĩ Thuật</th>
                             <th className="border border-slate-400 p-3 w-32">Truyền Thông</th>
                             <th className="border border-slate-400 p-3 w-24">Trạng Thái</th>
                         </tr>
                     </thead>
                     <tbody>
                         {scheduleData.map((row, idx) => (
                             <tr key={row.id} className="hover:bg-blue-50 transition-colors group">
                                 <td className="border border-slate-300 p-2 text-center font-bold text-slate-600 bg-slate-50">{row.category}</td>
                                 <td className="border border-slate-300 p-2 text-center text-xs text-slate-500">{row.timeLoc}</td>
                                 <td className="border border-slate-300 p-2 font-medium text-slate-800">{row.content}</td>
                                 
                                 {/* Personnel Columns */}
                                 <td className="border border-slate-300 p-2 text-sm">
                                     {row.mc && (
                                         <div className="bg-orange-50 text-orange-700 px-2 py-1 rounded border border-orange-100 text-xs font-semibold">
                                            {row.mc}
                                         </div>
                                     )}
                                 </td>
                                 <td className="border border-slate-300 p-2 text-sm">
                                     {row.tech && (
                                         <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 text-xs font-semibold">
                                            {row.tech}
                                         </div>
                                     )}
                                 </td>
                                 <td className="border border-slate-300 p-2 text-sm">
                                     {row.media && (
                                         <div className="bg-purple-50 text-purple-700 px-2 py-1 rounded border border-purple-100 text-xs font-semibold">
                                            {row.media}
                                         </div>
                                     )}
                                 </td>
                                 
                                 {/* Status Column */}
                                 <td className="border border-slate-300 p-2 text-center">
                                     <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase
                                         ${row.status.includes('Xong') || row.status.includes('Hoàn thiện') ? 'bg-green-100 text-green-700' : 
                                           row.status.includes('đang') || row.status.includes('Đang') ? 'bg-blue-100 text-blue-700' :
                                           row.status.includes('duyệt') ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                         }
                                     `}>
                                         {row.status}
                                     </span>
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
         )}
      </div>
    </div>
  );
};

export default ProductionSchedule;
