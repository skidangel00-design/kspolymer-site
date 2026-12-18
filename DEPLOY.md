# KS POLYMER 홈페이지 — 배포 준비 문서

정적 사이트입니다. 서버·DB·빌드 과정이 없고, 폴더를 그대로 올리면 됩니다.
**아직 배포하지 않았습니다.** 아래는 그대로 실행할 수 있는 절차입니다.

- 대상 도메인: **kspolymer.com**
- 호스팅: GitHub Pages (무료)
- 사이트 루트: `work/homepage/`
- 포함된 파일: `.nojekyll`, `CNAME`, `robots.txt`, `sitemap.xml`, `404.html`

---

## 1. 폴더 구조

```
work/homepage/
  index.html          메인 (히어로 A안: 제품 | 시공 분할)
  products.html       제품 라인업 · 물성표 · 카탈로그
  methods.html        시공 공법 12개 (복합시트·수작업 우레아·외벽·보수보강·균열·인젝션·탄소보강)
  cases.html          시공사례 366건 (필터·검색·페이지네이션·라이트박스)
  resources.html      공지사항·기술자료 10건 + 보수자료 4건 + 다운로드
  404.html            없는 주소 안내
  .nojekyll           Jekyll 처리 비활성 (필수)
  CNAME               kspolymer.com
  robots.txt
  sitemap.xml
  assets/
    style.css         디자인 시스템 (다크 네이비 #0b1c30 / 골드 #c9a24b)
    app.js            헤더·메뉴·리빌·언어(Google 번역)·아코디언·섹션 내비·견적 폼
    diagnostic.js     스마트 공법·제품 진단기 (3단계 선택 → 추천 → 견적 폼 자동 채움)
    cases.js          시공사례 렌더링/필터/라이트박스
    data/cases.js     366건 데이터 (페이지에서 직접 로드)
    data/cases.json   같은 데이터의 JSON 원본
    case-img/KSG-###/  사례별 현장 사진 (600px, 총 5,941장)
    ref-img/          자료실 사진 55장
    img/              로고·히어로·제품 이미지
    img/products/     제품 패키지 이미지 (KS-PU100 ~ KS-CRETE)
    docs/             KS_POLYMER_Catalog_KR.pdf · KS_POLYMER_Export_Catalog.pdf
```

모든 경로는 **상대 경로**입니다. 하위 폴더(`/repo-name/`)에 올려도, 루트 도메인에 올려도 그대로 동작합니다.

---

## 2. 배포 전 확인 (권장)

```bash
cd work/homepage

# 1) 금지 표기(옛 회사명·대표자명·옛 전화번호) + 국외판매 표기 + 깨진 링크 + 누락 사진을 한 번에 검사
python3 ../homepage-build/verify_site.py
# → RESULT: PASS 가 나와야 합니다.

# 2) 로컬 미리보기 (http 서버 권장 — 구글 번역 위젯 확인용)
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/index.html
```

## 3. GitHub Pages 배포 (한 번에)

`gh` CLI 로그인이 되어 있는 상태에서:

```bash
cd work/homepage
git init -b main
git add .
git commit -m "KS POLYMER website: 5 pages + 366 cases + catalogs"

# 저장소 생성 + 푸시 (공개 저장소여야 무료 Pages 사용 가능)
gh repo create ks-polymer-site --public --source=. --remote=origin --push

# GitHub Pages 켜기 (main 브랜치 루트)
gh api -X POST repos/{owner}/ks-polymer-site/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

`{owner}` 는 본인 GitHub 아이디로 바꾸거나 아래처럼 자동으로 넣습니다.

```bash
gh api -X POST repos/$(gh api user -q .login)/ks-polymer-site/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

배포 후 1~2분 뒤 `https://<아이디>.github.io/ks-polymer-site/` 에서 확인할 수 있습니다.
(단, `CNAME` 파일이 있으면 커스텀 도메인으로 리다이렉트되므로 5번 순서를 참고하세요.)

