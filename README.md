# 2027 새해 인사

휴대폰으로 보는 3D 픽셀아트 새해 인사 페이지입니다. three.js로 실시간으로 그립니다.

```
npm install
npm run dev       # http://localhost:5227
npm run build     # dist/
npm run single    # 두 번 눌러 여는 파일 하나(미리보기.html)로 만들기
npm run model     # Blender로 모델을 다시 만들기 (예: BLENDER=/Applications/Blender.app/Contents/MacOS/Blender npm run model)
```

- 받는 분, 보내는 사람, 한마디는 주소의 `#` 뒤에 담깁니다. `/make/`에서 링크를 만듭니다. 저장소와 서버에는 남지 않지만, 링크를 가진 사람은 읽을 수 있습니다.
- 장면의 시간은 `src/timeline.js`, 문구는 모두 `src/content/text.json`에 있습니다(링크 만들기 페이지 제외).
- 확인용 주소: `?t=22`(22초로 이동), `?phase=ask`, `?phase=dance&p=3`, `?hold`(시간 멈춤)

출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.
