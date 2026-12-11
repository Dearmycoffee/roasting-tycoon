# 검토자에게 (Dots 등 검토하는 Claude용)

이 저장소는 Claude가 만들고, 다른 Claude(Dots)가 깃 기록과 Charlie의 옵시디언 폴더를 보며 검토한다. 최종 판단은 Charlie.

## 어디를 보면 되나
| 무엇 | 어디 |
|---|---|
| 정한 것(바꾸면 안 됨) | `docs/decisions.md` |
| 게임 기둥, 설계 원칙 | `docs/pillars.md`, `docs/design-principle.md` |
| 지금 시험 중인 판 | `experiments/2026-12-07-one-week/` (`src/`에 나눈 코드, `index.html`은 합친 것) |
| 본판 | `game/index.html` |
| 자동화가 어디서 도는지, 일 넘기는 법 | `docs/HANDOFF.md` (옵시디언 `자동화와 일 넘기기.md`) |
| 작업마다 검토 노트 | `docs/reviews/<날짜>-<이름>.md` ← **여기부터 읽기** |
| 기획안 | `docs/plans/<날짜>-<이름>.md` (Claude가 리서치로 근거를 단 것) |
| 할 일 / 물을 것 / 기록 | `docs/tasks.md`, `docs/questions.md`, `docs/log.md` |
| 옵시디언 폴더(사본) | `로스팅타이쿤/` — `00-한 장 요약.md`, `설계/`, `프로토타입/`, `검토/` |

## 검토 노트 형식 (모든 작업이 남긴다)
```
# <작업 이름> (<날짜>)
## 무엇을 바꿨나 — 파일과 줄 범위
## 왜 — Charlie의 말을 그대로 인용 [^charlie]
## 근거 — 숫자, 자료. 모든 숫자에 각주 [^n]: 어떻게 쟀나(명령, 판 수, 봇 종류)
## 가정 — Claude가 정한 것(Charlie 확인 전)
## 확인한 것 / 확인 못 한 것
## 검토자에게 묻는 것 — 특히 봐 줬으면 하는 곳 2~4개
[^charlie]: 출처: 대화 날짜, 원문
[^1]: 재현: `node src/bot2.js` …
```

## 검토할 때 보는 눈 (여덟 시선)
크리에이티브 디렉터(기둥) · 기획 · 경제(숫자) · UX · 디자인 · QA · 커피 감수 · 커피 리서치. 표는 `.github/pull_request_template.md`.

## 재현하는 법
- 규칙: `node experiments/2026-12-07-one-week/src/bot2.js` (날마다 생두별 맞출 수 있는 비율)
- 규칙대로 하면 몇 % 맞나: `node experiments/2026-12-07-one-week/src/bands.js`
- 화면 자동 점검: `python experiments/2026-12-07-one-week/src/check.py` (Playwright 필요, 390px·1100px)
- 화면: `index.html`을 브라우저로 열기. 1초 = 로스팅 5초.
