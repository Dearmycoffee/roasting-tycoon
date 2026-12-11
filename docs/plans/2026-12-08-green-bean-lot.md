# 기획: 생두를 보고, 로트마다 다르게 볶기 (2026-12-08)

> 상태: **기획안. 아직 만들지 않음.** Charlie가 아래 "정할 것"에 답하면 시험판으로 만든다.
> 바탕: Dots 인수인계 노트(브랜치 `docs/roast-observation-handoff`) + 이 대화의 리서치.

## 한 장 요약
- **지금 시연판의 빈 곳**: 생두 그림에 "큰 콩", "들쭉날쭉", "내추럴"이 보이는데, 볶는 규칙에는 아무 영향이 없다. 플레이어가 단서를 보고 세운 가설이 헛돈다. [^q1]
- **제안**: 보이는 단서 셋(크기, 고른 정도, 가공)을 규칙 셋에 하나씩 잇는다. 셋 다 현장 자료가 있는 규칙이다.
- **겉과 속**: 세게 빨리 볶으면 겉만 먼저 익는다. 지금 있는 "샘플 스푼"에 "반 갈라 보기"를 더해 겉색과 속색을 나란히 보여 준다.
- **선별은 가볍게**: 볶기 전 결점 7종 구분은 처음 하는 사람에게 무겁다. 처음에는 볶은 뒤 "혼자 하얀 콩" 골라내기 하나로 시작하고, 볶기 전 선별은 안목이 오르면 연다.
- **다음 한 건**: 같은 주문을 워시드와 내추럴 두 로트로 볶아 비교한다(Dots 제안 그대로, 바꾸는 건 하나).

## 1. 리서치: 무엇이 근거고 무엇이 가설인가

| 규칙 후보 | 근거 수준 | 출처 |
|---|---|---|
| 큰 콩은 속까지 열이 늦게 든다. 그래서 크면 처음 불을 더 세게 | 현장 관행 + 교육 자료 | [^s1][^s2] |
| 크기가 섞이면 한 배치에 덜 익은 콩과 탄 콩이 같이 생긴다 | 현장 관행 + 교육 자료 | [^s2][^s3] |
| 단맛이 많은 가공(내추럴)은 열에 예민해서, 세게 넣으면 겉이 타 재·떫은맛 | 현장 기록 여럿 | [^s4][^s5][^s6] |
| 속은 늘 겉보다 늦게 익는다. 빠르게 볶을수록 차이가 커진다 | 열전달 모델 + 현장 | [^s7][^s8] |
| 덜 익은 콩(퀘이커)은 볶기 전엔 잘 안 보이고, 볶은 뒤 혼자 하얗다. 땅콩 껍질 냄새, 단맛과 산미를 깎는다 | 연구 + 현장 | [^s9][^s10] |
| 단단함(경도)이 밀도보다 볶음을 더 잘 설명할 수 있다 | **가설** (한 연구, 볶음 영향은 검증 안 됨) | [^s11] |
| 파카마라 로트는 반응이 느리다 | **가설** — 품종 전체 규칙으로 만들지 않는다(Dots 노트와 같은 판단) | [^s1] |

조심할 것:
- 같은 농장 파카마라 내추럴·워시드 기록에서 내추럴만 높은 투입 온도에 재·떫은맛이 났다. 다만 두 판의 가스 조절도 달라서 가공 차이만의 효과라고 볼 수 없다. [^s6]
- 큰 콩 쪽 근거는 "로스터가 투입 온도를 10℃쯤 올렸다"는 기록이지, 측정 실험이 아니다. [^s1]
- Dots 노트의 "Baggenstoss 외: 초기 수분과 로스팅"(DOI 10.1021/jf8003288)은 이번에 원문을 열지 못해 확인 못 했다. 같은 저자의 2008년 논문 중 확인된 것은 **볶은 뒤** 수분이 분쇄·추출·향 보존에 주는 영향이다. [^s12]

## 2. 게임 규칙으로 옮기기 (직관적이고 단순하게)

설계 원칙("모든 요소는 배치의 속성 하나를 한 단계에서 바꾼다")대로 한 줄씩:

| 보이는 단서 | 규칙(노트에 적힐 문장 후보) | 배치에서 바뀌는 것 | 플레이어가 바꿀 행동 |
|---|---|---|---|
| 큰 콩 / 작은 콩 | "큰 콩은 속이 늦게 따라온다." | 겉과 속 차이 +1 | 처음 불을 세게, 또는 크랙 뒤를 조금 길게 |
| 들쭉날쭉 | "섞인 콩은 같이 익지 않는다." | 한 배치 안에 덜 익은 콩과 탄 콩이 생김 | 중간에서 빼기, 또는 체(장비)로 고르기 |
| 내추럴 (꼬리표: 단내) | "단내 나는 콩은 첫 불에 잘 그을린다." | 센 불에서 겉 그을림 +1 | 처음 불을 낮게, 바람을 조금 |
| (볶은 뒤) 혼자 하얀 콩 | "혼자 하얀 콩은 땅콩 맛을 낸다." | 결점 → 단맛·산미 깎임 | 식힘판에서 골라내기 |

