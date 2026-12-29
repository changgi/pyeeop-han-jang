# pyeeop-han-jang — 위협 모델 (SECURITY.md)

> 위험을 재는 기준. 기능을 더할 때 **신뢰 경계**를 먼저 본다.
> 최종 갱신: 2026-12-29

## 자산 (Assets)

- 사용자가 고르는 조건(직원·과세 유형·점포·영업신고·폐업일) — 브라우저 안에서만 쓰고 저장·전송하지 않는다.
- 체크리스트·기한 규칙의 무결성(`data/checklist.js`, `engine/pyeeop.js`).
- 저장소의 정적 자산과 GitHub Pages 배포.

## 행위자 (Actors)

- 방문자(브라우저), 기여자·에이전트, 공식 출처 사이트, 링크를 악용하려는 제3자.

## 신뢰 경계 (Trust boundaries)

- 폼 입력(select·date)과 계산 결과 — 모두 브라우저 안, 서버 없음.
- 공식 출처 링크(`https://` 홈택스·정부24·4대보험 정보연계센터 등) — 누르면 다른 출처로 나간다.
- GitHub Actions 의 외부 행동(체크아웃·gitleaks).

## 위협 (Threats · STRIDE)

- **변조(Tampering)**: 기한 규칙·공식 주소가 바뀌어 틀린 날짜나 다른 사이트로 안내한다 → 시험 11개가 8단계·14종·기한 계산·모든 링크 `https://` 를 고정한다.
- **정보 노출(Information disclosure)**: 입력한 조건이 어딘가로 전송된다 → 네트워크 요청 0(엔진에 `fetch`·`XMLHttpRequest`·`localStorage` 없음, 시험이 막는다).
- **스크립트 주입(Spoofing/Tampering)**: 데이터에 HTML 이 섞여 주입된다 → 화면은 `textContent` 로만 그린다(innerHTML 0). 외부 링크는 `rel="noopener noreferrer"`.
- **오용(Misuse)**: 사용자가 결과를 세무·법률 자문으로 오해한다 → 페이지·인쇄물·요약에 “세무·법률 자문이 아니다” 문구를 항상 표시한다.

## 비밀 관리 (Secrets)

- 저장소에 키·토큰·비밀을 두지 않는다(외부 API 0). CI 는 기본 `GITHUB_TOKEN` 을 읽기 전용으로만 쓴다.
- 개인정보를 담지 않는다(페르소나는 ‘가상’이라 표시).

## 취약점 신고 (Reporting)

- GitHub 저장소의 비공개 보안 이슈(Report a vulnerability) 또는 이슈로 알린다. 7일 안에 확인해 재현 → 수정 → 공개 순으로 처리한다.
