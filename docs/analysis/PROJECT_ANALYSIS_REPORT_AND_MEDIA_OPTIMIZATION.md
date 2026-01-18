# FANKATSU 프로젝트 종합 분석 및 멀티미디어 최적화 리포트

**작성일**: 2026-01-18
**버전**: v1.0
**분석 대상**: FANKATSU (비수탁형 크립토 결제 기반 팬 플랫폼)

---

## 1. 섹션 1: 프로젝트 종합 분석 (Overall Analysis)

### 1.1 아키텍처 및 설계 (Architecture & Design)
이 프로젝트는 **Feature-Sliced Design (FSD)** 패턴을 채택하여 확장성과 유지보수성이 매우 뛰어납니다. 특히 `Repository Pattern`을 사용하여 `Mock` 데이터와 `Supabase` 실제 데이터를 환경 변수 하나로 스위칭할 수 있게 설계한 점은 개발 생산성과 테스트 용이성 측면에서 매우 우수한 설계입니다.

*   **비수탁(Non-custodial) 모델**: 플랫폼이 자금을 보관하지 않고 크리에이터와 팬의 지갑 간 직접 전송(P2P)을 유도하는 설계는 보안 리스크를 줄이고 규제 이슈를 최소화하는 현명한 전략입니다.
*   **보안 설계**: HttpOnly 쿠키 사용, CSP(Content Security Policy) 적용, Edge Functions를 통한 서버 사이드 결제 검증 등 보안에 대한 고려가 깊습니다.

### 1.2 기능 완성도 (Functionality)
MVP(Minimum Viable Product) 단계에서 필요한 핵심 기능이 대부분 구현되어 있습니다.

*   **콘텐츠 관리**: 포스트 CRUD, 댓글/대댓글, 미디어 업로드 등이 충실히 구현됨.
*   **결제 시스템**: Polygon 기반의 USDT, USDC, JPYC 지원 및 온체인 트랜잭션 검증 로직이 Edge Function에 잘 구현되어 있습니다.
*   **인증**: OAuth 및 이메일 인증, 2FA 등 필수 보안 기능이 포함됨.

### 1.3 UI/UX 및 프론트엔드 품질
*   **반응형 디자인**: Tailwind CSS를 활용한 모바일 퍼스트 접근 방식이 잘 적용되어 있습니다.
*   **낙관적 UI (Optimistic UI)**: 좋아요, 팔로우 등의 동작에서 서버 응답을 기다리지 않고 UI를 먼저 갱신하여 체감 속도를 높인 점이 훌륭합니다.
*   **접근성**: WCAG 가이드라인을 고려한 색상 대비 및 ARIA 속성 사용 흔적이 보입니다.

### 1.4 테스트 및 품질 보증 (Testing)
*   **커버리지**: Unit Test(Vitest)와 E2E Test(Playwright)가 모두 구축되어 있으며, Mock 모드와 실제 Supabase 모드를 분리하여 테스트하는 전략은 매우 모범적입니다.
*   **CI/CD**: Vercel 배포 및 자동화된 테스트 흐름이 고려되어 있습니다.

### 1.5 문서화 및 PRD 적합성
*   문서화(`docs/`)가 매우 체계적입니다. 아키텍처, 데이터 모델, 보안 감사 로그 등이 잘 정리되어 있어 협업에 유리합니다.
*   PRD(제품 요구 사항)에 명시된 'OnlyFans 유사 플랫폼', '비수탁 결제' 등의 핵심 요구사항을 기술적으로 잘 풀어냈습니다.

---

## 2. 섹션 2: 멀티미디어 로딩 문제 분석 및 해결 방안

현재 프로젝트에서 멀티미디어(이미지, 동영상) 로딩 속도가 느린 주된 원인과 이에 대한 기술적 해결책을 분석했습니다.

### 2.1 로딩 지연의 원인 분석 (Root Cause Analysis)

