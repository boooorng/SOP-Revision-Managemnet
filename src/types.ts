export type SopPriority = '긴급' | '높음' | '보통';

export type SopStatus =
  | '현장확인 전'
  | '현장확인 완료'
  | '초안 작성 중'
  | '검토 중'
  | '수정 필요'
  | '승인 완료';

export interface FieldVerification {
  id: string;
  date: string;       // YYYY-MM-DD
  verifier: string;   // 확인자
  memo: string;       // 현장 확인 메모
}

export interface SopReview {
  id: string;
  date: string;       // YYYY-MM-DD
  reviewer: string;   // 검토자
  comment: string;    // 검토의견
  actionStatus: '미조치' | '조치 완료';
  actionContent: string; // 조치내용
}

export interface RevisionHistory {
  id: string;
  date: string;       // YYYY-MM-DD
  modifier: string;   // 수정자
  beforeContent: string; // 수정 전 내용
  afterContent: string;  // 수정 후 내용
  reason: string;     // 수정 사유
}

export interface SopItem {
  id: string;
  sopNumber: string;  // SOP 식별번호 (필수)
  sopName: string;    // SOP명 (필수)
  processName: string; // 적용 공정 (필수)
  assignee: string;   // 개정 담당자
  reviewer: string;   // 검토 담당자
  deadline: string;   // 완료 예정일 (필수, YYYY-MM-DD)
  priority: SopPriority; // 우선순위
  status: SopStatus;     // 현재 개정 단계
  filePath: string;   // 워드 파일 경로
  createdAt: string;
  updatedAt: string;
  fieldVerifications: FieldVerification[];
  reviews: SopReview[];
  revisionHistories: RevisionHistory[];
}