- 지금 있는 규칙(`hard` 단단한 콩, `soft` 무른 콩, `wet` 젖은 콩)과 겹치지 않게 한다. "단단함/무름"은 손으로 만지는 단서로 남기고, "크기"는 눈 단서로 따로 둔다.
- 숫자 싸움이 아니게: 플레이어가 보는 건 "속이 아직 연해요", "겉만 진해요" 같은 말과 그림이다. 숫자는 지금처럼 "숫자와 그래프로 보기"에 접어 둔다.

### 겉과 속 보기
- 볶는 중 "샘플 스푼 꺼내기"에 **반 갈라 보기**를 붙인다. 겉색과 속색 두 칸을 나란히 보여 준다.
- 현장에서도 통째 색과 간 가루 색의 차이로 겉과 속 차이를 본다. 게임에서는 "반으로 가른 콩" 그림 하나로 바꾼다. [^s8]
- 시음 화면의 원인 줄에 "겉은 밀크초콜릿색인데 속은 아직 연해서 풀냄새"처럼 잇는다.

### 선별 (Dots 시연판과의 관계)
- Dots가 만든 볶기 전 3D 선별(결점 7종, SCA 점수)은 현장감이 크다. 하지만 정해 둔 것 중 "너무 어렵지 않게", "사용자는 커피를 모른다"와 부딪칠 수 있다. [^q2]
- 제안하는 순서:
  1. 처음: **볶은 뒤 식힘판에서 혼자 하얀 콩 골라내기.** 볶은 뒤가 더 잘 보이고(근거 있음), 누구나 "혼자 색이 다르다"는 걸 안다. [^s9]
  2. 안목이 오르면: 볶기 전 선별을 연다. 처음엔 눈에 띄는 셋(돌·이물질, 깨진 콩, 벌레 먹은 콩)만.
  3. 더 오르면: 결점 이름을 다 아는 단계(Dots의 7종, SCA 점수).
- Dots 시연판 코드는 아직 저장소에 없어서, 2·3단계는 그 코드가 올라온 뒤 붙인다.

## 3. 다음 한 건: 같은 주문, 로트 두 개
Dots 노트의 범위를 그대로 따르고, 바꾸는 것을 하나로 정한다.

- **주문**: 화요일 "레몬처럼 산뜻, 단맛이 받쳐 줘야" (지금 시연판 그대로).
- **로트 A**: 지금 쓰는 워시드 하나.
- **로트 B**: 같은 농장의 내추럴. **바꾸는 것은 "첫 불에 그을리기 쉬움" 하나뿐.** 크기, 수분, 맛 기본값은 A와 같게 둔다.
- **이어지는 단서 셋**: 볶기 전 냄새 꼬리표 "단내" → 볶는 중 가장자리가 먼저 진해짐(반 갈라 보면 겉과 속이 벌어짐) → 시음에서 "끝맛이 재 같고 떫어요".
- **완료 판단(해 보고 이렇게 느껴지면 성공)**: 로스팅을 모르는 사람이 그래프 없이 첫 주문을 끝내고, 두 번째 로트에서 "단내가 나서 처음 불을 낮췄다"처럼 무엇을 보고 무엇을 바꿨는지 자기 말로 말할 수 있다.
- **재는 법**: `bands.js`에 로트 B를 넣어, "처음 불을 낮추는" 조합이 로트 B에서만 성공률을 올리는지 본다. 기존 납품 숫자는 바꾸지 않는다.

## 정할 것 (Charlie)
1. 선별을 **볶은 뒤 하얀 콩 골라내기**로 먼저 시작하고, 볶기 전 결점 선별은 안목이 오르면 여는 순서가 괜찮을까요?
2. 로트 두 개 비교판을 이 기획대로 만들어도 될까요?

## 역할 나눔 (2026-12-08, Charlie)
"지피티 닷은 검증하고 조금 정리하는 용도로 하고 깊은 리서치 같은 경우는 여기서 하는 게 나을 것 같아" [^q3]
→ 깊은 리서치와 기획은 Claude가 이 대화에서 하고, GPT Dots는 검증과 가벼운 정리를 맡는다.

