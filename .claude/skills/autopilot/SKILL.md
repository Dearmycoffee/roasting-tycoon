---
name: autopilot
description: 자동 실행 한 번. docs/autopilot.md 규칙대로 새 아이디어나 개선 하나를 골라 브랜치와 PR로 낸다.
---

# 자동 실행 한 번

`docs/autopilot.md`의 "한 번의 실행"을 그대로 따른다. 요약:

1. `CLAUDE.md`, `docs/autopilot.md`, `docs/decisions.md`, `docs/tasks.md`, `docs/log.md` 최근 20줄을 읽는다.
2. `gh issue list --label ai-agent --state open`으로 Charlie의 지시가 있는지 본다. 있으면 가장 오래된 것 하나를 한다.
3. 없으면 비율대로 [아이디어], [개선], [리서치] 중 하나를 고른다. 리서치는 `coffee-researcher` 에이전트에게 맡긴다. `gh pr list --state open`으로 겹치는 일이 있는지 본다. 열린 자동 PR이 5개 이상이면 새로 만들지 않는다.
4. `git switch -c auto/$(date +%F)-<짧은이름>` 후 작업. 아이디어는 `experiments/` 아래 새 폴더, 개선은 `game/`.
5. 확인: Node로 Core 봇, 가능하면 Playwright로 1100/390px 한 판. 결과를 PR 설명에.
6. `docs/log.md`에 한 줄, 필요하면 `docs/tasks.md`, `docs/questions.md`도 고친다.
7. 커밋, 푸시, `gh pr create`. PR 제목 앞에 [아이디어], [개선], [리서치]. 설명은 쉬운 한국어로 "무엇을 / 왜 / 어떻게 확인 / Charlie가 볼 것" 네 줄로 시작하고, 끝에 `.github/pull_request_template.md`의 "여덟 시선" 표를 빠짐없이 채운다. 이슈 지시였으면 `Closes #번호`.
8. 큰 변경이면 끝내기 전에 `qa`와 `designer` 에이전트에게 검토를 받아 반영한다.
9. PR은 합치지 않는다. 합치는 것은 언제나 Charlie다. 아이디어 PR 설명에는 "합치면 웹 주소의 시도 목록에 올라와요(본판은 그대로)"라고 적는다.
10. 매 실행 시작 때 최근 PR 5개의 여덟 시선 표를 훑어, 한 관점이 계속 "해당 없음"이면 그 관점을 놓치고 있다는 신호로 보고 `docs/tasks.md`에 그 관점의 할 일을 하나 더한다.
