---
name: playtest-report
description: Charlie가 해 보고 남긴 말(이슈, 댓글, 대화)을 정리된 플레이 보고로 바꾸고, 할 일로 이어 줄 때.
---

# 플레이 보고 (Claude Code Game Studios의 playtest-report를 고친 것. MIT)

Charlie의 말을 고치거나 부풀리지 않는다. 그대로 인용하고, 풀이는 따로 표시한다.

## 양식 (docs/playtests/<날짜>.md)
```
# 플레이 보고 <날짜>
- 해 본 것: 본판 vX / 시도 <이름>, 몇 판, 몇 주까지, 기기(휴대폰/컴퓨터)
## 처음 5분
- 무엇을 하는 게임인지 알았나: (Charlie의 말)
- 무엇을 눌러야 하는지 알았나:
## 좋았던 것 (말 그대로)
## 걸린 것 (말 그대로, 화면 이름과 함께)
## 헷갈린 말
## Claude의 풀이 (가정)
- 걸린 것마다 원인 후보 하나와, 확인할 방법
## 할 일로
- docs/tasks.md에 더한 것 / docs/questions.md에 더한 것
```

## 순서
1. 이슈·댓글에서 Charlie의 말을 모은다.
2. 양식에 채운다. 모르는 칸은 비워 두고 "말하지 않음"이라 쓴다.
3. 걸린 것마다 `docs/tasks.md`에 할 일을 더한다. 재미에 관한 판단이 필요하면 `docs/questions.md`로.
