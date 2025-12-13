# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LoopManager는 Linear 이슈 관리 대화형 CLI 에이전트입니다. 할당된 이슈 목록을 보여주고, 사용자가 선택한 이슈를 처리합니다.

## Build & Run Commands

```bash
# TypeScript 빌드
pnpm build

# 에이전트 실행
pnpm start

# 빌드 + 실행 (개발용)
pnpm dev
```

## Environment Setup

`.env` 파일에 Linear API 키 설정 필요:
```
LINEAR_API_KEY=your_api_key_here
```

## Architecture

```
src/
├── index.ts          # 에이전트 메인 진입점, 폴링 루프 및 태스크 처리 로직
├── linear-service.ts # LinearService 클래스 - Linear API 래퍼 (이슈 조회, 상태 변경, 댓글 추가)
└── linear.ts         # LinearClient 인스턴스 export (레거시, 현재 미사용)
```

### 핵심 흐름

1. `index.ts`의 `main()`이 대화형 메뉴 시작
2. `LinearService.getAssignedIssues()`로 모든 할당된 이슈 조회
3. 사용자가 번호로 이슈 선택
4. `processTask()`에서 선택한 이슈 처리:
   - 상태를 "In Progress"로 변경
   - 작업 수행 (확장 가능)
   - 결과 댓글 추가

### LinearService 주요 메서드

- `getCurrentUser()`: 인증된 사용자 정보
- `getAssignedIssues(statusFilter?)`: 필터된 할당 이슈 목록
- `updateIssueStatus(issueId, newStatus)`: 이슈 상태 변경 (팀의 workflow state 기반)
- `addComment(issueId, body)`: 이슈에 댓글 추가
