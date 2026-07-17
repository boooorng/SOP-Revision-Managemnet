import React, { useState } from 'react';
import { SopItem, SopPriority, SopStatus, FieldVerification, SopReview, RevisionHistory } from '../types';
import { getDeadlineStatus, getTodayString } from '../utils';
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Calendar, 
  User, 
  FileText, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Edit3, 
  Eye, 
  Save, 
  MessageSquare, 
  History, 
  CheckSquare 
} from 'lucide-react';

interface SopDetailProps {
  item: SopItem;
  onBack: () => void;
  onUpdateSop: (updatedItem: SopItem) => void;
}

type TabType = 'verification' | 'review' | 'history';

export default function SopDetail({ item, onBack, onUpdateSop }: SopDetailProps) {
  const [activeTab, setActiveTab] = useState<TabType>('verification');
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [copied, setCopied] = useState(false);

  // 기본 정보 수정용 State
  const [sopNumber, setSopNumber] = useState(item.sopNumber);
  const [sopName, setSopName] = useState(item.sopName);
  const [processName, setProcessName] = useState(item.processName);
  const [assignee, setAssignee] = useState(item.assignee);
  const [reviewer, setReviewer] = useState(item.reviewer);
  const [deadline, setDeadline] = useState(item.deadline);
  const [priority, setPriority] = useState<SopPriority>(item.priority);
  const [status, setStatus] = useState<SopStatus>(item.status);
  const [filePath, setFilePath] = useState(item.filePath);
  const [infoErrors, setInfoErrors] = useState<Record<string, string>>({});

  // 신규 기록 입력용 State
  // 1. 현장확인
  const [fvDate, setFvDate] = useState(getTodayString());
  const [fvVerifier, setFvVerifier] = useState('');
  const [fvMemo, setFvMemo] = useState('');
  // 2. 검토의견
  const [revDate, setRevDate] = useState(getTodayString());
  const [revReviewer, setRevReviewer] = useState('');
  const [revComment, setRevComment] = useState('');
  // 3. 수정이력
  const [rhDate, setRhDate] = useState(getTodayString());
  const [rhModifier, setRhModifier] = useState('');
  const [rhBeforeContent, setRhBeforeContent] = useState('');
  const [rhAfterContent, setRhAfterContent] = useState('');
  const [rhReason, setRhReason] = useState('');

  // 검토의견 조치 등록용 임시 State
  const [resolvingReviewId, setResolvingReviewId] = useState<string | null>(null);
  const [actionContentText, setActionContentText] = useState('');

  // 복사 기능
  const handleCopyPath = () => {
    if (!item.filePath) return;
    navigator.clipboard.writeText(item.filePath);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 기본 정보 수정 활성화
  const handleStartEdit = () => {
    setSopNumber(item.sopNumber);
    setSopName(item.sopName);
    setProcessName(item.processName);
    setAssignee(item.assignee);
    setReviewer(item.reviewer);
    setDeadline(item.deadline);
    setPriority(item.priority);
    setStatus(item.status);
    setFilePath(item.filePath);
    setInfoErrors({});
    setIsEditingInfo(true);
  };

  // 기본 정보 저장
  const handleSaveInfo = () => {
    const newErrors: Record<string, string> = {};
    if (!sopNumber.trim()) newErrors.sopNumber = 'SOP 번호는 필수입니다.';
    if (!sopName.trim()) newErrors.sopName = 'SOP명은 필수입니다.';
    if (!processName.trim()) newErrors.processName = '공정명은 필수입니다.';
    if (!deadline) newErrors.deadline = '완료기한은 필수입니다.';

    if (Object.keys(newErrors).length > 0) {
      setInfoErrors(newErrors);
      return;
    }

    const updated: SopItem = {
      ...item,
      sopNumber,
      sopName,
      processName,
      assignee,
      reviewer,
      deadline,
      priority,
      status,
      filePath,
      updatedAt: new Date().toISOString()
    };

    onUpdateSop(updated);
    setIsEditingInfo(false);
  };

  // 진행 상태 즉시 변경
  const handleQuickStatusChange = (newStatus: SopStatus) => {
    const updated: SopItem = {
      ...item,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    onUpdateSop(updated);
    // 수정 모드 상태인 경우 해당 동기화
    if (isEditingInfo) {
      setStatus(newStatus);
    }
  };

  // 현장 확인사항 등록
  const handleAddFieldVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fvMemo.trim()) return;

    const newFv: FieldVerification = {
      id: `fv-${Date.now()}`,
      date: fvDate,
      verifier: fvVerifier.trim() || '미상',
      memo: fvMemo.trim()
    };

    const updated: SopItem = {
      ...item,
      fieldVerifications: [newFv, ...item.fieldVerifications], // 최신순
      updatedAt: new Date().toISOString()
    };

    onUpdateSop(updated);
    setFvMemo('');
    setFvVerifier('');
  };

  // 현장 확인사항 삭제
  const handleDeleteFieldVerification = (id: string) => {
    if (!confirm('해당 현장 확인사항을 삭제하시겠습니까?')) return;
    const updated: SopItem = {
      ...item,
      fieldVerifications: item.fieldVerifications.filter(fv => fv.id !== id),
      updatedAt: new Date().toISOString()
    };
    onUpdateSop(updated);
  };

  // 검토의견 등록
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;

    const newReview: SopReview = {
      id: `rev-${Date.now()}`,
      date: revDate,
      reviewer: revReviewer.trim() || '미상',
      comment: revComment.trim(),
      actionStatus: '미조치',
      actionContent: ''
    };

    const updated: SopItem = {
      ...item,
      reviews: [newReview, ...item.reviews], // 최신순
      updatedAt: new Date().toISOString()
    };

    onUpdateSop(updated);
    setRevComment('');
    setRevReviewer('');
  };

  // 검토의견 삭제
  const handleDeleteReview = (id: string) => {
    if (!confirm('해당 검토의견을 삭제하시겠습니까?')) return;
    const updated: SopItem = {
      ...item,
      reviews: item.reviews.filter(rev => rev.id !== id),
      updatedAt: new Date().toISOString()
    };
    onUpdateSop(updated);
  };

  // 검토의견 조치 완료 모달 열기
  const handleStartResolveReview = (id: string) => {
    setResolvingReviewId(id);
    setActionContentText('');
  };

  // 검토의견 조치 처리 완료
  const handleResolveReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingReviewId || !actionContentText.trim()) return;

    const updatedReviews = item.reviews.map(rev => {
      if (rev.id === resolvingReviewId) {
        return {
          ...rev,
          actionStatus: '조치 완료' as const,
          actionContent: actionContentText.trim()
        };
      }
      return rev;
    });

    const updated: SopItem = {
      ...item,
      reviews: updatedReviews,
      updatedAt: new Date().toISOString()
    };

    onUpdateSop(updated);
    setResolvingReviewId(null);
    setActionContentText('');
  };

  // 검토의견 조치 상태를 미조치로 되돌리기
  const handleRevertReviewStatus = (id: string) => {
    if (!confirm('이 조치사항을 다시 미조치 상태로 변경하시겠습니까?')) return;
    const updatedReviews = item.reviews.map(rev => {
      if (rev.id === id) {
        return {
          ...rev,
          actionStatus: '미조치' as const,
          actionContent: ''
        };
      }
      return rev;
    });

    const updated: SopItem = {
      ...item,
      reviews: updatedReviews,
      updatedAt: new Date().toISOString()
    };
    onUpdateSop(updated);
  };

  // 수정이력 등록
  const handleAddRevisionHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rhBeforeContent.trim() || !rhAfterContent.trim() || !rhReason.trim()) return;

    const newHistory: RevisionHistory = {
      id: `rh-${Date.now()}`,
      date: rhDate,
      modifier: rhModifier.trim() || '미상',
      beforeContent: rhBeforeContent.trim(),
      afterContent: rhAfterContent.trim(),
      reason: rhReason.trim()
    };

    const updated: SopItem = {
      ...item,
      revisionHistories: [newHistory, ...item.revisionHistories], // 최신순
      updatedAt: new Date().toISOString()
    };

    onUpdateSop(updated);
    setRhBeforeContent('');
    setRhAfterContent('');
    setRhReason('');
    setRhModifier('');
  };

  // 수정이력 삭제
  const handleDeleteRevisionHistory = (id: string) => {
    if (!confirm('해당 수정이력을 삭제하시겠습니까?')) return;
    const updated: SopItem = {
      ...item,
      revisionHistories: item.revisionHistories.filter(rh => rh.id !== id),
      updatedAt: new Date().toISOString()
    };
    onUpdateSop(updated);
  };

  // 기한 상태 표시를 위한 유틸 매핑
  const deadlineStatus = getDeadlineStatus(item.deadline, item.status);
  const getDeadlineBanner = () => {
    if (item.status === '승인 완료') {
      return (
        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>승인 완료되었습니다. 개정이 정상 완료되었습니다.</span>
        </div>
      );
    }
    if (deadlineStatus === 'OVERDUE') {
      return (
        <div className="flex items-center gap-2 px-3 py-2 bg-rose-50 text-rose-800 rounded-xl border border-rose-100 text-xs font-semibold animate-pulse">
          <AlertCircle className="w-4 h-4 text-rose-500" />
          <span>기한이 지났습니다! 신속히 완료 처리가 필요합니다.</span>
        </div>
      );
    }
    if (deadlineStatus === 'URGENT') {
      return (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 text-amber-800 rounded-xl border border-amber-100 text-xs font-semibold">
          <Clock className="w-4 h-4 text-amber-500" />
          <span>완료 기한이 3일 이내입니다. 신속히 작업을 추진하세요.</span>
        </div>
      );
    }
    return null;
  };

  const statuses: SopStatus[] = [
    '현장확인 전',
    '현장확인 완료',
    '초안 작성 중',
    '검토 중',
    '수정 필요',
    '승인 완료'
  ];

  return (
    <div className="space-y-6" id="sop-detail-view">
      {/* 1. 상단 컨트롤 바 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          id="btn-back-to-list"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-colors shadow-xs w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>SOP 목록으로</span>
        </button>

        {/* 신속 상태 전환 게이지 */}
        <div className="bg-slate-50 border border-slate-200 p-1.5 rounded-2xl flex flex-wrap gap-1 items-center" id="quick-status-selector">
          <span className="text-xs font-bold text-slate-500 px-2.5">신속 진행 단계 변경:</span>
          {statuses.map(s => {
            const isCurrent = item.status === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleQuickStatusChange(s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  isCurrent 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-transparent text-slate-600 hover:bg-slate-150'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {getDeadlineBanner()}

      {/* 2. 대형 분할 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 좌측 패널 (기본정보 조회 및 수정) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs h-fit space-y-6" id="left-info-panel">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-500" />
              <span>SOP 기본 정보</span>
            </h3>
            {!isEditingInfo ? (
              <button
                id="btn-edit-info"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium text-xs rounded-xl transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>수정하기</span>
              </button>
            ) : (
              <div className="flex gap-1.5">
                <button
                  id="btn-cancel-edit-info"
                  onClick={() => setIsEditingInfo(false)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium rounded-xl transition-colors"
                >
                  취소
                </button>
                <button
                  id="btn-save-info"
                  onClick={handleSaveInfo}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-xl transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>저장</span>
                </button>
              </div>
            )}
          </div>

          {!isEditingInfo ? (
            /* 뷰 모드 */
            <div className="space-y-4 text-sm" id="info-view-mode">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">SOP 식별번호</span>
                  <span className="font-mono font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded text-xs inline-block">
                    {item.sopNumber}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">적용 공정</span>
                  <span className="font-semibold text-slate-800">{item.processName}</span>
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-50">
                <span className="text-xs font-bold text-slate-400 block">SOP명</span>
                <span className="font-bold text-slate-900 text-base block">{item.sopName}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1 border-t border-slate-50">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">개정 담당자</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-slate-400" />
                    {item.assignee ? item.assignee : <span className="text-rose-500 font-medium text-xs bg-rose-50 px-1.5 py-0.2 rounded">담당자 미지정</span>}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">검토 담당자</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-slate-400" />
                    {item.reviewer || '미지정'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1 border-t border-slate-50">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">완료기한</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {item.deadline}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 block">우선순위 / 상태</span>
                  <div className="flex gap-1.5 mt-0.5">
                    <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 text-xs font-medium rounded-md border border-slate-200">
                      {item.priority}
                    </span>
                    <span className="px-1.5 py-0.2 bg-blue-50 text-blue-800 text-xs font-semibold rounded-md border border-blue-100">
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-slate-150">
                <span className="text-xs font-bold text-slate-400 block">워드 파일 경로</span>
                {item.filePath ? (
                  <div className="flex gap-2 items-center">
                    <code className="bg-slate-50 px-3 py-2 border border-slate-100 text-xs text-slate-700 rounded-xl font-mono break-all flex-1 select-all">
                      {item.filePath}
                    </code>
                    <button
                      id="btn-copy-filepath"
                      onClick={handleCopyPath}
                      className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 transition-colors shrink-0"
                      title="경로 복사"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ) : (
                  <span className="text-slate-400 italic text-xs block">입력된 파일 경로가 없습니다.</span>
                )}
                {copied && <span className="text-[10px] font-bold text-emerald-600 block mt-1">✓ 경로가 클립보드에 복사되었습니다!</span>}
              </div>
            </div>
          ) : (
            /* 수정 모드 */
            <div className="space-y-4" id="info-edit-mode">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">SOP 번호 *</label>
                  <input
                    type="text"
                    value={sopNumber}
                    onChange={(e) => setSopNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20"
                  />
                  {infoErrors.sopNumber && <span className="text-[10px] text-red-500">{infoErrors.sopNumber}</span>}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">공정명 *</label>
                  <input
                    type="text"
                    value={processName}
                    onChange={(e) => setProcessName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                  {infoErrors.processName && <span className="text-[10px] text-red-500">{infoErrors.processName}</span>}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">SOP명 *</label>
                <input
                  type="text"
                  value={sopName}
                  onChange={(e) => setSopName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                />
                {infoErrors.sopName && <span className="text-[10px] text-red-500">{infoErrors.sopName}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">담당자</label>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">검토자</label>
                  <input
                    type="text"
                    value={reviewer}
                    onChange={(e) => setReviewer(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">완료기한 *</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                  {infoErrors.deadline && <span className="text-[10px] text-red-500">{infoErrors.deadline}</span>}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">우선순위</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as SopPriority)}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    <option value="보통">보통</option>
                    <option value="높음">높음</option>
                    <option value="긴급">긴급</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">진행상태</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SopStatus)}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    <option value="현장확인 전">현장확인 전</option>
                    <option value="현장확인 완료">현장확인 완료</option>
                    <option value="초안 작성 중">초안 작성 중</option>
                    <option value="검토 중">검토 중</option>
                    <option value="수정 필요">수정 필요</option>
                    <option value="승인 완료">승인 완료</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">워드 파일 경로</label>
                <input
                  type="text"
                  value={filePath}
                  onChange={(e) => setFilePath(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono"
                  placeholder="D:\SOP\..."
                />
              </div>
            </div>
          )}
        </div>

        {/* 우측 패널 (현장 확인사항, 검토의견, 수정이력 관리 - 탭 인터페이스) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6 flex flex-col h-[640px]" id="right-tabs-panel">
          {/* 탭 헤더 */}
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab('verification')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all shrink-0 ${
                activeTab === 'verification'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>현장 확인사항 ({item.fieldVerifications.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('review')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all shrink-0 ${
                activeTab === 'review'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>검토의견 ({item.reviews.length})</span>
              {item.reviews.some(r => r.actionStatus === '미조치') && (
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all shrink-0 ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <History className="w-4 h-4" />
              <span>수정이력 ({item.revisionHistories.length})</span>
            </button>
          </div>

          {/* 탭 본문 내용 (스크롤 가능한 콘텐츠 구역) */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-4 custom-scrollbar">
            
            {/* 1. 현장 확인사항 탭 */}
            {activeTab === 'verification' && (
              <div className="space-y-6" id="tab-verification-content">
                {/* 등록 폼 */}
                <form onSubmit={handleAddFieldVerification} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-3">
                  <p className="text-xs font-bold text-slate-800">현장 확인사항 등록</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">현장 확인일</span>
                      <input
                        type="date"
                        value={fvDate}
                        onChange={(e) => setFvDate(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">확인자</span>
                      <input
                        type="text"
                        placeholder="예: 최과장"
                        value={fvVerifier}
                        onChange={(e) => setFvVerifier(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400">현장 확인 메모 *</span>
                    <textarea
                      placeholder="현장 실사 의견, 요구사항 등을 기록하세요."
                      rows={2}
                      value={fvMemo}
                      onChange={(e) => setFvMemo(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs resize-none focus:outline-hidden"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!fvMemo.trim()}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>메모 등록</span>
                    </button>
                  </div>
                </form>

                {/* 목록 */}
                <div className="space-y-3">
                  {item.fieldVerifications.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs">
                      등록된 현장 확인사항이 없습니다.
                    </div>
                  ) : (
                    item.fieldVerifications.map(fv => (
                      <div key={fv.id} className="p-4 border border-slate-100 rounded-xl relative hover:border-slate-200 transition-colors bg-white shadow-3xs group/item">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{fv.date}</span>
                            <span className="font-bold text-slate-700">{fv.verifier}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteFieldVerification(fv.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded-md transition-colors opacity-0 group-hover/item:opacity-100"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{fv.memo}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 2. 검토의견 탭 */}
            {activeTab === 'review' && (
              <div className="space-y-6" id="tab-review-content">
                {/* 등록 폼 */}
                <form onSubmit={handleAddReview} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-3">
                  <p className="text-xs font-bold text-slate-800">검토의견 등록</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">검토일</span>
                      <input
                        type="date"
                        value={revDate}
                        onChange={(e) => setRevDate(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">검토자</span>
                      <input
                        type="text"
                        placeholder="예: 김팀장"
                        value={revReviewer}
                        onChange={(e) => setRevReviewer(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400">검토의견 *</span>
                    <textarea
                      placeholder="검토 및 수정 요구 사항을 정확히 기록하세요."
                      rows={2}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs resize-none focus:outline-hidden"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!revComment.trim()}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>의견 등록</span>
                    </button>
                  </div>
                </form>

                {/* 목록 */}
                <div className="space-y-3">
                  {item.reviews.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs">
                      등록된 검토의견이 없습니다.
                    </div>
                  ) : (
                    item.reviews.map(rev => {
                      const isUnsolved = rev.actionStatus === '미조치';
                      return (
                        <div 
                          key={rev.id} 
                          className={`p-4 rounded-xl relative transition-all border shadow-3xs group/item ${
                            isUnsolved 
                              ? 'border-rose-200 bg-rose-50/20' 
                              : 'border-slate-100 bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{rev.date}</span>
                              <span className="font-bold text-slate-700">{rev.reviewer}</span>
                              {isUnsolved ? (
                                <span className="px-1.5 py-0.2 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-md border border-rose-200 animate-pulse">
                                  미조치
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-800 text-[10px] font-bold rounded-md border border-emerald-100">
                                  조치 완료
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                              {/* 미조치이면 조치완료 버튼, 조치완료면 복원 버튼 */}
                              {isUnsolved ? (
                                <button
                                  type="button"
                                  onClick={() => handleStartResolveReview(rev.id)}
                                  className="inline-flex items-center gap-0.5 px-2 py-0.8 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-950 rounded-md text-[10px] font-bold transition-colors"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>조치 완료하기</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRevertReviewStatus(rev.id)}
                                  className="inline-flex items-center gap-0.5 px-2 py-0.8 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold transition-colors"
                                >
                                  <span>미조치로 환원</span>
                                </button>
                              )}
                              
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(rev.id)}
                                className="p-1 text-slate-400 hover:text-red-500 rounded-md transition-colors"
                                title="삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-xs text-slate-800 font-semibold mb-2 whitespace-pre-wrap">{rev.comment}</p>
                          
                          {/* 조치 내용 출력 */}
                          {!isUnsolved && rev.actionContent && (
                            <div className="mt-2 p-2 bg-emerald-50/50 rounded-lg border border-emerald-100 text-[11px] text-emerald-800 space-y-0.5">
                              <span className="font-bold block">✓ 조치내용:</span>
                              <p className="whitespace-pre-wrap">{rev.actionContent}</p>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* 3. 수정이력 탭 */}
            {activeTab === 'history' && (
              <div className="space-y-6" id="tab-history-content">
                {/* 등록 폼 */}
                <form onSubmit={handleAddRevisionHistory} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-3">
                  <p className="text-xs font-bold text-slate-800">수정이력 등록</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">수정일자</span>
                      <input
                        type="date"
                        value={rhDate}
                        onChange={(e) => setRhDate(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">수정자</span>
                      <input
                        type="text"
                        placeholder="예: 홍길동"
                        value={rhModifier}
                        onChange={(e) => setRhModifier(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">수정 전 내용 *</span>
                      <textarea
                        placeholder="예: 보존 연한 3년"
                        rows={2}
                        value={rhBeforeContent}
                        onChange={(e) => setRhBeforeContent(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs resize-none focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">수정 후 내용 *</span>
                      <textarea
                        placeholder="예: 보존 연한 5년"
                        rows={2}
                        value={rhAfterContent}
                        onChange={(e) => setRhAfterContent(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs resize-none focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400">수정 사유 *</span>
                    <input
                      type="text"
                      placeholder="예: 관련 법령 개정에 따른 보존 기간 조정"
                      value={rhReason}
                      onChange={(e) => setRhReason(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!rhBeforeContent.trim() || !rhAfterContent.trim() || !rhReason.trim()}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>수정이력 등록</span>
                    </button>
                  </div>
                </form>

                {/* 목록 */}
                <div className="space-y-3">
                  {item.revisionHistories.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs">
                      등록된 수정이력이 없습니다.
                    </div>
                  ) : (
                    item.revisionHistories.map(rh => (
                      <div key={rh.id} className="p-4 border border-slate-100 rounded-xl relative hover:border-slate-200 transition-colors bg-white shadow-3xs group/item">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{rh.date}</span>
                            <span className="font-bold text-slate-700">{rh.modifier}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteRevisionHistory(rh.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded-md transition-colors opacity-0 group-hover/item:opacity-100"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-2">
                          <div className="p-2 bg-red-50/30 border border-red-50 rounded-lg">
                            <span className="font-bold text-red-700 block mb-0.5">수정 전:</span>
                            <p className="text-slate-650 font-mono break-all whitespace-pre-wrap">{rh.beforeContent}</p>
                          </div>
                          <div className="p-2 bg-emerald-50/30 border border-emerald-50 rounded-lg">
                            <span className="font-bold text-emerald-700 block mb-0.5">수정 후:</span>
                            <p className="text-slate-800 font-mono break-all whitespace-pre-wrap">{rh.afterContent}</p>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-start gap-1">
                          <span className="font-bold shrink-0 text-slate-700">사유:</span>
                          <span className="whitespace-normal">{rh.reason}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* 조치 완료 등록 폼 모달 (검토의견) */}
      {resolvingReviewId && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          id="resolve-review-modal"
        >
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900">검토의견 조치 처리</h3>
              <button 
                onClick={() => setResolvingReviewId(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResolveReviewSubmit} className="p-5 space-y-4">
              <div className="space-y-1 bg-rose-50/20 p-3 rounded-xl border border-rose-100">
                <span className="text-[10px] font-bold text-rose-800">조치 대상 검토의견:</span>
                <p className="text-xs text-slate-700 font-medium">
                  {item.reviews.find(r => r.id === resolvingReviewId)?.comment}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">조치 완료 일자</label>
                <input
                  type="date"
                  value={getTodayString()}
                  disabled
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">조치 내용 *</label>
                <textarea
                  placeholder="예: 보존 연한 5년으로 수정 완료하고 혼합기 관련 도면을 추가 기재함."
                  rows={3}
                  value={actionContentText}
                  onChange={(e) => setActionContentText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs resize-none focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setResolvingReviewId(null)}
                  className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium rounded-lg transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={!actionContentText.trim()}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  조치 완료 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// 닫기 아이콘 X 컴포넌트 임포트 누락 방지용 간편 정의
function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
