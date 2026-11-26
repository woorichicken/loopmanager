# LoopManager

Linear 에서 나에게 할당된 이슈를 골라 처리하는 대화형 CLI 에이전트 실험입니다. 웹 화면(`ui/`)으로 루프를 켜고 끌 수도 있습니다.
An interactive CLI agent that lists your assigned Linear issues and processes the one you pick.

## How it works

1. 할당된 이슈를 모두 가져옵니다(`LinearService.getAssignedIssues()`).
2. 번호로 이슈 하나를 고릅니다.
3. 상태를 **In Progress** 로 바꾸고 → 작업을 하고(`processTask()` — 확장 지점) → 결과를 댓글로 남깁니다.

## Install

```bash
npm install
(cd ui && npm install)
echo "LINEAR_API_KEY=lin_api_..." > .env   # Linear → Settings → API 에서 발급
```

## Usage

```bash
npm run build   # tsc + ui 빌드
npm run cli     # 대화형 메뉴(터미널)
npm start       # 웹 서버 — http://localhost:3000 (PORT 로 바꿈)
```

웹 서버 API: `GET /api/status` · `GET /api/tasks` · `POST /api/start` · `POST /api/stop` · `GET /api/heartbeat`.
인증이 없으니 로컬에서만 띄우세요.

## Layout

```
src/index.ts           CLI 진입점 · 폴링 루프
src/server.ts          웹 서버(Express + ws)
src/agent-loop.ts      루프 상태
src/linear-service.ts  Linear SDK 래퍼(조회·상태 변경·댓글)
ui/                    Vite + React 제어판
```

## Status

2025-12 실험 프로젝트입니다.

## License

아직 라이선스를 정하지 않았습니다(All rights reserved). 쓰고 싶으면 이슈로 알려 주세요.
