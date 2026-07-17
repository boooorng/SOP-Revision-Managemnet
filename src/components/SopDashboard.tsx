import React from 'react';
import { SopItem, SopStatus } from '../types';
import { getDeadlineStatus, getTodayString, getDaysDiff } from '../utils';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  UserMinus, 
  ChevronRight, 
  Calendar,
  AlertCircle
} from 'lucide-react';

interface SopDashboardProps {
  items: SopItem[];
  onSelectSop: (id: string) => void;
  onNavigateToTab: (tab: 'list' | 'dashboard') => void;
  onSetStatusFilter: (status: SopStatus | 'ALL') => void;
  onSetShowApproved: (show: boolean) => void;
}

export default function SopDashboard({
  items,
  onSelectSop,
  onNavigateToTab,
  onSetStatusFilter,
  onSetShowApproved
}: SopDashboardProps) {
  const today = getTodayString();

  // 상단 요약 계산
  const totalCount = items.length;
  const approvedCount = items.filter(i => i.status === '승인 완료').length;
  const inProgressCount = totalCount - approvedCount;
  const overdueCount = items.filter(
    i => getDeadlineStatus(i.deadline, i.status) === 'OVERDUE'
  ).length;

  // 진행상태별 건수 계산
  const statuses: SopStatus[] = [
    '현장확인 전',
    '현장확인 완료',
    '초안 작성 중',
    '검토 중',
    '수정 필요',
    '승인 완료'
  ];

  const statusColors: Record<SopStatus, string> = {
    '현장확인 전': 'bg-gray-100 text-gray-700 border-gray-200',
    '현장확인 완료': 'bg-blue-50 text-blue-700 border-blue-200',
    '초안 작성 중': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    '검토 중': 'bg-amber-50 text-amber-700 border-amber-200',
    '수정 필요': 'bg-rose-50 text-rose-700 border-rose-200',
    '승인 완료': 'bg-emerald-50 text-emerald-700 border-emerald-200'
  };

  const statusProgressColors: Record<SopStatus, string> = {
    '현장확인 전': 'bg-gray-400',
    '현장확인 완료': 'bg-blue-500',
    '초안 작성 중': 'bg-indigo-500',
    '검토 중': 'bg-amber-500',
    '수정 필요': 'bg-rose-500',
    '승인 완료': 'bg-emerald-500'
  };

  const statusCounts = statuses.reduce((acc, status) => {
    acc[status] = items.filter(i => i.status === status).length;
    return acc;
  }, {} as Record<SopStatus, number>);

  // 확인 필요 목록 필터링
  const overdueList = items.filter(
    i => getDeadlineStatus(i.deadline, i.status) === 'OVERDUE'
  );

  const urgentList = items.filter(
    i => getDeadlineStatus(i.deadline, i.status) === 'URGENT'
  );

  const revisionNeededList = items.filter(i => i.status === '수정 필요');

  const unassignedList = items.filter(i => !i.assignee || i.assignee.trim() === '');

  const handleStatusClick = (status: SopStatus) => {
    if (status === '승인 완료') {
      onSetShowApproved(true);
    } else {
      onSetShowApproved(false);
    }
    onSetStatusFilter(status);
    onNavigateToTab('list');
  };

  return (
    <div className="space-y-8" id="sop-dashboard-view">
      {/* 1. 상단 요약 배지 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div 
          id="summary-total"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-500">전체 SOP</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{totalCount}건</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div 
          id="summary-approved"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between cursor-pointer hover:border-emerald-300 transition-all"
          onClick={() => handleStatusClick('승인 완료')}
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-500">승인 완료</p>
            <p className="text-3xl font-bold text-emerald-600 tracking-tight">{approvedCount}건</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div 
          id="summary-progress"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-500">진행 중</p>
            <p className="text-3xl font-bold text-blue-600 tracking-tight">{inProgressCount}건</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div 
          id="summary-overdue"
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between cursor-pointer hover:border-rose-300 transition-all"
          onClick={() => {
            onSetShowApproved(false);
            onSetStatusFilter('ALL');
            onNavigateToTab('list');
          }}
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-500">기한 초과</p>
            <p className="text-3xl font-bold text-rose-600 tracking-tight">{overdueCount}건</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 2. 진행상태별 건수 및 시각 게이지 */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs" id="status-breakdown">
        <h3 className="text-base font-semibold text-slate-900 mb-6 flex items-center gap-2">
          <span>진행상태별 개정 현황</span>
          <span className="text-xs font-normal text-slate-500">(클릭 시 목록 필터링 이동)</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {statuses.slice(0, 3).map(status => {
              const count = statusCounts[status] || 0;
              const ratio = totalCount > 0 ? (count / totalCount) * 100 : 0;
              return (
                <div 
                  key={status} 
                  className="p-3 rounded-xl border border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => handleStatusClick(status)}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-md border ${statusColors[status]}`}>
                      {status}
                    </span>
                    <span className="text-sm font-bold text-slate-800">{count}건</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`${statusProgressColors[status]} h-full transition-all duration-500`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            {statuses.slice(3, 6).map(status => {
              const count = statusCounts[status] || 0;
              const ratio = totalCount > 0 ? (count / totalCount) * 100 : 0;
              return (
                <div 
                  key={status} 
                  className="p-3 rounded-xl border border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => handleStatusClick(status)}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-md border ${statusColors[status]}`}>
                      {status}
                    </span>
                    <span className="text-sm font-bold text-slate-800">{count}건</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`${statusProgressColors[status]} h-full transition-all duration-500`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. 확인 필요 목록 (4대 중점 관리 목록) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="action-needed-grids">
        {/* 기한이 지난 SOP */}
        <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-xs flex flex-col h-[340px]">
          <div className="flex items-center gap-2 mb-4 text-rose-700 font-semibold text-sm tracking-tight">
            <AlertCircle className="w-5 h-5 text-rose-500 animate-pulse" />
            <span>기한이 지난 SOP ({overdueList.length})</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {overdueList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="text-xs font-medium text-slate-500">기한을 넘긴 SOP가 없습니다.</span>
              </div>
            ) : (
              overdueList.map(item => {
                const diff = getDaysDiff(item.deadline, today);
                return (
                  <div 
                    key={item.id}
                    onClick={() => onSelectSop(item.id)}
                    className="p-3 bg-rose-50/40 rounded-xl border border-rose-100 hover:bg-rose-50 transition-colors cursor-pointer flex justify-between items-center group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-500">{item.sopNumber}</span>
                        <span className="text-xs font-medium bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded">
                          {diff}일 지연
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-rose-700 transition-colors line-clamp-1">
                        {item.sopName}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-rose-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 3일 이내 마감 SOP */}
        <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-xs flex flex-col h-[340px]">
          <div className="flex items-center gap-2 mb-4 text-amber-700 font-semibold text-sm tracking-tight">
            <Clock className="w-5 h-5 text-amber-500" />
            <span>3일 이내 마감 SOP ({urgentList.length})</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {urgentList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="text-xs font-medium text-slate-500">마감이 임박한 SOP가 없습니다.</span>
              </div>
            ) : (
              urgentList.map(item => {
                const diff = getDaysDiff(today, item.deadline);
                const dayText = diff === 0 ? '오늘 마감' : `${diff}일 남음`;
                return (
                  <div 
                    key={item.id}
                    onClick={() => onSelectSop(item.id)}
                    className="p-3 bg-amber-50/40 rounded-xl border border-amber-100 hover:bg-amber-50 transition-colors cursor-pointer flex justify-between items-center group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-500">{item.sopNumber}</span>
                        <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">
                          {dayText}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-amber-700 transition-colors line-clamp-1">
                        {item.sopName}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 수정이 필요한 SOP */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col h-[340px]">
          <div className="flex items-center gap-2 mb-4 text-slate-700 font-semibold text-sm tracking-tight">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span>수정이 필요한 SOP ({revisionNeededList.length})</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {revisionNeededList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="text-xs font-medium text-slate-500">수정이 필요한 SOP가 없습니다.</span>
              </div>
            ) : (
              revisionNeededList.map(item => (
                <div 
                  key={item.id}
                  onClick={() => onSelectSop(item.id)}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100/50 transition-colors cursor-pointer flex justify-between items-center group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-slate-500">{item.sopNumber}</span>
                      <span className="text-xs text-slate-400">{item.processName}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-rose-600 transition-colors line-clamp-1">
                      {item.sopName}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* 담당자가 없는 SOP */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col h-[340px]">
          <div className="flex items-center gap-2 mb-4 text-slate-700 font-semibold text-sm tracking-tight">
            <UserMinus className="w-5 h-5 text-slate-500" />
            <span>담당자가 지정되지 않은 SOP ({unassignedList.length})</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {unassignedList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="text-xs font-medium text-slate-500">모든 SOP에 담당자가 지정되어 있습니다.</span>
              </div>
            ) : (
              unassignedList.map(item => (
                <div 
                  key={item.id}
                  onClick={() => onSelectSop(item.id)}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100/50 transition-colors cursor-pointer flex justify-between items-center group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-slate-500">{item.sopNumber}</span>
                      <span className="text-xs text-rose-500 bg-rose-50 px-1 py-0.2 rounded font-medium">담당자 미지정</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-slate-600 transition-colors line-clamp-1">
                      {item.sopName}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
