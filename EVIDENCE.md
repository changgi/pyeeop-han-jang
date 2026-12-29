# EVIDENCE — 폐업 한 장 (pyeeop-han-jang)

> 이 저장소의 숫자·규칙·화면이 어디서 왔고 어떻게 확인했는지 남긴다. 2026-12-29.

## 1. 데이터·규칙 출처 (공개 안내)

| 항목 | 내용 | 확인 |
| --- | --- | --- |
| 8단계 체크리스트 | `data/checklist.js` `steps` 8개 | `tests/test_engine.py::test_eight_steps_fourteen_docs` |
| 서류 14종 | `data/checklist.js` `docs` 14개(D01~D14), 모든 단계가 참조 | `test_every_step_docs_exist_and_all_docs_used` |
| 공식 출처 링크 | 홈택스 `hometax.go.kr`, 정부24 `gov.kr`, 4대보험 정보연계센터 `4insure.or.kr`, 건강보험 EDI `edi.nhis.or.kr`, 고용노동부 `moel.go.kr`, 국가법령정보센터 `law.go.kr`, 우체국 `epost.go.kr` — 모두 `https://` | `test_links_are_https` |
| 기한 규칙 | 폐업+30일 · 일반 분기 종료일+25일 · 간이 다음 달 말일(1/31) · 면세 다음 해 2/10 · 4대보험 다음 달 15일 · 퇴직금 14일 · 종소세 다음 해 5/31 | `test_deadline_rules` · `test_all_20_scenarios_exact` |
| 기준일 | 2026-12-29 고정(D-day 계산이 회차마다 같게) | `data/checklist.js` `defaultToday` |

- 규칙은 공개 기관 안내를 보고 사람이 정리한 것이며 **세무·법률 자문이 아니다**. 정확한 신고일·판단은 세무사·관할 세무서·구청 확인이 필요하다(페이지·README·인쇄물에 명시).
- 개인정보·실명 0 — 페르소나는 ‘가상’으로 표시.

## 2. 실측 재현

| 명령 | 결과(2026-12-29) |
| --- | --- |
| `python3 -m unittest discover -s tests` | 11 tests OK |
| `python3 scripts/benchmark.py` | 시나리오 20건 · 단계 8 · 서류 14 · 앱 빠진 단계 0/136 · 빠진 서류 0/206 · 정확 20/20 · 평균 240.9초 · Baseline 빠진 단계 44/136 · 빠진 서류 121/206 · 2700초 |
| `python3 scripts/benchmark.py --gate --no-write` | GATE PASS |
| `python3 scripts/verify_doc_sync.py --gate` | DOC SYNC PASS — 14개 숫자 × 3개 문서 |
| `LD_LIBRARY_PATH=/workspace/pwlibs python3 scripts/make_screenshots.py` | E2E PASS 13 checks (Chromium) |
| `ui-craft-harness verify_ui_craft.py --file index.html --strict` | CORE 6/6 · EXT 9/9 · craft_score 100.0 A+ · GATE 3/3 PASS |
| `ui-craft-harness slop_scan.py check --path . --gate` | fail 0 · warn 0 · info 0 |
| `agentic-repo-standard repo_standard.py lint` | PASS 100.0 (RS-1~RS-10) |

## 3. 화면 증빙 (`docs/screenshots/`)

| 파일 | 내용 |
| --- | --- |
| `og.png` | 1200×630 공유 카드 (사이트 루트 `og.png` 와 같은 파일) |
| `01-desktop-top.png` · `02-desktop-full.png` | 데스크톱 첫 화면·전체 |
| `03-demo-no-employee.png` | 직원 없음 → 5·6단계 ‘해당 없음’ 카드 |
| `04-demo-general-own.png` | 일반과세자·자가·영업신고 없음 → 서류 10종 · 부가세 기한 2027-01-25 |
| `05-mobile-390-top.png` · `06-mobile-390-full.png` | 390×844 모바일(가로 넘침 0px) |
| `07-mobile-390-demo.png` | 모바일에서 조건 바꾼 결과 |
| `08-print-a4.png` | A4 인쇄 미리보기 |
| `e2e-results.json` | Chromium 자동 점검 13항목 결과 |

## 4. 시험·점검 스크립트

- `tests/test_engine.py` — 8단계·14종·링크 https·시나리오 20건 정확 일치·항상 8단계 반환·Baseline 열세·기한 규칙·D-day 표기·가장 급한 기한·엔진이 외부 요청을 쓰지 않음·면책 문구.
- `scripts/benchmark.py --gate` — 빠진 단계 0, 빠진 서류 0, 정확 일치 20/20, 재현율 1.000, Baseline 보다 나음.
- CI(`.github/workflows/ci.yml`) — gitleaks, 파이썬 구문 검사, 단위 시험, 벤치마크 게이트, 문서 대조, 로컬 서버 200 확인.

## 5. 배포·CI 확인 (2026-12-29)

- 저장소: https://github.com/changgi/pyeeop-han-jang (public, MIT) · 라이브: https://changgi.github.io/pyeeop-han-jang/ (GitHub Pages main/root, HTTP 200)
- 라이브 E2E: `python3 scripts/make_screenshots.py --live https://changgi.github.io/pyeeop-han-jang/` → PASS (`docs/screenshots/e2e-results.json` 의 base가 라이브 URL)
- 라이브 ui-craft: `verify_ui_craft.py --url https://changgi.github.io/pyeeop-han-jang/ --strict` → craft_score 100.0 A+ · GATE 3/3 PASS
- CI: GitHub Actions 「CI」 success (gitleaks · 구문 검사 · 단위 시험 · 벤치마크 게이트 · 문서 대조 · 로컬 서버 200). `.github/workflows/ci.yml` 은 gh 앱에 workflows 권한이 없어 push 가 거부되어 GitHub 웹 UI로 커밋했다.