[^q1]: `experiments/2026-12-07-one-week/src/core.js` BEANS의 `look.size`, `look.even`, `look.kind`, `look.defects`는 그림과 꼬리표에만 쓰이고, `step`/`cup`/LAWS 어디에도 쓰이지 않음. 2026-12-08 `grep -n "\.size\|\.even\|\.kind\|\.defects" core.js`로 확인.
[^q2]: `docs/decisions.md` (2026-12-07) "너무 어렵지 않게. 수치 싸움이 아니라 '생두가 크면/축축하면 이렇게'처럼 직관적이고 단순한 규칙." / Charlie 2026-12-07: "사용자는 커피를 모를 거야".
[^q3]: 2026-12-08 대화, Charlie 원문(띄어쓰기만 고침).
[^s1]: Cropster Firescope 로스팅 리뷰 두 건(파카마라 내추럴): 큰 스크린 때문에 기준 프로필보다 투입 온도를 약 10℃ 올림. https://eng.firescope.cropster.com/review/panama-garrido-highland-mamacata-pacamara-natural , https://eng.firescope.cropster.com/review/colombia-las-margaritas-pacamara-natural . 파카마라 크기: World Coffee Research https://varieties.worldcoffeeresearch.org/varieties/pacamara
[^s2]: Q 그레이더 학습 자료(스크린 크기와 밀도): 섞인 크기·밀도는 고르지 않게 익고, 큰 콩은 속이 덜 익기 쉬움. https://open-exam-prep.com/study-guides/sca-q-grader/green-coffee-grading-defects/screen-sizing-density
[^s3]: Coffee Hero, "Screen size and density": 크기가 섞이면 큰 콩에 맞추면 작은 콩이 넘어감. https://coffeehero.com.au/blogs/news/screen-size-and-density
[^s4]: Sucafina 샘플 로스팅 프로필: 내추럴은 당이 많아 열을 쉽게 받고 크랙 뒤를 더 부드럽게 다룸, 워시드는 크랙에 더 많은 에너지를 견딤. https://sucafina.com/na/news/sample-roasting-profiles-updated
[^s5]: Perfect Daily Grind, 실험 가공 로스팅(2021): 당 농도가 높을수록 열을 더 흡수해 프로필 조절이 까다로움. https://perfectdailygrind.com/2021/06/coffee-roasting-experimental-processing-methods/
[^s6]: Hacea, 과테말라 파카마라 내추럴 로스팅 기록: 380°F와 405°F 투입 비교, 내추럴이 높은 열에 "분명히 더 민감", 405°F에서 재·떫음. 워시드는 같은 온도에서 문제 없음. 두 판의 가스 조절이 다름. https://haceacoffee.com/blogs/roasting/roast-approach-guatemala-acatenango-finca-el-mirador-pacamara-natural
[^s7]: Fadai 외, "A heat and mass transfer study of coffee bean roasting", 2016 (Int. J. Heat and Mass Transfer 투고본): 마르는 경계가 겉에서 속으로 들어가며 콩을 바깥 마른 층과 안쪽 젖은 층으로 나눔. https://ora.ox.ac.uk/objects/uuid:c2433f0b-fc40-4d7c-a207-5453349f6f91
[^s8]: Barista Hustle, "Roast development and colour": 속은 늘 겉보다 늦음. https://baristahustle.com/roast-development-and-colour ; 통째 색과 간 가루 색의 차이를 재는 현장 관행(포럼, 일화). https://www.home-barista.com/coffees/onyx-now-lists-actual-agtron-roast-level-now-has-service-charges-t86447-60.html
[^s9]: Barista Hustle, 볶은 뒤 선별: 퀘이커는 볶은 뒤 창백해서 눈에 띄고 생두 상태에선 늘 보이지는 않음. Rabelo 외(2021): 한 잔에 퀘이커 7개면 점수가 크게 떨어짐. https://www.baristahustle.com/?p=399132
[^s10]: Scott Rao, "Quakers and Optical Sorting" (2024): 땅콩 맛, 어떤 것은 한 잔을 망침. https://www.scottrao.com/blog/2024/3/6/optical-sorting ; 워시드는 물에 띄워 가르는 과정에서 덜 익은 콩이 많이 빠짐. https://greencoffeecollective.com/blogs/learn/quakers-coffee
[^s11]: Barista Hustle, 밀도와 경도: Gagné(2019) 측정에서 밀도 차이는 작고 경도 차이는 큼. 볶음 영향은 연구가 거의 없음. https://www.baristahustle.com/?p=401522
[^s12]: Baggenstoss, Perren, Escher (2008), "Water content of roasted coffee: impact on grinding behaviour, extraction, and aroma retention", Eur Food Res Technol. https://www.research-collection.ethz.ch/bitstream/handle/20.500.11850/15069/217_2008_Article_852.pdf
