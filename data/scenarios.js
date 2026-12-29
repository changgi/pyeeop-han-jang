// 내부 시나리오 20건 — 조건 조합(직원 3 × 과세 3 × 임대/자가 2 × 영업신고 2 = 36 중 20개)과 폐업일.
// 정답(applicable 단계·필요 서류)은 공개 규칙으로 사람이 손으로 정했다. today 는 2026-12-29 고정.
(function (g) {
  var TODAY = '2026-12-29';
  var ALL_STEPS = [1, 2, 3, 4, 5, 6, 7, 8];
  var WITHOUT_PERMIT = [1, 3, 4, 5, 6, 7, 8];
  var WITHOUT_EMP = [1, 2, 3, 4, 7, 8];
  var WITHOUT_EMP_NO_PERMIT = [1, 3, 4, 7, 8];
  var SCENARIOS = [
    { id: 'P01', input: { employees: 'none', taxType: 'simple', place: 'rent', permit: 'yes', closeDate: '2026-12-31' }, expectSteps: WITHOUT_EMP, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 1: '2027-01-30', 3: '2027-01-31' } },
    { id: 'P02', input: { employees: 'none', taxType: 'general', place: 'rent', permit: 'yes', closeDate: '2027-01-15' }, expectSteps: WITHOUT_EMP, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 1: '2027-02-14', 3: '2027-04-25' } },
    { id: 'P03', input: { employees: 'none', taxType: 'exempt', place: 'rent', permit: 'yes', closeDate: '2027-02-20' }, expectSteps: WITHOUT_EMP, expectDocs: ['D01', 'D02', 'D04', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 3: '2028-02-10', 4: '2028-05-31' } },
    { id: 'P04', input: { employees: 'part', taxType: 'simple', place: 'rent', permit: 'yes', closeDate: '2026-12-31' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 5: '2027-01-15', 6: '2027-01-14' } },
    { id: 'P05', input: { employees: 'staff', taxType: 'general', place: 'own', permit: 'yes', closeDate: '2026-11-30' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D11', 'D13', 'D14'], expectDue: { 3: '2027-01-25', 5: '2026-12-15' } },
    { id: 'P06', input: { employees: 'none', taxType: 'simple', place: 'rent', permit: 'no', closeDate: '2026-12-31' }, expectSteps: WITHOUT_EMP_NO_PERMIT, expectDocs: ['D01', 'D03', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P07', input: { employees: 'staff', taxType: 'exempt', place: 'rent', permit: 'no', closeDate: '2027-03-31' }, expectSteps: WITHOUT_PERMIT, expectDocs: ['D01', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P08', input: { employees: 'part', taxType: 'general', place: 'own', permit: 'no', closeDate: '2027-06-30' }, expectSteps: WITHOUT_PERMIT, expectDocs: ['D01', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D11', 'D13', 'D14'], expectDue: { 3: '2027-07-25', 4: '2028-05-31' } },
    { id: 'P09', input: { employees: 'none', taxType: 'exempt', place: 'own', permit: 'no', closeDate: '2026-12-31' }, expectSteps: WITHOUT_EMP_NO_PERMIT, expectDocs: ['D01', 'D04', 'D05', 'D11', 'D13', 'D14'] },
    { id: 'P10', input: { employees: 'staff', taxType: 'simple', place: 'own', permit: 'yes', closeDate: '2027-01-31' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D11', 'D13', 'D14'] },
    { id: 'P11', input: { employees: 'part', taxType: 'exempt', place: 'rent', permit: 'yes', closeDate: '2026-12-15' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P12', input: { employees: 'none', taxType: 'general', place: 'rent', permit: 'no', closeDate: '2027-05-31' }, expectSteps: WITHOUT_EMP_NO_PERMIT, expectDocs: ['D01', 'D03', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 3: '2027-07-25' } },
    { id: 'P13', input: { employees: 'staff', taxType: 'general', place: 'rent', permit: 'yes', closeDate: '2026-10-31' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 3: '2027-01-25' } },
    { id: 'P14', input: { employees: 'part', taxType: 'simple', place: 'rent', permit: 'no', closeDate: '2026-12-31' }, expectSteps: WITHOUT_PERMIT, expectDocs: ['D01', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P15', input: { employees: 'none', taxType: 'exempt', place: 'rent', permit: 'no', closeDate: '2027-04-30' }, expectSteps: WITHOUT_EMP_NO_PERMIT, expectDocs: ['D01', 'D04', 'D05', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P16', input: { employees: 'staff', taxType: 'exempt', place: 'own', permit: 'yes', closeDate: '2027-02-28' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D11', 'D13', 'D14'] },
    { id: 'P17', input: { employees: 'part', taxType: 'general', place: 'rent', permit: 'yes', closeDate: '2027-07-15' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'], expectDue: { 3: '2027-10-25' } },
    { id: 'P18', input: { employees: 'none', taxType: 'simple', place: 'own', permit: 'yes', closeDate: '2026-12-31' }, expectSteps: WITHOUT_EMP, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D11', 'D13', 'D14'] },
    { id: 'P19', input: { employees: 'staff', taxType: 'simple', place: 'rent', permit: 'yes', closeDate: '2027-08-31' }, expectSteps: ALL_STEPS, expectDocs: ['D01', 'D02', 'D03', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11', 'D12', 'D13', 'D14'] },
    { id: 'P20', input: { employees: 'part', taxType: 'exempt', place: 'own', permit: 'no', closeDate: '2026-12-31' }, expectSteps: WITHOUT_PERMIT, expectDocs: ['D01', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D11', 'D13', 'D14'] }
  ];
  g.PYEEOP_SCENARIOS = SCENARIOS;
  g.PYEEOP_TODAY = TODAY;
  if (typeof module !== 'undefined' && module.exports) module.exports = { SCENARIOS: SCENARIOS, TODAY: TODAY };
})(typeof globalThis !== 'undefined' ? globalThis : this);
