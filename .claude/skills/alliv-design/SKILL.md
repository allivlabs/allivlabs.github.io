---
name: alliv-design
description: Use for any visible change to the ALLIV website - the home film, the two otters, a new pose or page, a new product, colours, type or copy. Holds the decided look, what was rejected, how to make a new pose, and how to check and publish.
---

# ALLIV 화면 작업

`python src/build.py`가 모든 페이지를 만드는 정적 사이트다. `main`에 올리면 https://allivlabs.org/ 과 https://allivlabs.github.io/ 에 바로 공개되므로 사용자가 올리라고 할 때만 올린다. 저장소도 공개이니 비공개 저장소, 서버 주소, 키, 내부 사정을 적지 않는다. GitHub Pages 설정에 도메인을 등록하지 않는다. `allivlabs.github.io`가 새 주소로 넘어가면 `connect/`의 로그인 설정이 깨질 수 있다. `allivlabs.org`는 Cloudflare Worker `alliv-home`이 같은 내용을 보여 준다.

## 정해진 것

- 주인공은 봉제 인형 해달 한 쌍이다. 큰 주황 해달과 작은 크림색 해달. 머리와 몸이 목 없이 한 덩어리이고, 팔은 아주 짧고, 눈은 로고의 "ll"에서 온 짧은 세로 막대, 입은 작은 미소다. 수염과 옷은 없다.
- 홈은 한 편의 시퀀스다. 물은 하나이고, 같은 해달 둘이 스크롤을 따라 자세와 자리를 바꾼다: 나란히 떠 있기, 멀리서 반기기(Meet), 마주 보고 이야기하기(Talk), 노을빛 물에서 같은 크기로 손잡고 잠들기(Grow).
- 자세는 겹쳐 사라지지 않고 한 번에 바뀌며 살짝 튄다. 얼굴 두 개가 겹쳐 보이면 안 된다.
- 다른 페이지도 같은 물과 해달이다. 페이지마다 자세 하나, 글은 왼쪽, 해달은 오른쪽. 물은 페이지 끝까지 이어지고 바로 주황 하단으로 넘어간다.
- 긴 글(Privacy, Terms)은 물 위에 얹지 않고 연한 살구색 바탕에 둔다.
- 글꼴은 Wanted Sans, 주황 `#ff5a36`, 글자 `#2a0f0a`. 큰 제목은 영어, 설명은 영어와 한국어를 함께 쓴다.
- 아직 제품이 없으면 없다고 적는다. 없는 제품, 숫자, 후기를 만들지 않는다.

## 거절된 것

| 거절 | 대신 |
|---|---|
| 코드로 그린 털 해달(긴 몸, 큰 눈, 사람 같은 팔) | 이미지 생성으로 만든 봉제 인형 |
| 조사 없이 캐릭터부터 그리기 | 인기 있는 실제 예를 그림으로 먼저 보고 시안 비교 |
| 칸마다 꽉 찬 사진을 이어 붙인 홈 | 하나의 물 위에서 이어지는 시퀀스 |
| 사진 아래로 보이는 흰 바탕 | 끝까지 이어지는 물 |
| 늦게 뜨는 물 | 물을 가장 먼저 받고, 안 보이는 자세는 나중에 받기 |

새로 거절된 것은 이 표에 더하고, 같은 문제가 있는 곳을 모두 함께 고친다. 이미 있는 다른 해달 캐릭터와 닮아 보이지 않게 한다.

## 어디를 고치나

- `src/build.py`: 글, 메뉴, 페이지. `ONE`이 페이지마다 쓰는 자세다. `index.html` 같은 결과물은 직접 고치지 않는다.
- `src/site.js`: `FILM`은 홈 네 장면의 자리, 크기, 기울기(PC `wide`, 휴대폰 `tall`), `ONE`은 다른 페이지의 자리, `SEA`는 물 셰이더다.
- `src/products.json`: 제품을 더하면 그 분야 페이지와 Products에 나온다.
- `connect/`는 채널 도구의 로그인 연결 페이지다. 디자인 작업에서 바꾸지 않는다.

## 새 자세 만들기

1. `art/coral-front.webp`와 `art/cream-front.webp`를 참고 그림으로 준다. 한 번에 한 마리, 순초록 `#00ff00` 평평한 배경, 그림자 없이, 정사각형.
2. 문장: "the same designer plush sea otter, same bean body, same velvety fur, same small upright bar eyes, small nose, tiny smile, no whiskers, no clothes. Change only the pose: ..."
3. 초록을 투명으로 바꾸고 털 끝의 초록 기운을 지운 뒤 몸에 맞게 자른다. 너비 900~1000, webp 품질 78로 `art/<coral|cream>-<자세>.webp`에 둔다. 한 장 170KB 안쪽.

## 확인

1. `python src/build.py` (Windows 는 `PYTHONUTF8=1`).
2. PC, 태블릿, 휴대폰 크기에서 홈을 처음부터 끝까지 내리고, 모든 페이지를 눈으로 본다.
3. 움직임 줄이기 설정, 스크립트를 못 받은 경우, 느린 인터넷에서 물이 먼저 뜨는지 본다.
4. 올린 뒤 실제 주소를 다시 연다.
