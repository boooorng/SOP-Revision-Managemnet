import { SopItem } from './types';

// 로컬 시간 기준으로 'YYYY-MM-DD' 문자열을 가져옵니다.
export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 두 날짜 문자열(YYYY-MM-DD) 사이의 일수 차이를 계산합니다. (date2 - date1)
export function getDaysDiff(date1Str: string, date2Str: string): number {
  const d1 = new Date(date1Str);
  const d2 = new Date(date2Str);
  
  // 시간 성분을 없애고 날짜만 비교하기 위해 UTC 시간을 기준으로 계산
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((utc2 - utc1) / msPerDay);
}

export type DeadlineStatus = 'OVERDUE' | 'URGENT' | 'COMPLETED' | 'NORMAL';

export function getDeadlineStatus(deadline: string, status: string): DeadlineStatus {
  if (status === '승인 완료') {
    return 'COMPLETED';
  }
  
  const today = getTodayString();
  const diff = getDaysDiff(today, deadline);
  
  if (diff < 0) {
    return 'OVERDUE'; // 기한 초과
  } else if (diff <= 3) {
    return 'URGENT';  // 3일 이내 마감
  }
  
  return 'NORMAL';
}

const STORAGE_KEY = 'sop_revision_data_v1';

export const INITIAL_SOP_DATA: SopItem[] = [
  {
    id: 'sop-1',
    sopNumber: 'SOP-QA-101',
    sopName: '완제품 출하 검사 절차서',
    processName: '품질보증 공정',
    assignee: '김민준 대리',
    reviewer: '박준형 팀장',
    deadline: '2026-07-15', // 기한 초과
    priority: '긴급',
    status: '수정 필요',
    filePath: 'D:\\SOP\\QA\\SOP-QA-101_완제품출하검사_v2.0.docx',
    createdAt: '2026-07-10T10:00:00Z',
    updatedAt: '2026-07-16T15:30:00Z',
    fieldVerifications: [
      {
        id: 'fv-1',
        date: '2026-07-11',
        verifier: '김민준 대리',
        memo: '포장 부서 작업자와 미팅 완료. 출하 대기 구역의 온습도 기록 주기 조정을 현장에서 요청함.'
      }
    ],
    reviews: [
      {
        id: 'rev-1',
        date: '2026-07-14',
        reviewer: '박준형 팀장',
        comment: '3페이지 성적서 보존 기간이 현행 3년에서 5년으로 개정된 수입품목 규정과 맞지 않음. 수정 바랍니다.',
        actionStatus: '미조치',
        actionContent: ''
      },
      {
        id: 'rev-2',
        date: '2026-07-14',
        reviewer: '이영희 실장',
        comment: '검사 장비 목록에 최근 도입된 온습도계(Thermo-04)를 누락하지 마세요.',
        actionStatus: '조치 완료',
        actionContent: '3절 검사장비 목록에 Thermo-04 추가 완료함.'
      }
    ],
    revisionHistories: [
      {
        id: 'rh-1',
        date: '2026-07-12',
        modifier: '김민준',
        beforeContent: '검사 대기 시간: 최대 24시간',
        afterContent: '검사 대기 시간: 최대 12시간 (냉장 보관)',
        reason: '품질 안정성 향상을 위한 기준 강화'
      }
    ]
  },
  {
    id: 'sop-2',
    sopNumber: 'SOP-PROD-203',
    sopName: '혼합기 설비 운전 및 세척 표준서',
    processName: '제조 생산 공정',
    assignee: '최동훈 과장',
    reviewer: '김현석 파트장',
    deadline: '2026-07-18', // 3일 이내 마감
    priority: '높음',
    status: '검토 중',
    filePath: 'D:\\SOP\\Production\\SOP-PROD-203_혼합기운전세척_v1.5.docx',
    createdAt: '2026-07-11T11:00:00Z',
    updatedAt: '2026-07-15T09:00:00Z',
    fieldVerifications: [
      {
        id: 'fv-2',
        date: '2026-07-12',
        verifier: '최동훈 과장',
        memo: '혼합기 내부 잔류액 드레인 밸브 작동 방식이 기계식에서 공압식으로 개조된 것을 현장 확인 완료.'
      }
    ],
    reviews: [
      {
        id: 'rev-3',
        date: '2026-07-15',
        reviewer: '김현석 파트장',
        comment: '세척제 희석 비율 설명이 모호함. 정확한 리터당 밀리리터 단위를 기입해주세요.',
        actionStatus: '미조치',
        actionContent: ''
      }
    ],
    revisionHistories: []
  },
  {
    id: 'sop-3',
    sopNumber: 'SOP-SFT-501',
    sopName: '화학물질 유출 사고 대응 매뉴얼',
    processName: '안전보건 공정',
    assignee: '황선우 사원',
    reviewer: '임미경 팀장',
    deadline: '2026-07-25',
    priority: '보통',
    status: '현장확인 전',
    filePath: 'D:\\SOP\\Safety\\SOP-SFT-501_화학물질사고대응_v3.2.docx',
    createdAt: '2026-07-15T14:00:00Z',
    updatedAt: '2026-07-15T14:00:00Z',
    fieldVerifications: [],
    reviews: [],
    revisionHistories: []
  },
  {
    id: 'sop-4',
    sopNumber: 'SOP-QA-104',
    sopName: '검출기 한계 테스트 관리 절차',
    processName: '품질보증 공정',
    assignee: '', // 담당자 없음 예시
    reviewer: '박준형 팀장',
    deadline: '2026-07-19', // 3일 이내 마감
    priority: '보통',
    status: '초안 작성 중',
    filePath: 'D:\\SOP\\QA\\SOP-QA-104_검출기한계테스트_v1.0.docx',
    createdAt: '2026-07-13T09:00:00Z',
    updatedAt: '2026-07-13T09:00:00Z',
    fieldVerifications: [],
    reviews: [],
    revisionHistories: []
  },
  {
    id: 'sop-5',
    sopNumber: 'SOP-PROD-210',
    sopName: '원료 자동 이송 장치 운전 표준서',
    processName: '제조 생산 공정',
    assignee: '최동훈 과장',
    reviewer: '김현석 파트장',
    deadline: '2026-07-10',
    priority: '보통',
    status: '승인 완료', // 승인 완료 예시
    filePath: 'D:\\SOP\\Production\\SOP-PROD-210_원료자동이송_v2.0.docx',
    createdAt: '2026-07-01T08:00:00Z',
    updatedAt: '2026-07-10T16:00:00Z',
    fieldVerifications: [
      {
        id: 'fv-3',
        date: '2026-07-03',
        verifier: '최동훈 과장',
        memo: '이송 압력 센서 오차 범위 현장 테스트 통과.'
      }
    ],
    reviews: [
      {
        id: 'rev-4',
        date: '2026-07-08',
        reviewer: '김현석 파트장',
        comment: '자동 비상 정지 시 수동 밸브 차단 순서를 도식화해서 추가할 것.',
        actionStatus: '조치 완료',
        actionContent: '그림 2 추가 및 밸브 넘버링 완료.'
      }
    ],
    revisionHistories: [
      {
        id: 'rh-2',
        date: '2026-07-09',
        modifier: '최동훈 과장',
        beforeContent: '비상 정지 후 밸브 차단 순서 생략',
        afterContent: '비상 정지 후 공압 밸브 -> 수동 솔레노이드 -> 배출 밸브 순서로 그림 포함하여 명시',
        reason: '비상 정지 시 유출 방지를 위한 현장 작업성 개선'
      }
    ]
  }
];

export function loadSopData(): SopItem[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SOP_DATA));
    return INITIAL_SOP_DATA;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse SOP data from localStorage', e);
    return INITIAL_SOP_DATA;
  }
}

export function saveSopData(data: SopItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
