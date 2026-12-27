# 2027 새해 인사

**[새해 인사 바로 보기](https://devbychan.github.io/new-year-2027/)**

휴대폰으로 보는 3D 픽셀아트 새해 인사 페이지입니다. three.js로 장면을 실시간으로 그립니다.

```
npm install
npm run dev       # http://localhost:5227
npm run build     # dist/
npm run photos    # 한 해 사진을 줄이고 암호화해 public/photos/에 넣기 (macOS)
npm run single    # 두 번 눌러 여는 파일 하나(미리보기.html)로 만들기
npm run card      # Blender로 첫 화면의 인사카드를 다시 만들기 (BLENDER 지정은 아래와 같음)
npm run model     # Blender로 모델을 다시 만들기 (예: BLENDER=/Applications/Blender.app/Contents/MacOS/Blender npm run model)
npm run props     # Blender로 리캡의 사진별 소품을 다시 만들기 (BLENDER는 위와 같음)
```

- 받는 분, 보내는 사람, 한마디는 주소의 `#` 뒤에 담깁니다. `/make/`에서 링크를 만듭니다. 저장소와 서버에는 남지 않지만, 링크를 가진 사람은 읽을 수 있습니다. 춤 장면 문구에 적어 둔 두 사람의 이름은 저장소에 공개됩니다.
- 한 해 사진은 암호화된 파일로만 들어 있습니다. 여는 열쇠는 저장소에 없고, 링크의 `#` 뒤에 있습니다. 열쇠가 없는 링크에서는 사진 구간을 건너뜁니다.
- 본편의 시간은 `src/timeline.js`, 리캡의 시간은 `src/recap/recap.js`, 인사 페이지의 문구는 `src/content/text.json`에 있습니다.
- 카드를 누르고 5.4초가 지나면 본편이 시작됩니다. [장면별 시간표](docs/PLAN.md#4-타임라인)를 참고하세요.
- 확인용 주소: `?phase=card&p=4.9&hold`(섬마을), `?t=7`(첫 폭죽), `?t=34.3`(세배 직전), `?phase=ask`, `?phase=dance&p=3`, `?phase=year&p=20`(리캡 20초, 사진 열쇠가 있는 링크에서만), `?hold`(시간 멈춤)

출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.
