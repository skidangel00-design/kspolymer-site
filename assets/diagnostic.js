/* =========================================================
   KS POLYMER — 스마트 공법·제품 진단 (#diagnostic)
   3단계 선택 → 공법·제품 추천 → 견적 폼 자동 채움
   추천 항목은 methods.html · products.html에 실제로 있는
   공법·제품만 사용합니다. (단가·수명 단정 없음)
   ========================================================= */
(function () {
  var root = document.querySelector('[data-diag]');
  if (!root) return;

  /* ---------- 1단계 : 시공 부위 / 목적 ---------- */
  var AREAS = {
    roof: {
      label: '옥상 · 슬래브',
      field: '옥상 · 복합시트방수',
      symptoms: [
        { label: '바탕 균열 · 노후', desc: '콘크리트 균열, 오래된 도막', rec: 'complex' },
        { label: '기존 우레탄 들뜸 · 부풀음', desc: '도막이 떠 있거나 물집이 생김', rec: 'complexVent' },
        { label: '집중 누수 · 물고임', desc: '비 온 뒤 아래층으로 물이 샘', rec: 'complexLeak' },
        { label: '신축 · 대면적 시공', desc: '새 바탕, 넓은 면적', rec: 'urea' },
        { label: '상태를 잘 모르겠음', desc: '사진으로도 판단이 어려움', rec: 'inspect' }
      ]
    },
    parking: {
      label: '주차장 · 상부 슬래브',
      field: '지하 · 주차장 (에폭시·우레탄)',
      symptoms: [
        { label: '차량 하중 · 바닥 마모', desc: '주차장 바닥, 타이어 자국', rec: 'floor80' },
        { label: '상부 슬래브 균열 · 물고임', desc: '비를 맞는 노출 슬래브', rec: 'complexUrea' },
        { label: '지하주차장 방진 · 차선', desc: '먼지·미끄럼, 차선 도색', rec: 'epoxy' },
        { label: '저온 · 세척 바닥', desc: '냉동창고, 식품·제약 공장', rec: 'crete' },
        { label: '상태를 잘 모르겠음', desc: '현장 용도를 함께 정해야 함', rec: 'inspect' }
      ]
    },
    wall: {
      label: '외벽 · 테라스 · 발코니',
      field: '외벽 방수',
      symptoms: [
        { label: '표면 오염 · 백화 · 곰팡이', desc: '하얀 얼룩, 이끼, 곰팡이', rec: 'waterRepel' },
        { label: '균열 · 들뜸 · 박리', desc: '도장·몰탈이 갈라지거나 떨어짐', rec: 'wallCrack' },
        { label: '테라스 · 발코니 바닥 누수', desc: '아래층으로 물이 샘', rec: 'terrace' },
        { label: '철재 · 판넬 도장 보수', desc: '녹, 구도막 들뜸, 굴뚝·설비', rec: 'sfmu' },
        { label: '상태를 잘 모르겠음', desc: '누수인지 결로인지 모르겠음', rec: 'inspect' }
      ]
    },
    underground: {
      label: '지하 · 피트 · 균열 누수보수',
      field: '누수 보수 (아크릴 인젝션)',
      symptoms: [
        { label: '집중 누수 · 물이 흐름', desc: '물이 줄줄 흐르는 상태', rec: 'foam' },
        { label: '습식 균열 (물이 나옴)', desc: '벽체·슬라브 균열에서 물', rec: 'acrylic' },
        { label: '건식 균열 (물 없음)', desc: '균열은 있으나 물은 안 나옴', rec: 'epoxyInject' },
        { label: '엘리베이터 피트 · 슬라브', desc: '피트에 물이 고임', rec: 'pit' },
        { label: '상태를 잘 모르겠음', desc: '누수 경로를 찾아야 함', rec: 'inspect' }
      ]
    },
    materials: {
      label: '방수 자재 · 도막재 구매',
      field: '방수자재 · 제품 구매 문의',
      symptoms: [
        { label: '우레탄 도막재 구매', desc: 'KS-SPU-65 · KS-UFN-55', rec: 'pu100' },
        { label: '폴리우레아 구매', desc: 'KS-SRU-900 · 220kg 드럼', rec: 'urea' },
        { label: '바닥재 · 에폭시 구매', desc: 'KS-FLOOR80 · KS-EPOXY300 · KS-CRETE', rec: 'floorLine' },
        { label: '누수보수 주입재', desc: '아크릴 · 발포우레탄 · 에폭시', rec: 'injectionLine' },
        { label: '포장·최소주문량·납기 상담', desc: '품목을 아직 정하지 못함', rec: 'supply' }
      ]
    }
  };

  /* ---------- 3단계 : 대략 면적 ---------- */
  var SIZES = {
    s1: {
      label: '100㎡ 미만',
      note: '소규모 현장입니다. 최소 시공 면적과 출장 가능 여부를 함께 확인해 안내드립니다.'
    },
    s2: {
      label: '100~300㎡',
      note: '단독주택·소규모 건물에서 흔한 규모입니다. 자재 소요량과 장비 투입을 함께 산정합니다.'
    },
    s3: {
      label: '300~1,000㎡',
      note: '중형 규모입니다. 구역을 나눠 시공하는 방식과 자재 소요량을 함께 산정합니다.'
    },
    s4: {
      label: '1,000㎡ 이상',
      note: '대면적입니다. 스프레이(폴리우레아)나 기계 시공, 구역 분할 시공을 함께 검토합니다.'
    }
  };

  /* ---------- 추천 카드 데이터 ---------- */
  var RECS = {
    complex: {
      kicker: '추천 공법 · 노출 옥상',
      name: '개량아스팔트 복합방수공법',
      spec: '복합방수시트 2.5mm + 탄성우레탄 1.0mm + 열차단 고경질 탑코트 · 최종 3.5mm 이상',
      why: '바탕에 균열이 생겨도 부분 절연으로 시공한 시트가 균열을 시트 아래에서 멈춥니다. 그 위 탄성 우레탄 도막이 움직임을 흡수하고, 열차단 탑코트가 자외선을 89% 이상 막아 노출 옥상에서 도막 열화를 늦춥니다.',
      steps: [
        '바탕 정리 · 들뜬 도막과 이물질 제거',
        '프라이머 도포 후 복합방수시트 부분 절연 시공',
        '접합부 보강매쉬 · 고탄성 실링, 탄성우레탄 1.0mm',
        '열차단 고경질 탑코트 마감 · 담수·살수 검사'
      ],
      tags: ['이중 방수층', '부분 절연', '자외선 89% 차단'],
      links: [
        ['methods.html#m-complex', '복합시트방수 공법 상세'],
        ['products.html#pu200', 'KS-UFN-55 2액형 우레탄'],
        ['cases.html?m=complex', '복합시트 시공사례']
      ]
    },
    complexVent: {
      kicker: '추천 공법 · 들뜸·부풀음 대응',
      name: '복합시트 + 스테인리스 탈기 시스템',
      spec: '복합방수시트 2.5mm + 통기층·탈기장치 + 탄성우레탄 1.0mm + 열차단 탑코트',
      why: '우레탄 들뜸과 부풀음은 대부분 바탕에 남은 습기와 에어포켓에서 시작됩니다. 들뜬 도막을 걷어내고 통기층과 스테인리스 탈기장치로 잔존 수분과 열기를 계속 배출시키면, 같은 자리가 다시 뜨는 일을 줄일 수 있습니다.',
      steps: [
        '들뜬 도막 절단·제거, 바탕 함수율 확인',
        '통기층 형성과 스테인리스 탈기장치 설치',
        '복합방수시트 부분 절연 · 접합부 보강',
        '탄성우레탄 1.0mm · 열차단 탑코트 마감'
      ],
      tags: ['탈기장치', '부분 절연', '습기 배출'],
      links: [
        ['methods.html#m-detail', '상세 디테일 — 탈기·배수구'],
        ['methods.html#m-complex', '복합시트방수 공법 상세']
      ]
    },
    complexLeak: {
      kicker: '추천 공법 · 집중 누수',
      name: '복합시트방수 + 배수구·관통부 보강',
      spec: '균열보수 후 복합방수시트 2.5mm + 탄성우레탄 1.0mm + 열차단 탑코트, 구배 재조정',
      why: '집중 누수는 평면보다 배수구·관통부·파라펫에서 시작됩니다. 물이 고이는 원인(구배·드레인 막힘)을 먼저 잡고, 시트를 덧대어 보강한 뒤 담수·살수 검사로 결과를 확인합니다.',
      steps: [
        '누수 경로 확인 · 담수 테스트',
        '배수구·관통부·모서리 균열보수',
        '시트 덧대기와 보강매쉬 · 고탄성 실링',
        '구배 조정 · 탄성우레탄 · 탑코트 · 담수 검사'
      ],
      tags: ['배수구 보강', '구배 조정', '담수 검사'],
      links: [
        ['methods.html#m-detail', '상세 디테일 — 배수구·모서리'],
        ['methods.html#m-injection', '저압·중고압 인젝션']
      ]
    },
    urea: {
      kicker: '추천 공법 · 신축·대면적',
      name: '폴리우레아 방수 (KS-SRU-900)',
      spec: '100% 고형분 폴리우레아 고압 스프레이 · 3~5분 경화 · 무용제 · 무이음',
      why: '대면적 신축은 이음새 수를 줄이는 것이 관건입니다. 폴리우레아는 3~5분 내에 경화되어 수직면에서도 흐르지 않아 한 번에 목표 두께를 확보하고, 무이음 도막으로 공정을 줄일 수 있습니다.',
      steps: [
        '면처리 · 하지 건조 확인',
        '프라이머 도포',
        '균열·요철 부위 우레탄 1차 보강',
        '고압 스프레이로 목표 두께 확보 · 탑코팅'
      ],
      tags: ['3분 경화', '무이음', '수직면 무흐름'],
      links: [
        ['products.html#urea900', 'KS-SRU-900 제품 상세'],
        ['methods.html#m-system', '시스템 구성 — 노출·비노출']
      ]
    },
    complexUrea: {
      kicker: '추천 공법 · 노출 슬래브 강화',
      name: '폴리우레아 결합 복합방수',
      spec: '복합방수시트 2.5mm + 탄성우레탄 1.0mm + 순수 폴리우레아 1.0mm + 코팅',
      why: '차량이 지나다니는 상부 슬래브는 진동과 하중이 반복됩니다. 시트로 바탕 균열을 막고 그 위를 탄성 우레탄과 순수 폴리우레아로 이중 보강해, 노출층의 내마모와 균열 추종성을 함께 확보합니다. 이 조합은 현장 조건에 따라 하자보증을 최대 7년까지 설정합니다.',
      steps: [
        '바탕 정리 · 균열보수 · 프라이머',
        '복합방수시트 2.5mm 부분 절연',
        '탄성우레탄 1.0mm',
        '순수 폴리우레아 1.0mm · 코팅 마감'
      ],
      tags: ['현장별 최대 7년 보증', '내마모', '이중 보강'],
      links: [
        ['methods.html#m-system', '시스템 구성 — 두께·보증'],
        ['products.html#urea900', 'KS-SRU-900 제품 상세']
      ]
    },
    floor80: {
      kicker: '추천 제품 · 주차장 바닥',
      name: '경질 우레탄 바닥재 (KS-FLOOR80)',
      spec: 'UFN-80 · Shore A 70 이상 · 인장강도 5.5N/mm² 이상 · 신장율 300% 이상',
      why: '차량 하중과 보행 마모가 함께 작용하는 주차장 바닥에 맞춘 경질 우레탄입니다. 경질이면서 탄성을 남겨 콘크리트 균열을 따라가며 갈라지지 않고, 논슬립 상도로 미끄럼을 줄입니다.',
      steps: [
        '프라이머 도포 · 함수율 확인',
        '균열·패임 보수',
        '경질 우레탄 2~3T 시공',
        '논슬립 상도 · 차선 도색'
      ],
      tags: ['차량 하중', '논슬립', '균열 추종'],
      links: [
        ['products.html#floor80', 'KS-FLOOR80 제품 상세'],
        ['cases.html?m=urethane', '우레탄 바닥 시공사례']
      ]
    },
    epoxy: {
      kicker: '추천 제품 · 지하주차장 바닥',
      name: '에폭시 라이닝 (KS-EPOXY300)',
      spec: '에폭시 프라이머 + 라이닝 2~3mm + 탑코트',
      why: '지하주차장·공장 바닥의 방진·내마모·내약품 마감입니다. 셀프레벨링 타입으로 평활도를 확보하고, 프라이머와 탑코트를 같은 계열로 맞춰 층간 박리를 줄입니다.',
      steps: [
        '바탕 연마 · 먼지 제거 · 함수율 확인',
        '에폭시 프라이머',
        '라이닝 2~3mm 셀프레벨링',
        '탑코트 · 차선 도색'
      ],
      tags: ['방진', '내마모', '내약품'],
      links: [
        ['products.html#epoxy300', 'KS-EPOXY300 제품 상세'],
        ['cases.html?m=epoxy', '에폭시 시공사례']
      ]
    },
    crete: {
      kicker: '추천 제품 · 위생 바닥',
      name: '폴리우레탄 시멘트 (KS-CRETE)',
      spec: '압축강도 60N/mm² · Shore D 75 · TDI free · 수분흡수율 0.2%',
      why: '냉동창고·식품공장·제약공장처럼 저온과 세척, 위생 조건이 겹치는 바닥에 적합합니다. TDI free·저TVOC 시스템으로 냄새와 유해물질 기준을 함께 맞춥니다.',
      steps: [
        '바탕 정리 · 함수율·온도 확인',
        '프라이머',
        '폴리우레탄 시멘트 포설 · 평활 마감',
        '양생 후 요철부 점검'
      ],
      tags: ['저온·세척', 'TDI free', '위생'],
      links: [
        ['products.html#crete', 'KS-CRETE 제품 상세'],
        ['products.html#floor80', '바닥재 라인 전체']
      ]
    },
    waterRepel: {
      kicker: '추천 공법 · 외벽 발수',
      name: '친환경 수성 고침투 발수제',
      spec: '수성 타입 · 저온 5~10℃에서도 발수 성능 유지 · 습기 찬 벽면 시공 가능',
      why: '외벽은 빗물이 표면을 타고 흐르고 바람에 실린 물방울이 부딪힙니다. 표면 코팅만으로는 오래 버티기 어려워, 모세관으로 침투해 벽체 내부에 발수층을 만드는 고침투 발수제를 씁니다. 백화를 막고 통기성이 있어 표면이 끈적이지 않습니다.',
      steps: [
        '표면 정리 · 먼지·이끼·오염 제거, 배수로 정비',
        '0.3mm 이상 균열은 탄성 실링재로 선처리',
        '1차 도포 — 저압 스프레이·롤러로 충분히 함침',
        '표면 건조 후 2차 도포 · 창호·금속재 세척'
      ],
      tags: ['고침투', '백화 차단', '수성'],
      links: [
        ['methods.html#m-wall', '외벽 방수 공법 상세'],
        ['methods.html#m-crack', '균열 보수 — 건식·습식']
      ]
    },
    wallCrack: {
      kicker: '추천 공법 · 외벽 균열 보수',
      name: '외벽 균열 보수 + 발수 마감',
      spec: '건식(에폭시) · 습식(아크릴·발포우레탄) 주입 후 발수제 2회',
      why: '물이 나오지 않는 균열은 저점도 에폭시로 충전해 구조를 회복시키고, 누수가 있는 균열은 수압을 이기는 주입재로 지수층을 만듭니다. 보수 후 발수 마감까지 해야 빗물이 같은 자리로 다시 스며들지 않습니다.',
      steps: [
        '균열 폭·깊이·누수 여부 조사',
        '천공 · 파커 설치 (20~25cm 간격)',
        '저압 주입 · 경화 확인 후 파커 제거',
        '급결 몰탈 마감 · 발수제 2회 도포'
      ],
      tags: ['건식·습식 구분', '저압 주입', '발수 마감'],
      links: [
        ['methods.html#m-crack', '균열 보수 공법 상세'],
        ['methods.html#m-wall', '외벽 방수 공법 상세']
      ]
    },
    terrace: {
      kicker: '추천 제품 · 테라스·발코니',
      name: '우레탄 도막방수 (KS-SPU-65)',
      spec: 'KS F 3211 · 1액형 · 신장율 450% 이상 · 자외선 차단 탑코트',
      why: '테라스·발코니는 면적이 좁고 모서리와 배수구가 많아 이음새 없는 도막이 유리합니다. 1액형은 배합 과정이 없어 배합 불량으로 생기는 하자를 줄이고, 후도막 시공으로 이음새 없는 방수층을 만듭니다.',
      steps: [
        '바탕 정리 · 프라이머',
        '모서리·배수구 보강매쉬 보강',
        'KS-SPU-65 1차·2차 도포 (1.0mm)',
        '자외선 차단 탑코트 마감'
      ],
      tags: ['1액형', '신장 450%↑', '무이음'],
      links: [
        ['products.html#pu100', 'KS-SPU-65 제품 상세'],
        ['methods.html#m-system', '시스템 구성 — 노출·비노출']
      ]
    },
    sfmu: {
      kicker: '추천 제품 · 철재·판넬 도장',
      name: '실리우레탄 기능성 도료 (SFMU-320)',
      spec: '1회 스프레이 100㎛ · 기존 도막 위 직접 시공 · 내후·내산·내열',
      why: '중방식 3회 도장을 1회로 줄이는 보수도장용 도료입니다. 들뜬 구도막과 군집 형태의 녹만 제거하면 철·비철금속·콘크리트·도장판넬 위에 바로 시공할 수 있어 공사기간을 40% 이상 줄입니다.',
      steps: [
        '들뜬 구도막 · 군집 녹 제거',
        '1회 스프레이 도장 100㎛',
        '양생 후 도막 두께·부착 확인'
      ],
      tags: ['공사기간 40%↓', '1회 도장', '내후성'],
      links: [
        ['products.html#sfmu', 'SFMU-320 제품 상세'],
        ['methods.html#m-repair', '시설물 보수·보강']
      ]
    },
    acrylic: {
      kicker: '추천 공법 · 습식 균열',
      name: '아크릴 인젝션 저압 주입',
      spec: '저압 주입 · 탄성 지수층 · 습식 균열 대응',
      why: '물이 나오는 균열에는 물과 잘 섞이고 탄성이 있는 아크릴 주입재가 맞습니다. 저압으로 천천히 주입해 주변 구조를 건드리지 않고 균열 안쪽까지 채웁니다. 누수가 진행되는 상태에서 시공해야 지수되는 것을 눈으로 확인할 수 있습니다.',
      steps: [
        '누수부위·누수량 조사, 천공 위치와 주입량 산정',
        '20~25cm 간격 천공 · 파커 설치',
        '저압 주입 · 경화 확인',
        '24시간 후 파커 제거 · 마감 · 미지수부 재주입'
      ],
      tags: ['저압 주입', '습식 균열', '탄성 지수'],
      links: [
        ['methods.html#m-injection', '저압·중고압 인젝션'],
        ['products.html#injection', '누수보수 자재']
      ]
    },
    foam: {
      kicker: '추천 공법 · 급한 누수',
      name: '발포우레탄 급결 지수',
      spec: '물과 반응해 팽창·경화 · 수압을 이기는 중고압 주입',
      why: '물이 흐르는 상태에서 급하게 막아야 할 때 쓰는 방식입니다. 발포우레탄이 물과 만나 팽창·경화하며 즉시 물길을 끊고, 이후 아크릴 인젝션이나 보강 공법으로 마무리합니다.',
      steps: [
        '누수 지점·수압 확인',
        '천공 · 파커 설치',
        '발포우레탄 주입 · 지수 확인',
        '후속 보강(아크릴 인젝션) · 마감'
      ],
      tags: ['급결', '중고압', '수압 대응'],
      links: [
        ['products.html#injection', '누수보수 자재 상세'],
        ['methods.html#m-injection', '저압·중고압 인젝션']
      ]
    },
    epoxyInject: {
      kicker: '추천 공법 · 건식 균열',
      name: '저점도 에폭시 균열 주입',
      spec: '에폭시계 저점도 주입재 · 저압 충전 · 구조 강도 회복',
      why: '물이 나오지 않는 균열은 에폭시로 충전해 구조 강도를 회복시키는 것이 우선입니다. 점도가 낮아 좁은 균열까지 침투하고, 경화 후 균열부가 일체로 거동합니다.',
      steps: [
        '균열 폭·깊이 조사 · 천공 계획',
        '천공 · 파커 설치',
        '저압 주입으로 균열 충전',
        '파커 제거 · 연마 마감'
      ],
      tags: ['건식 균열', '저점도', '구조 보수'],
      links: [
        ['methods.html#m-crack', '균열 보수 공법 상세'],
        ['products.html#injection', '누수보수 자재']
      ]
    },
    pit: {
      kicker: '추천 공법 · 피트·슬라브',
      name: '엘리베이터 피트 · 슬라브 누수보수',
      spec: '아크릴 저압 주입 + 배면 주입 검토 · 급결 지수 후 마감',
      why: '피트와 슬라브는 물이 고이고 배수되지 않아 누수가 반복됩니다. 저압 아크릴 인젝션으로 균열 안쪽에 탄성 지수층을 만들고, 필요하면 배면 주입으로 물길을 돌립니다. 시공 후 담수·살수로 확인합니다.',
      steps: [
        '누수 경로 조사 · 담수 테스트',
        '천공 · 파커 · 저압 주입',
        '미지수부 재주입 · 급결 몰탈 마감',
        '담수·살수 검사'
      ],
      tags: ['피트·슬라브', '배면 주입 검토', '담수 검사'],
      links: [
        ['methods.html#m-injection', '저압·중고압 인젝션'],
        ['cases.html?m=acrylic', '아크릴 인젝션 시공사례']
      ]
    },
    pu100: {
      kicker: '추천 제품 · 우레탄 도막재',
      name: 'KS-SPU-65 1액형 우레탄 도막방수재',
      spec: 'KS F 3211 · 20kg · 신장율 450% 이상 · 노출용 SPU-60 / 비노출용 STU-40',
      why: '주제와 경화제를 섞는 과정이 없어 배합 불량으로 생기는 하자가 줄고, 후도막 시공으로 이음새 없는 방수층을 만듭니다. 옥상 노출·비노출과 주차장 슬래브에 쓰는 기본 도막재입니다.',
      steps: [
        '시공 시 — 바탕 정리 · 프라이머',
        '1차 도포',
        '2차 도포로 1.0mm 확보',
        '자외선 차단 탑코트'
      ],
      tags: ['1액형', 'KS F 3211', '신장 450%↑'],
      links: [
        ['products.html#pu100', 'KS-SPU-65 제품 상세'],
        ['products.html#pu200', 'KS-UFN-55 2액형 우레탄']
      ]
    },
    floorLine: {
      kicker: '추천 라인 · 바닥재',
      name: '바닥재 라인 — KS-FLOOR80 · KS-EPOXY300 · KS-CRETE',
      spec: '경질 우레탄 · 에폭시 라이닝 · 폴리우레탄 시멘트',
      why: '바닥은 사람과 장비가 직접 닿는 면입니다. 내마모·내약품·위생 조건을 먼저 확인하고 고릅니다. 주차장·사무실은 경질 우레탄, 지하주차장·공장은 에폭시, 냉동·식품은 폴리우레탄 시멘트가 맞습니다.',
      steps: [
        '용도·하중·세척 조건 확인',
        '바탕 함수율·평활도 확인',
        '프라이머 · 라이닝 두께 결정',
        '상도(논슬립·차선) 마감'
      ],
      tags: ['3개 라인', '내마모', '위생'],
      links: [
        ['products.html#floor80', '바닥재 라인 상세'],
        ['products.html#epoxy300', '에폭시 라이닝'],
        ['products.html#crete', 'KS-CRETE']
      ]
    },
    injectionLine: {
      kicker: '추천 라인 · 누수보수 자재',
      name: '누수보수 주입재 — 아크릴 · 발포우레탄 · 에폭시',
      spec: '저압 아크릴 · 급결 발포우레탄 · 저점도·고점도 에폭시',
      why: '주입재는 누수 형태와 구조 조건에 맞춰 고릅니다. 습식 균열은 아크릴, 급한 지수는 발포우레탄, 미세한 건식 균열은 저점도 에폭시가 맞습니다. 배합과 천공 간격은 현장 조사 후 정합니다.',
      steps: [
        '누수 형태·구조 조건 확인',
        '주입재 선택',
        '천공 간격·주입량 산정',
        '주입 · 지수 확인 · 마감'
      ],
      tags: ['아크릴', '발포우레탄', '에폭시'],
      links: [
        ['products.html#injection', '누수보수 자재 상세'],
        ['methods.html#m-injection', '인젝션 공법']
      ]
    },
    supply: {
      kicker: '추천 안내 · 자재 공급',
      name: '품목·수량 상담 (KS POLYMER 자재 공급)',
      spec: '포장 단위 · 최소주문량 · 리드타임 · 출하 조건은 견적 시 확정',
      why: '어떤 자재가 필요한지 정해지지 않았다면, 현장 용도와 소요 면적을 알려주시는 것으로 시작합니다. KS POLYMER는 자사 브랜드로 규격별 출고하며, 포장 단위와 출하 조건을 함께 협의합니다.',
      steps: [
        '용도·소요 면적 확인',
        '해당 라인업·규격 선택',
        '포장 단위·최소주문량·리드타임 협의',
        '견적서·영문 서류 준비'
      ],
      tags: ['KS POLYMER 정품', '규격별 출고', '출하 조건 협의'],
      links: [
        ['products.html#lineup', '제품 라인업 전체'],
        ['mailto:sales@kspolymer.com', 'sales@kspolymer.com']
      ]
    },
    inspect: {
      kicker: '추천 절차 · 현장 진단 우선',
      name: '현장 진단 후 공법 확정',
      spec: '출장·견적 무료 · 누수 경로 확인 후 공법·두께 제안',
      why: '증상만으로 공법을 단정하면 같은 자리를 다시 뜯는 일이 생깁니다. 누수 이력과 구조, 바탕 상태를 확인한 뒤 공법과 두께를 정하는 것이 순서입니다. 방문과 견적은 무료입니다.',
      steps: [
        '누수 이력·구조 확인',
        '바탕 상태·면적 실측',
        '공법·두께·일정 제안',
        '견적서 · 하자보증 조건 안내'
      ],
      tags: ['출장 무료', '현장 실측', '공법 제안'],
      links: [
        ['methods.html', '공법 11가지 보기'],
        ['cases.html', '시공사례 368']
      ]
    }
  };

  /* ---------- 상태 · DOM ---------- */
  var state = { area: null, symptom: null, size: null, sizeLabel: '', sizeNote: '' };

  var chips = [].slice.call(root.querySelectorAll('[data-step-go]'));
  var panels = [].slice.call(root.querySelectorAll('[data-panel]'));
  var opts2 = root.querySelector('[data-opts="2"]');
  var pickedArea = root.querySelector('[data-picked="area"]');
  var pickedArea2 = root.querySelector('[data-picked="area2"]');
  var pickedSym = root.querySelector('[data-picked="symptom"]');
  var resultPanel = root.querySelector('[data-panel="4"]');
  var sizeInput = root.querySelector('#diag-m2');
  var errBox = root.querySelector('.diag__err');

  /* ---------- 단계 이동 ---------- */
  function go(step) {
    panels.forEach(function (p) {
      p.classList.toggle('is-on', p.getAttribute('data-panel') === String(step));
    });
    chips.forEach(function (c) {
      var n = Number(c.getAttribute('data-step-go'));
      c.classList.toggle('is-on', n === step);
      c.classList.toggle('is-done', n < step || (step === 4 && n === 3));
      var ready = n === 1 || (n === 2 && !!state.area) || (n === 3 && !!state.symptom);
      c.disabled = !ready;
      if (n === step) c.setAttribute('aria-current', 'step');
      else c.removeAttribute('aria-current');
    });
  }

  /* ---------- 2단계 선택지 렌더 ---------- */
  function renderSymptoms(key) {
    var area = AREAS[key];
    if (!area || !opts2) return;
    opts2.innerHTML = '';
    area.symptoms.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'diag__opt';
      b.setAttribute('data-symptom', String(i));
      var t = document.createElement('b');
      t.textContent = s.label;
      var d = document.createElement('small');
      d.textContent = s.desc;
      b.appendChild(t);
      b.appendChild(d);
      opts2.appendChild(b);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]);
    });
  }

  /* ---------- 결과 카드 ---------- */
  function renderResult() {
    var area = AREAS[state.area];
    var sym = state.symptom;
    var rec = sym && RECS[sym.rec];
    if (!area || !sym || !rec || !resultPanel) return;

    var steps = rec.steps.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('');
    var tags = rec.tags.map(function (t) { return '<span>' + escapeHtml(t) + '</span>'; }).join('');
    var links = rec.links.map(function (l) {
      return '<a href="' + l[0] + '">' + escapeHtml(l[1]) + ' <span>&rarr;</span></a>';
    }).join('');

    resultPanel.innerHTML =
      '<article class="dres">' +
        '<span class="dres__kick">' + escapeHtml(rec.kicker) + '</span>' +
        '<h3 class="dres__t">' + escapeHtml(rec.name) + '</h3>' +
        '<p class="dres__sum">' +
          '<b>부위</b>' + escapeHtml(area.label) + '<i></i>' +
          '<b>증상</b>' + escapeHtml(sym.label) + '<i></i>' +
          '<b>면적</b>' + escapeHtml(state.sizeLabel) +
        '</p>' +
        '<p class="dres__why">' + escapeHtml(rec.why) + '</p>' +
        '<div class="dres__grid">' +
          '<div class="dres__proc"><h4>핵심 공정</h4><ol>' + steps + '</ol></div>' +
          '<div class="dres__side">' +
            '<h4>구성 · 적용</h4>' +
            '<p class="dres__spec">' + escapeHtml(rec.spec) + '</p>' +
            '<div class="dres__tags">' + tags + '</div>' +
            '<div class="dres__links">' + links + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="dres__size"><b>면적 메모</b>' + escapeHtml(state.sizeNote) + '</p>' +
        '<div class="dres__cta">' +
          '<button type="button" class="btn btn--gold" data-diag-quote>이 진단 결과로 견적 문의하기 <span class="arw">&rarr;</span></button>' +
          '<span class="dres__cta-note">현장 상태 확인 후 정확한 공법·견적을 안내합니다.</span>' +
        '</div>' +
        '<div class="dres__again"><button type="button" data-restart>&#8635; 다시 진단하기</button></div>' +
      '</article>';
  }

  /* ---------- 견적 폼 채우기 ---------- */
  function summaryText() {
    var area = AREAS[state.area];
    var rec = RECS[state.symptom.rec];
    return '[스마트 진단] 부위: ' + area.label +
      ' / 증상: ' + state.symptom.label +
      ' / 면적: ' + state.sizeLabel +
      '\n추천: ' + rec.name + ' — ' + rec.spec;
  }

  function directPrefill(fieldLabel, summary) {
    var form = document.querySelector('form.js-quote');
    if (!form) return;
    var sel = form.querySelector('#q-field');
    if (sel) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].textContent.replace(/\s+/g, ' ').trim() === fieldLabel) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
    var msg = form.querySelector('#q-msg');
    if (msg) {
      var cur = String(msg.value || '').trim();
      msg.value = !cur ? summary : (cur.indexOf('[스마트 진단]') >= 0 ? summary : cur + '\n\n' + summary);
    }
  }

  function toQuote() {
    var area = AREAS[state.area];
    var summary = summaryText();
    var ok = false;
    if (window.KSP && window.KSP.quote && typeof window.KSP.quote.prefill === 'function') {
      ok = window.KSP.quote.prefill({ summary: summary, field: area.field });
    }
    if (!ok) directPrefill(area.field, summary);

    var contact = document.getElementById('contact');
    if (contact && contact.scrollIntoView) {
      contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(function () {
      var form = document.querySelector('form.js-quote');
      if (form) {
        form.classList.add('is-flash');
        setTimeout(function () { form.classList.remove('is-flash'); }, 2000);
      }
      var nameInput = form && form.querySelector('#q-name');
      if (nameInput && nameInput.focus) {
        try { nameInput.focus({ preventScroll: true }); } catch (e) { nameInput.focus(); }
      }
    }, 700);
  }

  /* ---------- 이벤트 ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target;
    var chip = t.closest ? t.closest('[data-step-go]') : null;
    if (chip) {
      var n = Number(chip.getAttribute('data-step-go'));
      if (n === 2 && !state.area) return;
      if (n === 3 && !state.symptom) return;
      go(n);
      return;
    }

    var optArea = t.closest ? t.closest('[data-area]') : null;
    if (optArea) {
      state.area = optArea.getAttribute('data-area');
      state.symptom = null;
      state.size = null;
      state.sizeLabel = '';
      state.sizeNote = '';
      var area = AREAS[state.area];
      if (pickedArea) pickedArea.textContent = area.label;
      if (pickedArea2) pickedArea2.textContent = area.label;
      renderSymptoms(state.area);
      if (sizeInput) sizeInput.value = '';
      go(2);
      return;
    }

    var optSym = t.closest ? t.closest('[data-symptom]') : null;
    if (optSym) {
      var idx = Number(optSym.getAttribute('data-symptom'));
      state.symptom = AREAS[state.area].symptoms[idx];
      state.size = null;
      state.sizeLabel = '';
      state.sizeNote = '';
      if (pickedSym) pickedSym.textContent = state.symptom.label;
      go(3);
      return;
    }

    var optSize = t.closest ? t.closest('[data-size]') : null;
    if (optSize) {
      var k = optSize.getAttribute('data-size');
      if (!SIZES[k]) return;
      state.size = k;
      state.sizeLabel = SIZES[k].label;
      state.sizeNote = SIZES[k].note;
      if (sizeInput) sizeInput.classList.remove('is-err');
      if (errBox) errBox.hidden = true;
      renderResult();
      go(4);
      return;
    }

    var back = t.closest ? t.closest('[data-back]') : null;
    if (back) {
      var b = Number(back.getAttribute('data-back'));
      if (b === 1) { if (pickedArea2) pickedArea2.textContent = state.area ? AREAS[state.area].label : '—'; }
      go(b);
      return;
    }

    if (t.closest && t.closest('[data-diag-quote]')) {
      if (state.symptom && state.sizeLabel) toQuote();
      return;
    }

    if (t.closest && t.closest('[data-restart]')) {
      state = { area: null, symptom: null, size: null, sizeLabel: '', sizeNote: '' };
      if (pickedArea) pickedArea.textContent = '—';
      if (pickedArea2) pickedArea2.textContent = '—';
      if (pickedSym) pickedSym.textContent = '—';
      if (opts2) opts2.innerHTML = '';
      if (sizeInput) sizeInput.value = '';
      if (resultPanel) resultPanel.innerHTML = '';
      go(1);
    }
  });

  function customSize() {
    if (!sizeInput) return;
    var raw = String(sizeInput.value || '').replace(/[^0-9.]/g, '');
    var n = parseFloat(raw);
    if (!raw || isNaN(n) || n <= 0 || n > 100000) {
      sizeInput.classList.add('is-err');
      if (errBox) { errBox.hidden = false; errBox.textContent = '면적을 숫자로 입력해 주세요. (예: 450)'; }
      sizeInput.focus();
      return;
    }
    sizeInput.classList.remove('is-err');
    if (errBox) errBox.hidden = true;
    var label = (n >= 10 ? Math.round(n).toLocaleString('en-US') : n) + '㎡';
    state.size = 'custom';
    state.sizeLabel = '약 ' + label;
    state.sizeNote = n < 100
      ? '입력하신 면적은 소규모 범위입니다. 최소 시공 면적과 출장 가능 여부를 함께 확인해 안내드립니다.'
      : n >= 1000
        ? '입력하신 면적은 대면적입니다. 스프레이(폴리우레아)나 기계 시공, 구역 분할 시공을 함께 검토합니다.'
        : '입력하신 면적을 기준으로 자재 소요량과 공정 일수를 산정해 안내드립니다.';
    renderResult();
    go(4);
  }

  var customBtn = root.querySelector('[data-size-custom]');
  if (customBtn) customBtn.addEventListener('click', customSize);
  if (sizeInput) {
    sizeInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); customSize(); }
    });
    sizeInput.addEventListener('input', function () {
      sizeInput.classList.remove('is-err');
      if (errBox) errBox.hidden = true;
    });
  }

  go(1);
})();
