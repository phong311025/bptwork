
import React, { useState, useRef } from 'react';
import { Member } from '../types';
import { FileSpreadsheet, AlertCircle, Check, Save, Download, FileUp, Keyboard, FileType, Dices } from 'lucide-react';
import { read, utils } from 'xlsx';

interface DataImportProps {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  onGenerateRandom?: () => void;
}

const DataImport: React.FC<DataImportProps> = ({ members, setMembers, onGenerateRandom }) => {
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [step, setStep] = useState<'input' | 'preview'>('input');
  const [inputType, setInputType] = useState<'file' | 'text'>('file');
  const [textInput, setTextInput] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = async (file: File) => {
    try {
        const data = await file.arrayBuffer();
        const workbook = read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
            alert("File Excel không có dữ liệu!");
            return;
        }

        const parsed = jsonData.map((row: any) => {
            const name = row['Tên'] || row['Họ và tên'] || row['Name'];
            const rawMorning = row['Học sáng'] || row['Sáng'] || row['Bận sáng'];
            const rawAfternoon = row['Học chiều'] || row['Chiều'] || row['Bận chiều'];
            const note = row['Lý do khác'] || row['Ghi chú'] || row['Lý do'] || '';

            return {
                name: name,
                busyMorning: !!rawMorning, 
                busyAfternoon: !!rawAfternoon,
                note: note
            };
        }).filter(row => row.name);

        setPreviewData(parsed);
        setStep('preview');
    } catch (error) {
        alert("Lỗi đọc file Excel.");
    }
  };

  const handleTextParse = () => {
     if (!textInput.trim()) return;
     const rows = textInput.trim().split(/\r?\n/);
     const parsed = rows.map(row => {
        let cols = row.split(/\t/);
        if (cols.length === 1) cols = row.split('|');
        const name = cols[0]?.trim();
        const schedule = cols[1]?.trim().toLowerCase() || '';
        const note = cols[2]?.trim() || '';
        if (!name) return null;
        const busyMorning = schedule.includes('sáng') || schedule.includes('cả ngày') || schedule.includes('full');
        const busyAfternoon = schedule.includes('chiều') || schedule.includes('cả ngày') || schedule.includes('full');
        return { name, busyMorning, busyAfternoon, note };
     }).filter(item => item !== null);

     setPreviewData(parsed);
     setStep('preview');
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => { setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleImport = () => {
    const updatedMembers = [...members];
    previewData.forEach(row => {
      const existingIndex = updatedMembers.findIndex(m => m.name.toLowerCase() === row.name.toLowerCase());
      if (existingIndex >= 0) {
        updatedMembers[existingIndex] = { ...updatedMembers[existingIndex], busyMorning: row.busyMorning, busyAfternoon: row.busyAfternoon, availabilityNote: row.note };
      } else {
        updatedMembers.push({
          id: `m-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: row.name,
          role: 'Thành viên mới',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(row.name)}&background=random`,
          groupId: '',
          efficiencyScore: 50,
          disciplineRate: 100,
          tasksCompleted: 0,
          workload: 0,
          skills: [],
          busyMorning: row.busyMorning,
          busyAfternoon: row.busyAfternoon,
          availabilityNote: row.note
        });
      }
    });

    setMembers(updatedMembers);
    setStep('input');
    setPreviewData([]);
    setTextInput('');
    alert(`Đã nhập ${previewData.length} thành viên!`);
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Dữ liệu nguồn</h2>
          <p className="text-slate-500 mt-1">Cập nhật lịch học và trạng thái nhân sự.</p>
        </div>
        {onGenerateRandom && (
            <button 
                onClick={onGenerateRandom}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
                <Dices className="w-4 h-4" /> Tạo dữ liệu mẫu
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
           <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
              <button onClick={() => setInputType('file')} className={`flex-1 py-2 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${inputType === 'file' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}><FileType className="w-4 h-4" /> Upload Excel</button>
              <button onClick={() => setInputType('text')} className={`flex-1 py-2 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${inputType === 'text' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}><Keyboard className="w-4 h-4" /> Nhập Văn Bản</button>
           </div>
           
           {inputType === 'file' ? (
             <div className={`flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer relative ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}>
                  <input type="file" accept=".xlsx, .xls" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                  <div className="bg-blue-100 p-4 rounded-full mb-4"><FileUp className="w-8 h-8 text-blue-600" /></div>
                  <p className="font-bold text-slate-700">Kéo thả file Excel</p>
             </div>
           ) : (
             <>
               <textarea className="flex-1 w-full p-4 bg-slate-50 border border-slate-300 rounded-xl font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none whitespace-pre" placeholder={`Tên\tLịch học\tGhi chú`} value={textInput} onChange={(e) => setTextInput(e.target.value)}></textarea>
               <div className="mt-4 flex justify-end"><button onClick={handleTextParse} disabled={!textInput.trim()} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"><FileSpreadsheet className="w-4 h-4" /> Phân tích</button></div>
             </>
           )}
        </div>

        <div className="flex flex-col h-[600px] gap-6">
           {step === 'preview' ? (
             <div className="bg-white p-6 rounded-2xl border border-blue-200 shadow-lg flex-1 flex flex-col animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2"><Check className="w-5 h-5 text-blue-600" /> Xem trước ({previewData.length} dòng)</h3>
                <div className="flex-1 overflow-auto border border-slate-200 rounded-lg"><table className="w-full text-sm text-left"><thead className="text-xs text-slate-500 uppercase bg-slate-50"><tr><th className="px-4 py-2">Tên</th><th className="px-4 py-2 text-center">Sáng</th><th className="px-4 py-2 text-center">Chiều</th></tr></thead><tbody>{previewData.map((row, idx) => (<tr key={idx} className="border-b border-slate-100"><td className="px-4 py-2 font-medium">{row.name}</td><td className="px-4 py-2 text-center">{row.busyMorning ? 'Bận' : '-'}</td><td className="px-4 py-2 text-center">{row.busyAfternoon ? 'Bận' : '-'}</td></tr>))}</tbody></table></div>
                <div className="mt-4 flex gap-3 justify-end"><button onClick={() => setStep('input')} className="px-4 py-2 text-slate-500">Hủy</button><button onClick={handleImport} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Xác nhận</button></div>
             </div>
           ) : (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-slate-800 mb-4">Nhân sự hiện tại ({members.length})</h3>
                  <div className="flex-1 overflow-auto"><table className="w-full text-sm text-left"><tbody>{members.map(m => (<tr key={m.id} className="border-b border-slate-100"><td className="px-4 py-2 font-medium">{m.name}</td><td className="px-4 py-2 text-slate-500 text-xs">{m.role}</td></tr>))}</tbody></table></div>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default DataImport;
