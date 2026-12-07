# 커피 로스팅 타이쿤

스승에게 물려받은 낡은 로스터리를 8주 동안 살리는 로그라이트 게임. Charlie와 Claude가 함께 만든다.

## 어떻게 굴러가나
- **본판**: `game/index.html`. 합치기 전까지 바뀌지 않는다.
- **자동 실행**: 4시간마다 Claude가 새 아이디어 또는 개선 하나를 만들어 PR(바꾼 것 제안서)로 올린다. 비율은 `docs/autopilot.md`의 숫자 두 개로 정한다.
- **지시하기**: 이슈를 「피드백 / 지시」 양식으로 쓰면 다음 실행이 그것부터 한다. 이슈나 PR 댓글에 `@claude`를 쓰면 그 자리에서 바로 답하고 고친다.
- **고르기**: PR을 보고 마음에 들면 합치고(Merge), 아니면 닫는다(Close). 합친 시도는 웹 주소의 "새 시도" 목록에 올라온다.
- **역할**: `.claude/agents/`의 기획자, 디자이너, QA, 커피 감수가 서로 검토한다.

## 문서
`CLAUDE.md`(Claude 작업 규칙) · `docs/decisions.md`(정한 것) · `docs/tasks.md`(할 일) · `docs/questions.md`(물을 것) · `docs/log.md`(기록) · `docs/copy-rules.md`(문구 규칙)
