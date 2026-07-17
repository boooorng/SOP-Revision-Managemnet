import React, { useState, useEffect, useRef } from 'react';
import { SopItem, SopStatus } from './types';
import { loadSopData, saveSopData, getTodayString } from './utils';
import SopDashboard from './components/SopDashboard';
import SopList from './components/SopList';
import SopDetail from './components/SopDetail';
import { 
  FileText, 
  LayoutDashboard, 
  ListTodo, 
  Download, 
  Upload, 
  Database,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';

export default function App() {
  const [items, setItems] = useState<SopItem[]>([]);
  const [activeView, setActiveView] = useState<'dashboard' | 'list' | 'detail'>('dashboard');
  const [selectedSopId, setSelectedSopId] = useState<string | null>(null);

  // 대시보드와 목록 탭에서 공유할 필터 상태
  const [statusFilter, setStatusFilter] = useState<SopStatus | 'ALL'>('ALL');
  const [showApproved, setShowApproved] = useState<boolean>(false);

  // 알림 토스트 상태
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 초기 데이터 불러오기
  useEffect(() => {
    const data = loadSopData();
    setItems(data);
  }, []);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // SOP 추가
  const handleAddSop = (newSopFields: Omit<SopItem, 'id' | 'createdAt' | 'updatedAt' | 'fieldVerifications' | 'reviews' | 'revisionHistories'>) => {
    const timestamp = new Date().toISOString();
    const newSop: SopItem = {
      ...newSopFields,
      id: `sop-${Date.now()}`,
      createdAt: timestamp,
      updatedAt: timestamp,
      fieldVerifications: [],
      reviews: [],
      revisionHistories: []
    };

    const updated = [newSop, ...items];
    setItems(updated);
    saveSopData(updated);
    showToast(`'${newSop.sopName}'이(가) 신규 등록되었습니다.`, 'success');
  };

  // SOP 업데이트 (상세 정보 수정, 검토의견 조치, 이력 관리 공용)
  const handleUpdateSop = (updatedSop: SopItem) => {
    const updated = items.map(item => item.id === updatedSop.id ? updatedSop : item);
    setItems(updated);
    saveSopData(updated);
    showToast('SOP 정보가 업데이트되었습니다.', 'success');
  };

  // SOP 삭제
  const handleDeleteSop = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    setItems(updated);
    saveSopData(updated);
    showToast('SOP가 정상 삭제되었습니다.', 'info');
    
    if (selectedSopId === id) {
      setSelectedSopId(null);
      setActiveView('list');
    }
  };

  // 상세 보기 선택
  const handleSelectSop = (id: string) => {
    setSelectedSopId(id);
    setActiveView('detail');
  };

  // 데이터 전체 백업 다운로드 (JSON)
  const handleBackupExport = () => {
    try {
      const dataStr = JSON.stringify(items, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const today = getTodayString().replace(/-/g, '');
      const exportFileDefaultName = `SOP_개정관리_백업_${today}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      showToast('데이터 백업 파일이 다운로드되었습니다.', 'success');
    } catch (e) {
      console.error(e);
      showToast('백업 파일 생성에 실패했습니다.', 'error');
    }
  };

  // 데이터 백업 파일 불러오기 (JSON)
  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    
    if (!files || files.length === 0) return;
    
    fileReader.onload = (event) => {
      try {
        const fileContent = event.target?.result as string;
        const parsedData = JSON.parse(fileContent);
        
        // 간단한 데이터 구조 유효성 검사
        if (!Array.isArray(parsedData)) {
          throw new Error('백업 데이터 파일 형식이 올바르지 않습니다. (배열이 아님)');
        }
        
        if (parsedData.length > 0) {
          const sample = parsedData[0];
          const hasRequiredKeys = 
            'sopNumber' in sample && 
            'sopName' in sample && 
            'processName' in sample && 
            'deadline' in sample;
            
          if (!hasRequiredKeys) {
            throw new Error('필수 정보(SOP 번호, SOP명, 공정명, 완료기한 등)가 유실되었거나 올바르지 않은 JSON 백업 파일입니다.');
          }
        }
        
        // 정규 구조 복구 (누락된 하위 필드 기본값 바인딩)
        const sanitizedData: SopItem[] = parsedData.map((item: any) => ({
          id: item.id || `sop-${Math.random().toString(36).substr(2, 9)}`,
          sopNumber: item.sopNumber || '미지정',
          sopName: item.sopName || '미지정',
          processName: item.processName || '미지정',
          assignee: item.assignee || '',
          reviewer: item.reviewer || '',
          deadline: item.deadline || getTodayString(),
          priority: item.priority || '보통',
          status: item.status || '현장확인 전',
          filePath: item.filePath || '',
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString(),
          fieldVerifications: Array.isArray(item.fieldVerifications) ? item.fieldVerifications : [],
          reviews: Array.isArray(item.reviews) ? item.reviews : [],
          revisionHistories: Array.isArray(item.revisionHistories) ? item.revisionHistories : []
        }));
        
        setItems(sanitizedData);
        saveSopData(sanitizedData);
        showToast(`성공적으로 ${sanitizedData.length}건의 SOP 데이터를 복원했습니다.`, 'success');
        
        // 입력값 초기화 및 화면 리프레시
        if (fileInputRef.current) fileInputRef.current.value = '';
        setActiveView('dashboard');
      } catch (err: any) {
        showToast(err.message || '백업 파일 복원에 실패했습니다. JSON 형식을 확인하세요.', 'error');
      }
    };
    
    fileReader.readAsText(files[0]);
  };

  const selectedSopItem = items.find(item => item.id === selectedSopId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* 글로벌 헤더 및 네비게이션 */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40" id="main-app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* 로고 영역 */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <FileText className="w-5.5 h-5.5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none sm:text-base">SOP 개정관리</h1>
                <p className="text-[10px] text-slate-500 font-medium mt-1">SOP Revision Management</p>
              </div>
            </div>

            {/* 네비게이션 탭 */}
            <nav className="flex space-x-1 bg-slate-100/80 p-1 rounded-xl shrink-0" id="header-nav-tabs">
              <button
                id="btn-nav-dashboard"
                onClick={() => {
                  setActiveView('dashboard');
                  setSelectedSopId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeView === 'dashboard'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">대시보드</span>
              </button>
              
              <button
                id="btn-nav-list"
                onClick={() => {
                  setActiveView('list');
                  setSelectedSopId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeView === 'list'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ListTodo className="w-4 h-4" />
                <span className="hidden sm:inline">SOP 목록</span>
              </button>
            </nav>

            {/* 데이터 관리 (백업 / 복원) */}
            <div className="flex items-center gap-2" id="backup-restore-group">
              <button
                id="btn-backup-export"
                onClick={handleBackupExport}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium text-xs rounded-xl transition-colors"
                title="데이터 백업 파일 저장"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden md:inline">백업 저장</span>
              </button>

              <label 
                htmlFor="backup-file-input"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium text-xs rounded-xl transition-colors cursor-pointer"
                title="백업 파일 불러오기"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden md:inline">백업 복원</span>
                <input
                  id="backup-file-input"
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleBackupImport}
                  className="hidden"
                />
              </label>
            </div>

          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 영역 */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' && (
          <SopDashboard
            items={items}
            onSelectSop={handleSelectSop}
            onNavigateToTab={setActiveView}
            onSetStatusFilter={setStatusFilter}
            onSetShowApproved={setShowApproved}
          />
        )}

        {activeView === 'list' && (
          <SopList
            items={items}
            onSelectSop={handleSelectSop}
            onAddSop={handleAddSop}
            onDeleteSop={handleDeleteSop}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            showApproved={showApproved}
            setShowApproved={setShowApproved}
          />
        )}

        {activeView === 'detail' && selectedSopItem && (
          <SopDetail
            item={selectedSopItem}
            onBack={() => setActiveView('list')}
            onUpdateSop={handleUpdateSop}
          />
        )}
      </main>

      {/* 글로벌 푸터 */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 SOP 개정관리 웹앱. All rights reserved.</span>
          <div className="flex gap-4 items-center">
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 text-[11px] text-slate-500">
              <Database className="w-3.5 h-3.5" />
              <span>브라우저 로컬 저장소 연동 중 (안전한 개인 오프라인 백업 지원)</span>
            </span>
          </div>
        </div>
      </footer>

      {/* 알림 토스트 UI */}
      {toastMessage && (
        <div 
          id="global-toast-message"
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200 ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
              : toastMessage.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-100'
              : 'bg-blue-50 text-blue-850 border-blue-100'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
          ) : toastMessage.type === 'error' ? (
            <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
          ) : (
            <HelpCircle className="w-4.5 h-4.5 text-blue-500 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  );
}
