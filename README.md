# Good Movie - 영화 추천 서비스

TMDb API를 활용한 두 가지 독특한 영화 추천 방식을 제공하는 웹 애플리케이션입니다.

## 주요 기능

### 1. The Vibe Matcher (무드 & 색감 기반 추천)
- 단순한 장르가 아닌, 영화의 전반적인 분위기, 톤, 색감을 기준으로 영화를 추천
- 8가지 무드 선택 가능:
  - 고요하고 명상적인
  - 긴장감 넘치는 느와르
  - 따뜻하고 노스탤지어적인
  - 강렬한 원색의
  - 멜랑꼴리한 블루
  - 어둡고 공포스러운
  - 미래지향적 SF
  - 로맨틱한 파스텔

### 2. The Sequelizer (인과 관계 추천)
- 특정 영화를 선택하면, 그 영화에서 영감을 받은 후대 영화를 추천
- TMDb의 키워드, 장르, 추천 시스템을 활용하여 연결고리 찾기
- 공식 시리즈물 외에도 세계관이나 감독이 연결된 비공식적인 연결고리 추천

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 TMDb API 키를 설정하세요:

```env
NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
```

**TMDb API 키 발급 방법:**
1. [TMDb](https://www.themoviedb.org/)에 회원가입
2. [API 설정 페이지](https://www.themoviedb.org/settings/api)에서 API 키 발급
3. 발급받은 API 키를 `.env.local` 파일에 추가

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 기술 스택

- **Next.js 16** - React 프레임워크
- **TypeScript** - 타입 안정성
- **Tailwind CSS** - 스타일링
- **TMDb API** - 영화 데이터

## 프로젝트 구조

```
good-movie/
├── app/
│   ├── api/
│   │   └── movies/
│   │       ├── vibe/route.ts      # 무드 기반 추천 API
│   │       ├── sequelizer/route.ts # 인과 관계 추천 API
│   │       └── search/route.ts    # 영화 검색 API
│   ├── layout.tsx
│   └── page.tsx                    # 메인 페이지
├── components/
│   ├── VibeMatcher.tsx            # 무드 기반 추천 컴포넌트
│   └── Sequelizer.tsx              # 인과 관계 추천 컴포넌트
├── lib/
│   ├── tmdb.ts                     # TMDb API 클라이언트
│   └── mood-mapping.ts             # 무드 설정 및 매핑
└── public/                         # 정적 파일
```

## 사용된 TMDb API

- `/search/movie` - 영화 검색
- `/movie/{id}` - 영화 상세 정보
- `/movie/{id}/recommendations` - 영화 추천
- `/movie/{id}/keywords` - 영화 키워드
- `/keyword/{id}/movies` - 키워드로 영화 검색
- `/discover/movie` - 장르별 영화 검색
- `/genre/movie/list` - 장르 목록
- `/search/keyword` - 키워드 검색

## 배포

이 프로젝트는 Vercel에 쉽게 배포할 수 있습니다:

1. GitHub에 프로젝트 푸시
2. [Vercel](https://vercel.com)에서 프로젝트 import
3. 환경 변수 `NEXT_PUBLIC_TMDB_API_KEY` 설정
4. 배포 완료!

## 라이선스

MIT
