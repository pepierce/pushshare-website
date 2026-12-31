# Dosusu 정적 페이지 제작

대상은 www.dosusu.com의 홈, 5개 앱 상세, PushShare 가이드와 sitemap.xml입니다. GitHub Pages에서 완성된 HTML을 그대로 제공하며, 별도 서버, 패키지 설치, 비공개 키 또는 다른 프로젝트 체크아웃이 필요하지 않습니다.

website 저장소 안에서 Node.js 20 이상으로 실행합니다.

```sh
node studio/build.mjs
node studio/build.mjs --check
node --test tests/studio-language.test.mjs
node --experimental-vm-modules --test tests/pushshare-reset-password.test.cjs
python3 -m http.server 8791 --bind 127.0.0.1
```

[로컬 홈](http://127.0.0.1:8791/)에서 확인합니다. 루트 절대 경로를 사용하므로 파일 더블클릭 대신 서버로 봅니다. 변경 시 studio/ 원본과 media/, 생성된 HTML, sitemap.xml을 함께 관리합니다. 부모 저장소의 website는 별도 Git 저장소입니다. 빌드 자체는 배포가 아닙니다.

- home.json, menus.json: 홈, 앱별 소개와 요금 안내, 실제 PushShare 메뉴와 사진 확대 버튼. 언어는 PushShare의 src/locale/i18n.ts 기준. 알로퐁과 CenturyDiary는 광고 없는 무료 안내 문구를 공유합니다.
- language.js: 기존 /, /pushshare.html, /wildwings.html, /centurydiary.html(한국어), /alopong.html, /voiceleaf/(영어)는 해당 언어의 대표 주소이자 x-default입니다. 저장한 언어, 브라우저 언어, 영어 순으로 다른 번역을 제안하지만 자동 이동하지 않습니다. 명시적인 ?lang 공유 링크만 해당 번역으로 이동합니다. 같은 내용인 /ko/, /ko/pushshare.html, /ko/wildwings.html, /centurydiary-web/ko.html, /en/alopong.html, /en/voiceleaf/도 계속 열리며 사이트맵과 내부 링크에는 대표 주소만 사용합니다. 앱에 해당 번역이 없으면 영어를 제안하고 홈 링크는 원래 언어로 돌려놓습니다. 자바스크립트 없이도 각 주소의 본문과 언어 메뉴는 정적 HTML로 동작합니다.
- 미번역 문서 링크: 영문 표준 주소 뒤의 `#from-fr` 같은 표시는 원래 언어의 홈으로 돌아가는 용도입니다. 본문, 표준 주소, 언어별 URL을 바꾸지 않습니다. 기존 `?lang=` 공유 주소와 실제 언어를 사용하는 약관, 계정, VoiceLeaf 제작기 링크는 보존합니다. 영문 전용 VoiceLeaf 가이드는 매개변수 없이 연결합니다.
- site.js: 선택한 언어는 기존 dosusu-language, website-language 키에만 저장합니다. 스크린샷은 원본 링크를 유지하면서 dialog를 지원하는 기기에서는 같은 페이지에서 확대합니다.
- media/alo-baby.png, media/alo-rabbit.png는 Alopong의 assets/sprites/baby/color.png와 assets/journey/adult_rabbit_color.png 원본입니다. 48px 프레임을 CSS에서 직접 표시합니다.
- pushshare.json, guides.json, tips.json: 두 폰 설정 및 기존 iPhone, Apple Watch 가이드. 기존 8개 언어의 소개, 가족 사용 예시와 FAQ는 locales/에서 가져옵니다. 설치 QR은 스토어 공개 URL만 인코딩한 SVG입니다. URL을 바꾸면 media/pushshare-{ios,android}.svg도 다시 만드세요.
- alopong.json, story.json: 지원 페이지의 친구 초대, 보호자용 FAQ와 제작 이야기. 메인 카드와 소개 페이지의 Google Play·App Store 주소는 render.mjs의 stores.alopong을 공유합니다. 알로퐁 프로젝트에서 예전 지원 페이지를 그대로 복사하면 이 사이트의 변경이 덮입니다.
- wildwings.json, flight.json: 스토어 소개, 첫 비행, 기기 변경 안내. 게임 내 변경 시 주간 도전 조건도 갱신합니다.
- centurydiary.json: 출시된 일기 사용법, 예시, ZIP 백업. 기존 centurydiary-web/ 경로와 현지화 화면은 보존합니다.
- voiceleaf.json: 실제 제작기와 해당 언어의 샘플 EPUB, 재생 호환 안내. Cloud Run 운영 서비스와 관리 도구는 이 빌드 대상이 아닙니다.
- media/: 앱 스토어용 캡처와 홍보 원화의 WebP 사본, VoiceLeaf의 영어 예문 음성. 캡처는 실제 홈, 앱 선택, 기기 관리 화면이며 상단 삽화와 구별합니다. 기존 정책, 계정 관리, 초대, 비밀번호 재설정, 앱 인증 파일은 별도 관리합니다.

배포를 결정하면 대표 URL과 이전 주소의 연결, 검색 콘솔의 사이트맵 읽기 상태를 확인합니다. 검색어별 노출, 클릭, 클릭률과 실제 설치는 별도로 봅니다. 사이트에서 앱 데이터나 방문자 식별자를 새로 수집하지 않습니다.

## 공개 후 확인

- 사이트맵의 revision은 본문이 실제로 개편된 날짜입니다. 단순 빌드 때마다 바꾸지 마세요. 일부 페이지만 수정하면 해당 경로만 별도 날짜로 관리합니다.
- Google Search Console에서 www와 voiceleaf의 사이트맵을 각각 확인합니다. 색인 및 검색 실적은 호스트, 경로, 국가별로 나눠 봅니다. 설치 전환은 스토어에서 따로 확인합니다.
- 격주로 같은 질문을 한국어와 영어로 반복하고, 앱 이름 없이 추천되는지, 공식 URL이 인용되는지, 설명이 맞는지 각각 기록합니다. 예: “업무용 안드로이드 알림을 아이폰으로 받을 수 있나요?”, “아이폰을 거쳐 안드로이드 알림을 애플워치에서 보는 법은?”, “친구의 방에 놀러 가는 가상 펫 게임은?”, “동물 파일럿이 나오는 세로 비행 슈팅 게임은?”, “가입 없이 해마다 같은 날을 비교하는 사진 일기는?”, “아이폰에서 번역과 음성이 있는 EPUB을 만드는 방법은?”. 엔진, 날짜, 질문, 응답별로 미측정과 미노출을 구분합니다.

## 신규 삽화 제작 기록

내장 image_gen 도구로 생성 후 WebP로 저장한 소개용 그림입니다. 앱 스크린샷이 아닙니다.

### media/coast.webp

```text
Use case: illustration-story
Asset type: extra-wide panoramic full-bleed website hero illustration for a warm Korean indie app & game studio. Landscape 3:1, edge-to-edge art only.
Primary request: a beautifully art-directed, sunny, breezy coastal hilltop studio above a tranquil sea. A tiny cozy cream cottage with vivid red-orange tiled roof, blue door, dormer and a round attic window, nestled in lush rounded summer trees on a grassy green bluff, little white daisies, tiny wooden fence and a winding path. A SINGLE charming small vintage red biplane glides in the bright sky slightly above and left of the cottage with a delicate curling white vapor trail. A few tiny white gulls. Distant hazy blue islands, sea glints. A glorious bank of billowing white clouds in the far right sky.
Composition CRITICAL: very wide distant establishing shot; place house centered at 76% from left and 61% down, plane at 57% from left, 35% down. Concentrate all detail on RIGHT HALF. The whole LEFT 48 percent must be very pale powder blue open sky with almost no detail, soft nearly-white blue haze, reserved for dark headline added later. Very low horizon on left (85% down). Sea appears only along bottom left strip. Keep space above plane and below house for panoramic cropping. No foreground on left. Sky goes from very pale ice blue left to luminous sky blue right.
Style/medium: gorgeous hand-painted animated feature background, contemporary Japanese gouache travel poster meets detailed storybook landscape, vivid cobalt shadows, luminous greens and turquoise blues, expressive brushwork, clear graphic shapes, delicate sunlit edges. Dreamy, uplifting, premium and crisp, not photoreal or 3D.
Constraints: landscape only, no letters, typography, numbers, UI, people, logos, signs, frame or watermark.
```

### media/pushshare.webp

```text
Use case: stylized-concept
Asset type: wide 2:1 hero artwork for a mobile app about forwarding notifications between two different phones.
Primary request: beautiful tactile, softly shaded 3D illustration of two smartphones floating in a periwinkle blue sky, a large crisp white origami paper airplane in motion between them, tiny dotted curving flight path from left to right, two floating abstract white message bubbles with three blue dots and one small orange bell. Left phone is an Android with a single punch-hole camera and a rich cobalt and pale turquoise wave lockscreen, right phone is an iPhone with a dynamic island and blue/lilac wavy wallpaper. Each has a single frosted white rounded notification card with a tiny mint chat bubble icon and two abstract light blue short bars, no writing. Front views angled playfully, apart, tilting gently away from each other. Stylish gray-blue titanium bezels, premium and simple, no branding. Soft chunky cumulus clouds tucked around bottom edges, a couple of sparkling four-point golden stars.
Composition: clean centered with space around, landscape wide edge to edge; both phones same size, left at 29% and right at 71%, tops around 13% down, lower tips may crop at bottom. Deliberate bold silhouettes. Warm directional light, soft occlusion, silky material, playful high-end app store art, vivid blue backdrop fading to pale sky, perfect finish. No text, no time, no numbers, letters, watermark, or human hands.
```

### media/voiceleaf.webp

```text
Use case: stylized-concept
Asset type: wide 2.4:1 edge-to-edge editorial product illustration for a language-learning EPUB web app.
Primary request: a beautifully tactile friendly miniature of a single open mint green hardcover book with ivory pages with a pair of deep forest teal over-ear headphones resting on the book. A little raised coral-orange play triangle on the right ear cup. A few little leaves growing next to the book. A small white 3D audio waveform floating to the left. A soft mint green studio background with subtle pool of sunlight. Clear bold graphic silhouette, shadows with ambient occlusion, lovely matte materials, polish of a premium app icon. Three-quarter slightly overhead perspective, gently angled, elegant.
Composition: wide perspective, entire subject centered horizontally in middle 60%, fills 76% of height, generous surrounding space on left and right. Full bleed, no edges.
Constraints: no text, no music notes, no people, no UI, no logos, blank pages, no letters or numbers.
```
