# 인증 시스템 전환 분석 보고서 (개정판)

**작성일**: 2026-01-18
**버전**: v1.1
**주제**: 이메일 기반 인증 제거 및 Wallet / Telegram / Twitter 중심 인증 체계 전환 타당성 분석

---

## 1. 개요 (Executive Summary)

FANKATSU는 **비수탁형(Non-custodial) 크립토 결제**를 핵심 가치로 하는 니치 플랫폼으로, 기존 Web2 방식의 이메일/Google OAuth 인증보다 **Self-custody Wallet** 및 **Telegram** 기반 인증이 제품의 정체성, 보안성, 그리고 타겟 유저 특성에 더 부합합니다.

본 보고서는 다음 핵심 질문에 답하기 위해 작성되었습니다.

> **“이메일 로그인을 제거하고 Wallet / Telegram / Twitter 기반 인증만으로 플랫폼을 운영하는 것이 기술적으로, 그리고 제품적으로 가능한가?”**

**결론**: 이메일 완전 제거는 **‘지갑 로그인 + Telegram 연동’**을 전제로 할 경우 기술적으로 가능합니다. 단, Wallet / Telegram / Twitter는 동일한 위상의 인증 수단이 아니며, 각각의 역할을 명확히 분리하지 않으면 실패할 확률이 높습니다.

---

## 2. 전략 전제 및 시장 가정 (Assumptions)

본 전략은 아래 전제가 충족된다는 가정하에만 유효합니다. 이 전제가 성립하지 않을 경우, 이메일 완전 제거 전략은 재검토가 필요합니다.

### 2.1 타겟 유저 가정
*   주요 타겟은 성인·팬덤·크립토 친화적인 니치 시장입니다.
*   사용자의 다수는 다음 중 하나 이상을 보유하고 있다고 가정합니다.
    *   Self-custody Wallet (MetaMask, Phantom, Trust Wallet 등)
    *   Telegram 계정
    *   Twitter(X) 계정

### 2.2 시장 현황
*   2025년 하반기 기준, 메이저 Self-custody Wallet 사용자 수는 약 1억 명 규모로 추산됩니다.
*   MetaMask 등 주요 지갑은 결제, 스테이블코인(mUSD), 계정 추상화 등 기능을 확장 중입니다.
*   Telegram은 자체 Wallet Bot 및 TON 생태계를 통해 단순 메신저를 넘어 크립토 네이티브 플랫폼으로 진화 중입니다.

---

## 3. 인증 수단의 역할 구분 (핵심 정의)

본 프로젝트에서 가장 중요한 설계 원칙은 다음과 같습니다.
**Wallet, Telegram, Twitter는 “동급 인증 수단”이 아닙니다. 각자의 역할이 다릅니다.**

| 구분 | 인증 수단 | 핵심 역할 | 설명 |
| :--- | :--- | :--- | :--- |
| **Primary Authentication** | **Self-custody Wallet** | **소유권 증명** | 계정 생성 및 접속의 주체 (Identity) |
| **Recovery / Communication** | **Telegram** | **복구·알림** | 계정 복구 수단 및 알림/CS 채널 (Backup) |
| **Social Proof / Marketing** | **Twitter(X)** | **신뢰·유입** | 크리에이터 신원 증명 및 마케팅 도구 (Reputation) |

이 역할 분리가 무너지면 보안 모델이 붕괴되거나, UX가 과도하게 복잡해지거나, 특정 외부 플랫폼에 과도한 종속이 발생합니다.

---

## 4. 인증 방식별 기술 타당성 분석

### 4.1 Self-Custody Wallet (Connect Wallet)
*   **대상**: MetaMask, Phantom, Trust Wallet 등
*   **기술 개요**:
    *   **SIWE (Sign-In with Ethereum)** 또는 체인별 서명 표준 사용.
    *   지갑 주소의 소유권을 **서명(Signature)**으로 증명하고, 서버는 이를 검증하여 세션(JWT)을 발급합니다.
*   **적합성 (High)**:
    *   결제 시스템과 자연스럽게 연결됩니다 (로그인 = 결제 준비 완료).
    *   비밀번호 및 개인정보 저장이 불필요하여 DB 유출 리스크가 최소화됩니다.
    *   FANKATSU의 “Non-custodial” 정체성과 완벽히 일치합니다.
