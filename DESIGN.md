# pyeeop-han-jang — 디자인 규칙 (DESIGN.md)

> 화면의 색 · 글꼴 · 간격 · 컴포넌트를 이 문서의 토큰만으로 정한다.
> 최종 갱신: 2026-12-29

## 색 (Color)

- 배경 `--bg #fff7ee`, 표면 `--surface #fffdf9`, 본문 `--ink #2b1d14`, 보조 `--muted #6b5446`, 선 `--line #e7d5c2`.
- 강조 `--accent #b4470c`(구운 주황) · 보조 면 `--accent-soft #fbe3cf`.
- 건너뜀 `--skip-bg #efe9e2` / `--skip-ink #5d534b`, 완료 `--ok-bg #dcefdd` / `--ok-ink #1c4a24`.
- 그라데이션·번지는 그림자·유리 표면을 쓰지 않는다.

## 글꼴 (Font)

- 시스템 글꼴: Pretendard → Apple SD Gothic Neo → Noto Sans KR → Malgun Gothic → system-ui. 외부 글꼴 요청 0.
- 크기: h1 `clamp(1.9rem, 6.2vw, 3.1rem)`, h2 `clamp(1.3rem, 3.6vw, 1.65rem)`, 본문 17px(모바일 16.5px), 인쇄 9.5pt.
- 굵기 400 · 600 · 700 만 쓴다.

## 간격 (Spacing)

- 4px 눈금: 4 · 6 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 28 · 40. 카드 안쪽 16px, 카드 사이 12px.
- 최대 폭 1040px, 좌우 여백 20px(480px 이하 16px).

## 컴포넌트 (Component)

- 단추·입력·선택: 최소 높이 48px, 10px 모서리, 2px 테두리, 초점에서 강조 테두리.
- 단계 카드: 단계 번호(1.5rem 강조) · 제목 · 기한 배지(`2027-01-25 · D-27`) · 규칙 · 할 일 · 담당 · 서류 칩 · 팁 · 공식 링크. 해당 없음 카드는 회색 면 + “해당 없음” 배지.
- 서류 목록: 체크 상자 22px + 이름 + 기관. 해당 없는 서류는 회색 처리.
- 전환은 배경·테두리·색만 0.15s.

## 접근성 (Accessibility)

- 본문 대비 4.5:1 이상(본문 #2b1d14 on #fffdf9 ≈ 14:1, 보조 #6b5446 ≈ 7:1).
- `:focus-visible` 3px 외곽선, 건너뛰기 링크, 단일 `<h1>`, `lang="ko"`, `aria-live` 요약.
- 터치 타깃 44×44px 이상, `touch-action: manipulation`, 확대 차단 금지.
- `prefers-reduced-motion: reduce` 에서 전환·스크롤을 끈다.
- 인쇄(A4)에서 조작부·해당 없음 카드를 숨기고 8단계·서류만 한 장에 담는다.
