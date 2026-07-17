import React, { useState } from 'react';
import { SopItem, SopPriority, SopStatus } from '../types';
import { getDeadlineStatus, getTodayString } from '../utils';
import { 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Filter, 
  X,
  FileSpreadsheet
} from 'lucide-react';

interface SopListProps {
  items: SopItem[];
  onSelectSop: (id: string) => void;
  onAddSop: (sop: Omit<SopItem, 'id' | 'createdAt' | 'updatedAt' | 'fieldVerifications' | 'reviews' | 'revisionHistories'>) => void;
  onDeleteSop: (id: string) => void;
  statusFilter: SopStatus | 'ALL';
  setStatusFilter: (status: SopStatus | 'ALL') => void;
  showApproved: boolean;
  setShowApproved: (show: boolean) => void;
}

export default function SopList({
  items,
  onSelectSop,
  onAddSop,
  onDeleteSop,
  statusFilter,
  setStatusFilter,
  showApproved,
  setShowApproved
}: SopListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 신규 등록 폼 State
  const [sopNumber, setSopNumber] = useState('');
  const [sopName, setSopName] = useState('');
  const [processName, setProcessName] = useState('');
  const [assignee, setAssignee] = useState('');
  const [reviewer, setReviewer] = useState('');
  const [deadline, setDeadline] = useState(getTodayString());
  const [priority, setPriority] = useState<SopPriority>('보통');
  const [status, setStatus] = useState<SopStatus>('현장확인 전');
  const [filePath, setFilePath] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleOpenModal = () => {
    // 폼 초기화
    setSopNumber('');
    setSopName('');
    setProcessName('');
    setAssignee('');
    setReviewer('');
    setDeadline(getTodayString());
    setPriority('보통');
    setStatus('현장확인 전');
    setFilePath('');
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!sopNumber.trim()) newErrors.sopNumber = 'SOP 번호는 필수 입력 항목입니다.';
    if (!sopName.trim()) newErrors.sopName = 'SOP명은 필수 입력 항목입니다.';
    if (!processName.trim()) newErrors.processName = '공정명은 필수 입력 항목입니다.';
    if (!deadline) newErrors.deadline = '완료기한은 필수 입력 항목입니다.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onAddSop({
      sopNumber,
      sopName,
      processName,
      assignee,
      reviewer,
      deadline,
      priority,
      status,
      filePath
    });

    setIsModalOpen(false);
  };

  // 필터링 로직
  const filteredItems = items.filter(item => {
    // 1. 검색어 필터링 (SOP 번호, SOP명)
    const matchesSearch = 
      item.sopNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sopName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.processName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.assignee && item.assignee.toLowerCase().includes(searchTerm.toLowerCase()));

    // 2. 진행상태 필터링
    const matchesStatus = statusFilter === 'ALL' ? true : item.status === statusFilter;

    // 3. 승인 완료 노출 필터링
    // 승인 완료된 것은 기본 목록에서 숨기고, '승인 완료 보기'가 참일 때만 또는 상태 필터가 '승인 완료'일 때만 표시함.
    if (item.status === '승인 완료') {
      return matchesSearch && matchesStatus && (showApproved || statusFilter === '승인 완료');
    }

    return matchesSearch && matchesStatus;
  });

  const getPriorityBadgeClass = (priority: SopPriority) => {
    switch (priority) {
      case '긴급':
        return 'bg-red-100 text-red-800 border-red-200';
      case '높음':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case '보통':
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status: SopStatus) => {
    switch (status) {
      case '현장확인 전':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case '현장확인 완료':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case '초안 작성 중':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case '검토 중':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case '수정 필요':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case '승인 완료':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getDeadlineStyle = (deadlineStr: string, statusStr: SopStatus) => {
    const dStatus = getDeadlineStatus(deadlineStr, statusStr);
    switch (dStatus) {
      case 'COMPLETED':
        return {
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          text: '승인 완료',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        };
      case 'OVERDUE':
        return {
          badge: 'bg-red-100 text-red-800 border-red-200 font-semibold animate-pulse',
          text: `${deadlineStr} (기한초과)`,
          icon: <AlertCircle className="w-3.5 h-3.5 text-red-600" />
        };
      case 'URGENT':
        return {
          badge: 'bg-amber-100 text-amber-800 border-amber-200 font-semibold',
          text: `${deadlineStr} (마감임박)`,
          icon: <Clock className="w-3.5 h-3.5 text-amber-600" />
        };
      default:
        return {
          badge: 'bg-slate-50 text-slate-700 border-slate-200',
          text: deadlineStr,
          icon: null
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs" id="sop-list-view">
      {/* 필터 및 검색 컨트롤 */}
      <div className="p-6 border-b border-slate-100 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
          {/* 검색어 입력 */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              id="sop-search-input"
              type="text"
              placeholder="SOP 번호, SOP명, 공정명, 담당자 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* 진행상태 필터 */}
          <div className="relative min-w-[160px]">
            <Filter className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              id="sop-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as SopStatus | 'ALL')}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
            >
              <option value="ALL">진행상태: 전체</option>
              <option value="현장확인 전">현장확인 전</option>
              <option value="현장확인 완료">현장확인 완료</option>
              <option value="초안 작성 중">초안 작성 중</option>
              <option value="검토 중">검토 중</option>
              <option value="수정 필요">수정 필요</option>
              <option value="승인 완료">승인 완료</option>
            </select>
          </div>
        </div>

        {/* 오른쪽 버튼 및 체크박스 */}
        <div className="flex items-center gap-4 justify-between sm:justify-start">
          {/* 승인 완료 보기 토글 */}
          <label className="inline-flex items-center gap-2 cursor-pointer py-2">
            <input
              id="toggle-show-approved"
              type="checkbox"
              checked={showApproved}
              onChange={(e) => setShowApproved(e.target.checked)}
              className="w-4.5 h-4.5 text-blue-600 bg-slate-50 border-slate-300 rounded-sm focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-sm font-medium text-slate-600 select-none">승인 완료 보기</span>
          </label>

          <button
            id="btn-new-sop"
            onClick={handleOpenModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>SOP 신규 등록</span>
          </button>
        </div>
      </div>

      {/* 목록 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse" id="sop-table">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">SOP 번호</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SOP명 / 공정명</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">담당자 / 검토자</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">완료기한</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">우선순위</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">진행상태</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.length === 0 ? (
              <tr id="empty-sop-row">
                <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FileSpreadsheet className="w-12 h-12 text-slate-300" />
                    <p className="text-sm font-medium">검색 결과 또는 등록된 SOP가 없습니다.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const deadlineInfo = getDeadlineStyle(item.deadline, item.status);
                return (
                  <tr 
                    key={item.id} 
                    className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                    onClick={() => onSelectSop(item.id)}
                    id={`sop-row-${item.id}`}
                  >
                    {/* SOP 번호 */}
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-600 align-middle">
                      {item.sopNumber}
                    </td>
                    
                    {/* SOP명 / 공정명 */}
                    <td className="px-6 py-4 align-middle">
                      <div className="space-y-0.5 max-w-sm">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {item.sopName}
                        </p>
                        <p className="text-xs text-slate-500">{item.processName}</p>
                      </div>
                    </td>

                    {/* 담당자 / 검토자 */}
                    <td className="px-6 py-4 text-sm text-slate-600 align-middle">
                      <div className="space-y-0.5">
                        <p className="font-medium text-slate-800">
                          {item.assignee ? item.assignee : <span className="text-rose-500 text-xs bg-rose-50 px-1.5 py-0.2 rounded font-medium">담당자 없음</span>}
                        </p>
                        <p className="text-xs text-slate-400">검토: {item.reviewer || '미지정'}</p>
                      </div>
                    </td>

                    {/* 완료기한 */}
                    <td className="px-6 py-4 align-middle">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${deadlineInfo.badge}`}>
                        {deadlineInfo.icon}
                        <span>{deadlineInfo.text}</span>
                      </span>
                    </td>

                    {/* 우선순위 */}
                    <td className="px-6 py-4 align-middle">
                      <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-md border ${getPriorityBadgeClass(item.priority)}`}>
                        {item.priority}
                      </span>
                    </td>

                    {/* 진행상태 */}
                    <td className="px-6 py-4 align-middle">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>

                    {/* 작업 버튼들 */}
                    <td className="px-6 py-4 text-right align-middle" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onSelectSop(item.id)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                          title="상세 보기"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`'${item.sopName}'을(를) 삭제하시겠습니까?`)) {
                              onDeleteSop(item.id);
                            }
                          }}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                          title="SOP 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 신규 등록 모달 */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          id="new-sop-modal"
        >
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* 모달 헤더 */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-base font-bold text-slate-900">SOP 신규 등록</h3>
              <button 
                onClick={handleCloseModal}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 모달 폼 */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* SOP 번호 (필수) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                    SOP 번호 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="예: SOP-QA-101"
                    value={sopNumber}
                    onChange={(e) => setSopNumber(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 transition-all ${
                      errors.sopNumber 
                        ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                  {errors.sopNumber && <p className="text-xs text-red-500">{errors.sopNumber}</p>}
                </div>

                {/* 공정명 (필수) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                    공정명 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="예: 품질보증 공정, 포장 공정"
                    value={processName}
                    onChange={(e) => setProcessName(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 transition-all ${
                      errors.processName 
                        ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                  {errors.processName && <p className="text-xs text-red-500">{errors.processName}</p>}
                </div>
              </div>

              {/* SOP명 (필수) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                  SOP명 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="예: 완제품 출하 검사 절차서"
                  value={sopName}
                  onChange={(e) => setSopName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 transition-all ${
                    errors.sopName 
                      ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                      : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                  }`}
                />
                {errors.sopName && <p className="text-xs text-red-500">{errors.sopName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 담당자 */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">개정 담당자</label>
                  <input
                    type="text"
                    placeholder="예: 홍길동 사원"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* 검토자 */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">검토 담당자</label>
                  <input
                    type="text"
                    placeholder="예: 김검토 팀장"
                    value={reviewer}
                    onChange={(e) => setReviewer(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* 완료기한 (필수) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                    완료기한 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 transition-all ${
                      errors.deadline 
                        ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                  {errors.deadline && <p className="text-xs text-red-500">{errors.deadline}</p>}
                </div>

                {/* 우선순위 */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">우선순위</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as SopPriority)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="보통">보통</option>
                    <option value="높음">높음</option>
                    <option value="긴급">긴급</option>
                  </select>
                </div>

                {/* 진행상태 */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">진행상태</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SopStatus)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="현장확인 전">1. 현장확인 전</option>
                    <option value="현장확인 완료">2. 현장확인 완료</option>
                    <option value="초안 작성 중">3. 초안 작성 중</option>
                    <option value="검토 중">4. 검토 중</option>
                    <option value="수정 필요">5. 수정 필요</option>
                    <option value="승인 완료">6. 승인 완료</option>
                  </select>
                </div>
              </div>

              {/* 워드 파일 경로 */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">워드 파일 경로</label>
                <input
                  type="text"
                  placeholder="예: D:\SOP\QA\SOP-QA-101_출하검사_v2.0.docx"
                  value={filePath}
                  onChange={(e) => setFilePath(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
                />
              </div>

              {/* 모달 푸터 */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-xl transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