*   **리스크 및 한계**:
    *   지갑 분실 시 복구 불가 (Self-custody의 본질적 한계).
    *   이메일 부재 시 알림 및 재방문 유도 채널이 부족합니다.
    *   **대응**: 보조 수단(Telegram)이 필수적입니다.

### 4.2 Telegram 인증 (Login + Bot)
*   **기술 개요**:
    *   Telegram Login Widget을 통한 원클릭 로그인.
    *   서버에서 해시 데이터를 검증 후 세션 발급.
    *   **Telegram Bot**을 통해 알림, 구독 갱신 메시지 등을 전송.
*   **적합성 (Medium-High)**:
    *   성인 콘텐츠 및 크립토 커뮤니티와 매우 높은 궁합을 보입니다.
    *   이메일 없이도 결제 알림, 구독 만료 알림, 공지/CS 메시지 전달이 가능한 유일한 대안입니다.
*   **Wallet Bot 연동에 대한 주의**:
    *   Telegram 내의 Wallet(TON Space)은 TON 체인 중심입니다.
    *   MetaMask 등 EVM 지갑과는 별개의 생태계이므로, **"Telegram ID ↔ EVM Wallet 주소"를 계정 레벨에서 연결(Account Linking)**하는 구조가 현실적입니다.

### 4.3 Twitter(X) 및 XMoney
*   **현황**:
    *   Twitter(X)의 OAuth 로그인은 안정적이나, XMoney나 자체 Wallet 기능은 외부 개발자 API로 안정적으로 공개되지 않았거나 중단된 상태입니다.
*   **적합성 (Low - 인증 기준)**:
    *   단순 로그인 수단으로는 Telegram이나 Wallet 대비 명확한 장점이 없습니다.
*   **활용 방안**:
    *   **로그인 수단보다는 "프로필 연동(소셜 증명)" 수단**으로 사용하는 것이 적합합니다.
    *   크리에이터 신뢰도 확보 및 외부 트래픽 유입용 마케팅 채널로 활용합니다.

---

## 5. 이메일 인증 제거의 기술적 타당성

이메일을 제거하고 운영하기 위해서는 다음과 같은 아키텍처가 필수적입니다.

### ✅ 가능한 구조 (Recommended)
1.  **Primary ID**: Wallet Address (지갑 주소)
2.  **Session**: Wallet Signature 검증 후 JWT 발급
3.  **Recovery / Notification**: **Telegram Login + Bot** 연동 필수

### ❌ 위험한 구조 (Avoid)
*   **Wallet Only**: 알림 채널 부재, 지갑 분실 시 계정 영구 상실.
*   **X 기반 인증 의존**: 플랫폼 리스크(API 정책 변경 등)에 취약하며 결제와 직접 연동되지 않음.
*   **이메일도 Telegram도 없는 구조**: 유저 리텐션(재방문)을 위한 수단이 전무함.

**결론**: 이메일을 제거하려면 **Telegram은 선택이 아닌 필수 안전장치**입니다.

---

## 6. 권장 우선순위 로드맵

### 🥇 Priority 1 — Self-Custody Wallet 로그인 (Identity)
*   MetaMask, Trust Wallet, Phantom 지원.
*   SIWE(Sign-In With Ethereum) 기반 구현.
*   FANKATSU의 핵심 정체성 확립.

### 🥈 Priority 2 — Telegram Login + Bot (Communication)
*   이메일 없는 시스템의 유일한 복구·알림·CS 채널 구축.
*   결제 완료 및 구독 갱신 알림 UX 안정화.

### 🥉 Priority 3 — Twitter(X) 계정 연동 (Reputation)
*   크리에이터 신뢰도 확보 및 마케팅 도구.
*   로그인의 핵심 수단이 아닌 부가 기능으로 구현.

---

## 7. 최종 결론

이메일 로그인을 제거하는 것은 기술적으로 가능하며, 프로젝트의 방향성과도 부합합니다.
그러나 그 조건은 명확합니다.

*   **Wallet은 “소유권”**
*   **Telegram은 “복구와 소통”**
*   **Twitter는 “마케팅”**

이 역할이 혼재되지 않고 명확히 분리되어 구현될 때, FANKATSU는 기존 Web2 플랫폼과 차별화된 강력한 Web3 팬덤 플랫폼이 될 수 있습니다.