---

## 4. 커스텀 도메인 (kspolymer.com) — DNS

도메인 등록기관(가비아·후이즈·Cloudflare 등) DNS 설정에서:

**루트 도메인 `kspolymer.com` (A 레코드 4개)**

| 타입 | 이름 | 값 |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

**`www.kspolymer.com` (CNAME 1개)**

| 타입 | 이름 | 값 |
|---|---|---|
| CNAME | www | `<아이디>.github.io` |

IPv6를 쓰려면 AAAA도 함께: `2606:50c0:8000::153`, `2606:50c0:8001::153`,
`2606:50c0:8002::153`, `2606:50c0:8003::153`

DNS 전파는 보통 10분~1시간, 최대 24시간입니다.

---

## 5. 순서 주의 — CNAME 과 DNS

이 폴더에는 이미 `CNAME`(kspolymer.com)이 들어 있습니다. **DNS를 연결하기 전에 배포하면**
`github.io` 주소가 커스텀 도메인으로 넘어가 일시적으로 "사이트를 찾을 수 없음"이 될 수 있습니다.

두 가지 중 하나를 고르세요.

**A. DNS를 먼저 연결하고 배포 (권장)**
1. 4번의 DNS 레코드를 먼저 등록
2. 3번 배포 → 몇 분 뒤 `https://kspolymer.com` 접속
3. GitHub 저장소 Settings → Pages → **Enforce HTTPS** 체크

**B. 배포를 먼저 하고 도메인은 나중에**
```bash
mv CNAME CNAME.hold        # 배포 전에 잠시 보관
# … 배포 후 github.io 주소로 확인 …
mv CNAME.hold CNAME        # DNS 연결 시점에 되돌리고 커밋·푸시
```
또는 GitHub 화면에서 저장소 Settings → Pages → Custom domain 에 `kspolymer.com` 을 입력해도
같은 효과입니다(이때 저장소에 CNAME 파일이 자동 생성됩니다).

HTTPS 인증서는 도메인 연결 후 자동 발급되며, 최대 24시간 걸릴 수 있습니다.

---

## 6. 수정·업데이트

```bash
cd work/homepage
# 파일 수정 후
git add -A && git commit -m "update" && git push
```
푸시하면 1분 내 자동 반영됩니다.

- **시공사례 추가/수정**: `assets/data/cases.js`(또는 `cases.json`)와 `assets/case-img/`만 바꾸면 됩니다.
  데이터는 `{id, t(제목), d(날짜), city, prov, b(건물), m(공법코드), ml(공법명), im(사진경로 배열), nt(메모)}` 형식입니다.
- **공법 코드**: `complex`(복합시트) `polyurea` `urethane` `sheet` `acrylic` `epoxy` `etc`
- **카탈로그 교체**: `assets/docs/`의 PDF를 같은 이름으로 바꿔 넣으면 됩니다.

---

## 7. 용량·한도

| 항목 | 값 |
|---|---|
| 사이트 전체 | 약 330MB (사진 5,941장 포함) |
| 사진 1장 | 평균 52KB (600×338) |
| GitHub Pages 권장 한도 | 1GB (사이트), 100MB (파일 1개) |

사진을 더 줄이려면 `assets/case-img/`를 WebP로 변환하면 절반 이하로 줄어듭니다.
(현재는 브라우저 호환성을 위해 JPEG 원본을 그대로 사용합니다.)

---

## 8. 체크리스트

- [ ] `verify_site.py` 결과 PASS (금지 표기 0건·깨진 링크 0건)
- [ ] 데스크톱·모바일에서 5개 페이지 확인 (가로 스크롤 없음)
- [ ] 시공사례 필터·검색·페이지 이동·사진 넘기기 동작
- [ ] 카탈로그 PDF 다운로드 동작
- [ ] 언어 선택 → English 전환 시 전화번호가 `+82-10-6759-0806` 으로 표시
- [ ] DNS 연결 후 HTTPS 적용 확인
