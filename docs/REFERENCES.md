# 2027 새해 인사 페이지: 레퍼런스 정리

리캡 구간 레퍼런스는 [아래](#2026-리캡-구간-레퍼런스)에 있음.

조사일: 2026-12-26

## 목표

- 1월 1일에 보낼 감사 인사 + 새해 인사 페이지 (GitHub Pages 배포)
- 받는 분: 양가 부모님
- 보는 기기: 주로 휴대폰
- 출발점: 컬러 ASCII 산타가 춤추고, 아래에서 위로 렌더링 코드가 올라가는 화면
- 2027년은 정미년, 붉은 양의 해

## 레퍼런스 5개

| 순위 | 이름 | 모습 | 새해 인사로 바꾼다면 | 걸리는 점 |
|---|---|---|---|---|
| 1 | pelican.ride: [데모](https://chetaslua.github.io/pelican-ride/), [코드](https://github.com/ChetasLua/pelican-ride) | 컬러 ASCII 펠리컨이 노을 앞에서 자전거를 타는 3D 장면 | 일출 앞에서 춤추는 붉은 양 + 올라가는 실제 코드 | 양을 수식으로 직접 만들어야 함 |
| **2 (선택)** | Pixel Art Lightning Farm: [데모](https://iamtechartist.com/pixel-art-lightning-farm/), [코드](https://github.com/iamtechartist/pixel-art-lightning-farm) | Blender로 만든 픽셀아트 농장 섬 | 눈 덮인 언덕의 양, 탭하면 불꽃놀이 | 3D 모델링 작업이 많음. 제작자 이름과 로고는 교체 필요 |
| 3 | Spark: [데모](https://sparkjs.dev/examples/#splat-transitions), [코드](https://github.com/sparkjsdev/spark) | 사물이 입자로 흩어졌다가 다른 사물로 변함 | 양 → "감사합니다" → "새해 복 많이 받으세요" | 파일이 무거울 수 있음. 한글 미확인 |
| 4 | WebGPU Gommage: [데모](https://tympanus.net/Tutorials/WebGPUGommage/), [기사](https://tympanus.net/codrops/2026/01/28/webgpu-gommage-effect-dissolving-msdf-text-into-dust-and-petals-with-three-js-tsl/), [코드](https://github.com/WallabyMonochrome/WebGPU-clair-obscur-gommage-codrops) | 글자가 먼지와 붉은 꽃잎으로 흩날림 | "2026 감사했습니다"가 꽃잎이 되고 2027 인사가 나타남 | 구형 휴대폰에서 안 될 수 있음. 한글 글꼴 작업 필요 |
| 5 | horizon: [데모](https://sidddevz.github.io/horizon/), [코드](https://github.com/SiddDevZ/horizon) | ASCII 블랙홀이 글자를 빨아들임 | 2026년이 빨려 들어가고 2027년이 터져 나옴 | 거의 흑백. 한글 미확인 |

5개 모두 MIT 라이선스. 코드를 가져다 쓰면 저작권 표시를 남겨야 함.

## 함께 참고할 것

- [World](https://aem1k.com/world/): 화면의 코드가 바로 그 지구본을 그리는 코드. 라이선스 표시가 없어 아이디어만 참고.
- [webgl-ascii-hero](https://github.com/egorshest/webgl-ascii-hero): 3D 모델을 컬러 ASCII로 변환. MIT지만 포함된 모델은 데모용이라 사용 불가.
- Quaternius 양 모델: **쓰지 않음.** 모델 페이지에는 CC0로 표시되어 있지만, [제작자 사이트의 라이선스](https://quaternius.com/license.html)가 파일 재배포를 금지함. 양은 직접 만듦.

## 결정

2026-12-26: 2번 Pixel Art Lightning Farm으로 확정. **또렷한 3D 픽셀아트 그림체**와 픽셀 처리 코드(MIT)를 이어받고, 분위기만 동물의 숲처럼 밝고 포근하게 바꿈. 이야기는 새로 정함. 자세한 내용은 [PLAN.md](PLAN.md) 참고.

### 2026-12-27 표지와 버튼

- 금색 틀과 福 인장이 달린 양문형 인사카드를 Blender로 만들었다. 문을 열면 풍등과 반딧불이가 떠 있는 섬마을이 보인다.
- 금테 옻칠, 나무 현판, 통통 블록, 한지 두루마리 네 시안 중 한지 두루마리를 골랐다. 한지의 결, 비단 테두리, 나무 봉을 코드로 그렸다.
- 아래에서 검토한 여행지별 섬은 리캡 기획에 관한 내용이다. 작은 섬 여섯 개는 카드가 열릴 때 나타나고, 첫인사 장면에서 화면 밖으로 멀어진다.

## 아직 확인하지 못한 것

- 5개 모두 휴대폰 성능 미확인 (pelican.ride는 Mac에서 약 52fps)
- Spark와 Gommage는 움직이는 모습을 직접 보지 못함 (예제 코드와 기사로 확인)
- 산타 예시의 원본은 찾지 못함

---

# 2026 리캡 구간 레퍼런스

조사일: 2026-12-27

## 목표 (2026-12-27 수정)

처음에는 해외 여행지 5곳을 섬으로 만들려고 했다. 사진을 받아 보니 대부분 국내 나들이와 일상이고, **32장을 전부 날짜순으로** 보여 주는 것이 가장 중요해졌다. 그래서 "많은 사진을 어떻게 다 보여 줄까"를 기준으로 같은 레퍼런스를 다시 검토했다. 구성은 [RECAP.md](RECAP.md) 참고.

## 다시 판단한 결과

| 이름 | 처음 판단 | 지금 판단 |
|---|---|---|
| Motion: TSL particle morph | 섬이 사진으로 바뀌는 전환 | **뺌.** 모든 사진을 처음부터 선명하게 보여 주고, 대표 6장은 1초씩 더 길게 보여 줌 |
| Polaroid Timeline | 마지막에 사진이 모이는 장면 | **중심으로 올림.** 캡션을 적을 자리가 있는 폴라로이드가 32장의 기본 모양 |
| Storytelling Map | 섬과 섬을 잇는 비행기 자국 | **뺌.** 장소 이동보다 날짜 흐름이 중요해짐 |
| Odessis | 장면을 끊지 않고 카메라로 잇기 | **생각만 사용.** 마당 하나를 떠나지 않고 계절과 사진별 장면만 바꿈 |
| PamPam 여행 리캡 | 장소를 하나씩 추가 | **순서만 사용.** 한 번에 한 장, 날짜순 |

## 새로 찾은 것

| 이름 | 모습 | 판단 |
|---|---|---|
| [3D four seasons](https://www.ui-skills.com/skills/mengto/3d-four-seasons) | 한 장소를 그대로 두고 사계절만 바꾸는 3D 장면 만드는 법 | **사용.** 마당의 계절 바꾸기와 같은 생각. 검색 결과 요약만 확인 |
| [Google Photos 연말 리캡](https://techcrunch.com/2025/12/03/google-photos-2025-recap-turns-to-gemini-to-find-your-highlights) | 한 해 사진을 하이라이트와 통계로 정리 | **반대로 감.** 고른 몇 장이 아니라 전부 보여 줌 |
| [Infinite Tunnel](https://framer.com/marketplace/components/infinite-tunnel/) | 사진 카드가 터널처럼 날아옴 | **뺌.** 화려하지만 사진이 지나가 버려 캡션을 읽을 수 없음 |
| [3D Endless Gallery](https://www.framer.com/marketplace/components/3d-endless-gallery/) | 공중에 뜬 사진 사이를 돌아다님 | **뺌.** 폰에서는 사진이 작고 순서가 없음. 유료(12달러) |
| [WebGL Infinite Image Gallery](https://www.cssscript.com/webgl-gallery-concave-distortion/) | 끝없이 끌어서 보는 사진 격자 (MIT) | **뺌.** 직접 넘겨 보는 "사진첩"은 단순한 넘기기로 충분 |

2026-12-27: 이 판단대로 구성 확정. 아래 표는 첫 시안 때의 조사 기록이다.

## 레퍼런스 5개

| 이름 | 모습 | 리캡에서 쓸 곳 | 확인한 범위, 걸리는 점 |
|---|---|---|---|
| [Motion: TSL particle morph](https://motion.dev/examples/js-three-tsl) | 사진 색을 가진 점들이 지구본과 사진 사이를 오가고, 점이 자리를 잡으면 진짜 사진이 나타남 | 섬 → 굵은 픽셀 → 진짜 사진 전환 | 페이지와 코드 일부 확인. WebGPU용 three.js 코드라 그대로 쓰지 않고 방식만 참고 |
| Storytelling Map: [데모](https://tympanus.net/Development/StorytellingMap/), [제작 기사](https://tympanus.net/codrops/2015/12/16/animated-map-path-for-interactive-storytelling/), [소개 글](https://www.gigazine.net/gsc_news/en/20250309-storytelling-map/) | 아이슬란드 여행 경로 선이 그려지며 장소마다 사진과 이야기가 나옴 | 비행기의 점선 자국이 섬과 섬을 이음 | 소개 글만 확인. 데모와 제작 기사는 열어 보지 못함 (데모는 접속 확인 화면에 막힘) |
| [Polaroid Timeline](https://www.framer.com/marketplace/components/polaroid-timeline/) | 휘어진 줄에 폴라로이드 사진이 걸려 있음 | 마지막에 사진이 한 화면에 모이는 장면 | 상품 페이지 확인. 유료(14달러) 부품이라 모양만 참고 |
| [Odessis](https://discourse.threejs.org/t/odessis-one-reversible-three-js-city-across-eight-chapters/93981) | 도시 하나 안에서 카메라가 여덟 장면을 이동 | 장면을 끊지 않고 카메라로 잇기, 세로 화면 구도를 따로 잡기 | 제작자 글만 확인. 작품은 열어 보지 않음 |
| [PamPam 여행 리캡](https://www.pampam.city/blog/how-to-make-a-travel-recap) | 지도 위에 다녀온 곳을 하나씩 추가 | 여행지를 순서대로 하나씩 보여 주는 구성 | 글 확인. 지도 서비스라 코드는 쓰지 않음 |

코드를 그대로 가져다 쓸 것은 없음. 모두 연출만 참고하고, 화면은 지금 페이지의 픽셀 처리로 직접 만듦.

## 찾아봤지만 뺀 것

- [Isometric NYC](https://cannoneyed.com/isometric-nyc/): 뉴욕 전체를 비스듬히 내려다본 픽셀아트 지도. 그림체를 참고하려 했으나 화면이 다 불러와지지 않아 확인하지 못함.
- [Polarsteps Unpacked](https://www.polarsteps.com/news/polarsteps-unpacked-and-2025-travel-report-the-year-in-travel): 한 해 여행을 정리해 주는 앱 기능. 앱 안에서만 볼 수 있어 화면을 확인하지 못함.

## cinetic 스킬에서 가져온 원칙

- 읽을 곳은 한 번에 하나
- 전환마다 이어 주는 물건 두기 (사진 → 하트, 폭죽 → 해돋이)
- 다섯 장면의 길이와 색을 똑같이 반복하지 않기
