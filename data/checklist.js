// 폐업 한 장 — 8단계 체크리스트 · 서류 14종 · 공식 출처
// 기준: 홈택스·정부24·4대보험 정보연계센터·고용노동부·법령 공개 안내(2026-12-29 확인).
// 세무·법률 자문이 아니다 — 실제 신고·판단은 세무사·관할 세무서·구청에 확인한다.
(function (g) {
  var DATA = {
    meta: {
      title: '폐업 8단계, 3단계에서 다들 멈춘다 — 폐업 한 장',
      version: '1.0.0',
      checkedAt: '2026-12-29',
      steps: 8,
      docs: 14,
      disclaimer: '세무·법률 자문이 아니다. 실제 신고·납부·신고서 작성은 세무사·관할 세무서·구청에 확인한다.'
    },
    defaultCloseDate: '2026-12-31',
    defaultToday: '2026-12-29',
    options: {
      employees: [
        { value: 'none', label: '직원 없음(혼자 운영)' },
        { value: 'part', label: '아르바이트·단기 1명' },
        { value: 'staff', label: '직원 2명 이상' }
      ],
      taxType: [
        { value: 'simple', label: '간이과세자' },
        { value: 'general', label: '일반과세자' },
        { value: 'exempt', label: '면세사업자' }
      ],
      place: [
        { value: 'rent', label: '임대(보증금·권리금)' },
        { value: 'own', label: '자가' }
      ],
      permit: [
        { value: 'yes', label: '영업신고 있음(식품접객업 등)' },
        { value: 'no', label: '영업신고 없음' }
      ]
    },
    links: {
      hometax: { label: '홈택스', url: 'https://www.hometax.go.kr' },
      gov24: { label: '정부24', url: 'https://www.gov.kr' },
      insure4: { label: '4대보험 정보연계센터', url: 'https://www.4insure.or.kr' },
      nhis: { label: '건강보험 EDI', url: 'https://edi.nhis.or.kr' },
      moel: { label: '고용노동부', url: 'https://www.moel.go.kr' },
      law: { label: '국가법령정보센터', url: 'https://www.law.go.kr' },
      epost: { label: '우체국(내용증명)', url: 'https://www.epost.go.kr' }
    },
    // when: always(항상) · permit(영업신고) · employees(직원 있음) · rent(임대) · own(자가) · taxable(간이·일반) · exempt(면세) · general(일반) · simple(간이)
    steps: [
      {
        no: 1, id: 'biz', title: '사업자등록 폐업신고', when: 'always', need: '항상',
        deadline: { type: 'close+30', rule: '폐업일부터 30일 내' },
        how: ['홈택스 → 사업자등록 → 폐업신고(또는 정부24 「폐업신고」)에서 신고', '폐업일·폐업 사유를 적고, 미사용 세금계산서·신용카드 매출전표는 반납·폐기 처리'],
        service: '홈택스 · 정부24', links: ['hometax', 'gov24'], docs: ['D01'],
        tip: '이 신고를 해야 세무서에 폐업일이 등록되고, 다음 단계 기한이 정해진다.'
      },
      {
        no: 2, id: 'permit', title: '영업신고·인허가 폐쇄', when: 'permit', need: '영업신고 있음',
        deadline: { type: 'close+30', rule: '폐업일부터 30일 내(지자체) · 폐업신고 때 함께 신청 가능' },
        how: ['관할 구청 위생과·민원실에 영업신고 폐쇄(변경) 신고', '영업신고증 반납, 시설·집기 확인이 필요할 수 있음', '정부24에서 「폐업신고」를 하면 지자체 폐쇄 통보가 한 번에 처리될 수 있음'],
        service: '관할 구청 · 정부24', links: ['gov24'], docs: ['D02'],
        tip: '영업신고를 남겨 두면 매년 영업등록·위생교육 안내가 계속 온다.'
      },
      {
        no: 3, id: 'vat', title: '부가세(또는 사업장현황) 최종 신고·납부', when: 'taxType', need: '유형별',
        deadline: {
          general: { type: 'quarterEnd+25', rule: '일반과세자: 폐업일이 속한 예정신고기간 종료일부터 25일 내 확정신고' },
          simple: { type: 'nextYearJan31', rule: '간이과세자: 폐업일이 속한 과세기간의 다음 달 말일(1월 31일)까지' },
          exempt: { type: 'nextYearFeb10', rule: '면세사업자: 다음 해 2월 10일까지 사업장현황신고' }
        },
        how: [
          '일반과세자 — 폐업일부터 25일 내 확정신고·납부. 1년 세금계산서를 챙긴다',
          '간이과세자 — 폐업일이 속한 과세기간의 다음 달 말일까지 신고·납부',
          '면세사업자 — 부가세는 없고, 다음 해 2월 10일까지 사업장현황신고'
        ],
        service: '홈택스', links: ['hometax'], docs: ['D03', 'D04'],
        tip: '제목의 “3단계에서 멈춘다”가 여기다. 유형(간이·일반·면세)마다 기한이 완전히 다르다.'
      },
      {
        no: 4, id: 'income', title: '종합소득세 확정신고', when: 'always', need: '항상',
        deadline: { type: 'nextYearMay31', rule: '폐업 다음 해 5월 1일~5월 31일' },
        how: ['홈택스 → 종합소득세 신고(사업소득)', '폐업일까지의 장부·경비를 정리해 두면 쉽다', '직원이 있으면 근로소득 지급명세서도 함께 확인'],
        service: '홈택스', links: ['hometax'], docs: ['D05', 'D09'],
        tip: '간이과세자는 부가세 기한이 지난 해에 종소세가 따로 온다. 두 개를 한 번에 처리하지 말 것.'
      },
      {
        no: 5, id: 'insure', title: '4대보험 자격 상실 신고', when: 'employees', need: '직원 있음',
        deadline: { type: 'nextMonth15', rule: '상실 사유가 생긴 달의 다음 달 15일까지' },
        how: ['건강보험·국민연금·고용보험·산재보험 자격상실신고서 제출', '4대보험 정보연계센터 또는 각 공단 EDI로 한 번에 처리', '마지막 달 보험료는 일할 계산으로 정산된다'],
        service: '4대보험 정보연계센터 · 건강보험 EDI', links: ['insure4', 'nhis'], docs: ['D06'],
        tip: '직원이 아르바이트·단기라도 4대보험 대상이면 신고한다. 안 하면 보험료가 계속 나온다.'
      },
      {
        no: 6, id: 'payroll', title: '근로자 정산', when: 'employees', need: '직원 있음',
        deadline: { type: 'close+14', rule: '퇴직금은 퇴직일부터 14일 내 지급 · 마지막 급여·연차수당 정산' },
        how: ['최종 급여·연차수당·퇴직금(1년 이상 근무) 계산', '퇴직일부터 14일 내 지급, 근로계약 종료를 서면 통지', '근로소득 원천징수와 지급명세서 정리'],
        service: '고용노동부 · 사업주', links: ['moel'], docs: ['D07', 'D08', 'D09'],
        tip: '퇴직금을 14일 넘겨 지급하면 법 위반이다(근로자퇴직급여 보장법).'
      },
      {
        no: 7, id: 'lease', title: '임대차 정리 · 원상복구', when: 'place', need: '임대·자가',
        deadline: { type: 'close', rule: '법정 기한 없음 · 폐업 전후 집주인과 협의' },
        how: [
          '임대 — 집주인에게 해지 통보(내용증명), 보증금 반환·원상복구 범위를 서면으로 남긴다',
          '임대 — 권리금·전대차·남은 계약 기간을 확인, 필요하면 상가건물임대차보호법 기준을 확인한다',
          '자가 — 시설·집기 처분, 화재보험 해지, 소유권·용도 관련 사항을 확인한다'
        ],
        service: '집주인 · 사업주', links: ['epost', 'law'], docs: ['D10', 'D11', 'D12'],
        tip: '원상복구 범위는 계약서가 기준이다. 말로 정하지 말고 사진과 견적으로 남긴다.'
      },
      {
        no: 8, id: 'wrap', title: '잔여 재고 · 고객 안내 · 마무리', when: 'always', need: '항상',
        deadline: { type: 'close', rule: '폐업일 전후 · 배달앱·카드사 안내는 되도록 이른 시점' },
        how: ['잔여 재고·집기 처분, 상품권·포인트·회원권 안내문 붙이기', '배달앱 폐점·가맹 해지·POS·카드 단말기 반납', '사업용 신용카드·계좌·전기·수도·통신 명의 정리'],
        service: '사업주 · 카드사 · 플랫폼', links: [], docs: ['D13', 'D14'],
        tip: '간판·단말기·배달앱을 그대로 두면 폐업 뒤에도 요금과 주문이 온다.'
      }
    ],
    docs: [
      { id: 'D01', name: '사업자등록 폐업신고서', where: '홈택스 · 정부24', when: 'always' },
      { id: 'D02', name: '영업신고 폐쇄(변경) 신고서 · 영업신고증', where: '관할 구청 위생과', when: 'permit' },
      { id: 'D03', name: '부가가치세 확정신고서(일반) / 간이과세자 부가가치세 신고서', where: '홈택스', when: 'taxable' },
      { id: 'D04', name: '사업장현황신고서', where: '홈택스', when: 'exempt' },
      { id: 'D05', name: '종합소득세 확정신고서(사업소득)', where: '홈택스', when: 'always' },
      { id: 'D06', name: '4대보험 자격상실신고서(건강·국민연금·고용·산재)', where: '4대보험 정보연계센터 · EDI', when: 'employees' },
      { id: 'D07', name: '근로계약 종료 통지서', where: '사업주 → 근로자', when: 'employees' },
      { id: 'D08', name: '퇴직금 산정 내역서', where: '사업주', when: 'employees' },
      { id: 'D09', name: '근로소득 원천징수·지급명세서(퇴직소득)', where: '홈택스', when: 'employees' },
      { id: 'D10', name: '임대차계약 해지 통보서(내용증명)', where: '우체국 · 사업주', when: 'rent' },
      { id: 'D11', name: '원상복구 내역 · 시설 철거 견적', where: '사업주 · 집주인', when: 'place' },
      { id: 'D12', name: '상가 임대차 계약서 · 확정일자(환산보증금 확인)', where: '사업주 보관분', when: 'rent' },
      { id: 'D13', name: '가맹계약 해지 확인서 · POS·카드 단말기 반납 확인서', where: '본사 · 카드사', when: 'always' },
      { id: 'D14', name: '폐업 안내문 · 잔여 재고 처분 목록', where: '사업주', when: 'always' }
    ]
  };
  g.PYEEOP_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