#### A. Waterfall Request 구조 (가장 큰 원인)
현재 `SupabasePostRepository.ts`의 `getFeed` 로직을 보면 다음과 같은 흐름으로 동작합니다.
1. `posts` 테이블을 조회합니다.
2. 조회된 포스트 중 `private bucket`에 있는 미디어가 있다면, **각 포스트마다 별도로 Edge Function (`get-media-url`)을 호출**하여 Signed URL을 받아옵니다.
3. 이 과정이 비동기(`Promise.all`)로 처리되더라도, 포스트 목록을 가져온 후 다시 네트워크 요청을 보내야 하므로 **RTT(Round Trip Time)가 두 배 이상 발생**합니다. Edge Function의 Cold Start 시간까지 겹치면 지연은 더 심해집니다.

#### B. 동영상 스트리밍 부재
현재 코드는 동영상 파일(`.mp4`, `.mov` 등)을 원본 그대로 로딩합니다.
*   **문제점**: 모바일 환경에서 수십~수백 MB의 고화질 영상을 통째로 다운로드하려고 시도합니다.
*   **영향**: 초기 재생까지 버퍼링이 길어지고, 데이터 소모가 큽니다. HLS(m3u8)와 같은 적응형 비트레이트 스트리밍(Adaptive Bitrate Streaming)이 적용되지 않았습니다.

#### C. 이미지 최적화 전략의 한계
`LazyImage` 컴포넌트에서 Supabase Image Transformation을 사용하고 있으나, 리스트 뷰(피드)에서 너무 고해상도의 이미지를 요청하고 있을 가능성이 큽니다. 또한, `Signed URL`은 캐싱이 까다로워 CDN 효율이 떨어질 수 있습니다.

---

### 2.2 해결 방안 및 조치 계획 (Mitigation Plan)

#### 1단계: Signed URL 발급 로직 최적화 (단기)
*   **문제**: 애플리케이션 레벨에서의 하이드레이션(Hydration).
*   **해결**: **Database Function (RPC) 도입**.
    *   PostgreSQL 내부에서 `storage.foldername()` 등을 활용하거나, 쿼리 시점에 Signed URL을 생성하여 포스트 데이터와 함께 **한 번의 요청으로 반환**받도록 쿼리를 수정해야 합니다.
    *   또는, Signed URL의 유효기간을 길게 설정하고 클라이언트 측 캐싱(React Query 등)을 적극 활용해야 합니다.

#### 2단계: 동영상 처리 파이프라인 구축 (중기)
*   **문제**: 원본 비디오 파일 재생.
*   **해결**:
    *   **Mux**나 **Cloudflare Stream** 같은 전문 비디오 호스팅 솔루션을 도입하거나,
    *   Supabase Storage에 업로드 시 Edge Function 트리거를 통해 **FFmpeg**로 썸네일/프리뷰(저용량 GIF/WebP)/HLS 스트리밍 파일로 변환하는 파이프라인을 구축해야 합니다.
    *   피드에서는 자동 재생 시 저용량 프리뷰만 보여주고, 클릭 시 고화질 원본을 로드하는 UX로 변경합니다.

#### 3단계: CDN 및 캐싱 전략 강화 (상시)
*   **CDN**: Supabase 앞에 Cloudflare와 같은 CDN을 배치하여 미디어 전송 속도를 높입니다.
*   **Preloading**: 사용자가 스크롤을 내릴 때 `IntersectionObserver`를 활용하여 뷰포트에 들어오기 직전의 미디어를 미리 로드(Preload)합니다. (`<link rel="preload">` 동적 삽입)
*   **BlurHash**: 이미지 로딩 전 흐릿한 저용량 이미지를 먼저 보여주는 BlurHash 기법을 적용하여 체감 속도(Perceived Performance)를 개선합니다. (현재 LazyImage에 유사 기능이 있으나 Base64 해시를 DB에 저장하여 네트워크 요청 없이 즉시 보여주도록 개선 필요)

### 요약 결론
현재의 성능 저하는 **"보안을 위한 Signed URL 발급 과정에서의 네트워크 오버헤드"**와 **"동영상 최적화 부재"**가 주된 원인입니다. DB 레벨에서의 URL 서명 처리와 비디오 트랜스코딩 도입이 시급합니다.
