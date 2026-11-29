# 로봇 상자 공장 · 인트로 영상 프롬프트 (Gemini 옴니, 15초 한 편)

영상 하나(최대 15초)로 이야기 전체를 담는 프롬프트예요. 참고 그림은 게임에 실제로 쓰인 3D 모델을 Blender로 다시 찍어 한 장에 모아 둔 거예요(`docs/ref/`).

## 올릴 참고 그림 (딱 3장)

| 순서 | 파일 | 들어 있는 것 |
|---|---|---|
| 이미지 1 | `docs/ref/1_couriers.png` | 택배 기사 4명 (왼쪽부터 노란 안전모·형광 조끼 남자, 초록 제복·모자 여자, 청록 점퍼·주황 배달 가방 남자, 남색 코트·모자 여자) |
| 이미지 2 | `docs/ref/2_boxbot.png` | 공장 로봇 팔 박스봇(청록 몸통·주황 팔·집게로 상자를 듦)과 골판지 상자 |
| 이미지 3 | `docs/ref/3_truck_pets.png` | 택배 트럭, 고양이, 강아지, 골판지 상자 |

이미지를 이 순서대로 올리고 아래 프롬프트를 붙여 넣어요.

## 프롬프트 (그대로 붙여 넣기)

```
15-second animated intro for a cozy kids' parcel-factory management game. Reference images: image 1 shows four delivery workers in a row (a man in a yellow hard hat and hi-vis vest holding a blue rolled blueprint, a woman in a green uniform and green cap with a brown satchel and small parcel, a man in a teal jacket and dark cap with an orange delivery backpack, a woman in a long navy coat and navy cap with a pocket watch); image 2 shows the factory robot arm "Boxbot" (teal body with two hex-bolt eyes, orange mechanical arm with gold rings and a claw gripper holding a cardboard box) next to a brown cardboard box; image 3 shows a gray-white delivery box truck, a brown-and-white cat, a black-white-tan collie dog, and a brown cardboard box. Stylized low-poly 3D animation exactly matching the reference images: faceted flat-shaded polygons, soft warm lighting, gentle miniature diorama feel, warm cream and mint-teal color palette, smooth cheerful motion. Setting: a bright cozy parcel factory with mint walls, a wooden workbench, a corrugated-cardboard cutting table, a tape machine, shelves, and a conveyor belt leading outside to the truck. Cinematic 16:9. No subtitles, no logos, no watermark, and no text anywhere except the final title card described in the last beat. Every character, the robot, the truck and the boxes must look exactly like the reference images.

0-3s MORNING: Slow push-in through the factory door at sunrise. The orange arm of Boxbot wakes up, its two hex-bolt eyes blink on, and it waves its claw hello. Warm light, dust sparkles, a stack of order notes flutters down onto the workbench.

3-6s CUT AND FOLD: Fast, satisfying montage. The hard-hat worker draws lines on a sheet of flat corrugated cardboard, a cutter slices out a cross-shaped box net, and the flat net folds up by itself, face by face, into a perfect 3D box with a pop and small paper confetti. Close-up shots, snappy rhythm.

6-9s TAPE AND PACK: The teal-jacket courier with the orange backpack presses a button on the tape machine and a strip of tape slides out; the green-uniform woman presses tape along the box edges one by one, each edge flashing a soft highlight. The navy-coat woman sticks a white shipping label on the top face and checks her pocket watch. Boxbot's claw lifts the finished box and sets it on the conveyor belt.

9-12s DELIVERY RUSH: Boxes of many sizes ride the conveyor belt out the door. The delivery truck honks and backs up to the loading dock, the cat naps on a box while the collie dog trots beside the belt wagging its tail. Boxbot loads box after box into the truck in a quick rhythm, all four workers cheering and high-fiving.

12-15s FINALE: The truck's back door slides shut with a bounce and the truck drives off down the road into the sunrise with a happy honk. Camera pulls up and back to show the whole cozy factory in warm light, workers and Boxbot waving, then soft sparkles gather in the center and the title appears in large, clean, bold white Korean letters with a soft warm orange outline: "로봇 상자 공장" (read as Ro-bot Sang-ja Gong-jang). The title text must be spelled exactly "로봇 상자 공장", sharp and perfectly readable, and stay on screen for the last 2 seconds while the sparkles twinkle and the light gently pulses, with the last frame looking almost the same as the frame 2 seconds earlier so the ending can loop seamlessly. Cheerful, cozy, satisfying.
```

## 영상 만든 뒤 할 일

1. 3~4개 뽑아서 참고 그림과 가장 비슷한 것을 골라요. 기사 4명이 한꺼번에 나오는 구간(6~12초)이 가장 흐려지기 쉬워요. 마음에 안 들면 그 구간 설명을 기사 2명으로 줄여 다시 뽑아요.
2. 영상 AI는 한글을 깨뜨리는 일이 많아요. 제목 글자가 틀리게 나오면 프롬프트 마지막 문장을 "title card with a clean empty space in the center"로 바꿔서 다시 뽑고, 제목은 편집 앱(캡컷 등)에서 흰색 굵은 글씨로 직접 얹어요. 아래에 `Created by gamtudyssam using AI`를 작게 넣어요.
3. 영상 속 사람은 게임 3D 모델이에요(실제 사람·학생 얼굴 아님). 그래도 영상에 실제 사람처럼 보이는 얼굴이 나오면 다시 뽑아요.
4. 게임에 넣을 때: 720p mp4(가능하면 5MB 이하)로 줄이고, 첫 터치 뒤에 재생하고, `건너뛰기` 버튼 + 같은 화면 확인 창, 끝나면 마지막 장면 반복 + `계속하려면 아무 조작이나 하세요`를 둬요(전역 인트로 영상 가이드). 코드는 영상 파일이 생긴 뒤에 붙여요.
5. 출처: `credits.html`과 `THIRD-PARTY-NOTICES.txt`에 "인트로 영상: Gemini(Veo)로 제작"을 적어요. 참고 그림에 쓴 3D 모델은 이미 출처 페이지에 있는 Polyfork·KayKit 항목이에요.

## 이야기 한 줄

신입 택배 기사들이 박스봇과 함께 주문 쪽지를 받는다 → 골판지를 잘라 전개도를 접어 상자를 만든다 → 테이프와 송장으로 포장한다 → 트럭에 실려 출고, 공장에 제목이 뜬다.
