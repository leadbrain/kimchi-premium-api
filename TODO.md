# Kimchi Premium API — TODO

## 현재 상태
- ✅ 코드 완성 (kimchi.ts + index.ts)
- ✅ 로컬 테스트 통과 (김치 프리미엄 계산 정상)
- ✅ Cloudflare Workers 배포 완료
- ✅ 루트 엔드포인트 (`/`) 정상 작동
- ❌ x402 결제 엔드포인트 (`/kimchi-premium`) — facilitator 문제

## 핵심 이슈
x402.org 공식 facilitator가 **메인넷을 지원하지 않음** (2026-02-24 확인):
- `eip155:84532` = Base Sepolia (테스트넷)
- `solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1` = Solana Devnet
- 메인넷 지원 없음

## 다음 단계
1. **대안 facilitator 조사** — Dexter, PayAI 등 메인넷 지원하는 facilitator 찾기
2. **Solana devnet으로 먼저 테스트** — 동작 검증 후 메인넷 전환
3. **자체 facilitator 운영** — x402 서버 자체 운영 가능한지 조사
4. **Base mainnet 검토** — 가스비 문제 있지만, facilitator가 지원하면 우선 시작

## 파일 구조
```
src/
  index.ts     — Hono 서버 + x402 미들웨어
  kimchi.ts    — 김치 프리미엄 계산 로직
  test-kimchi.ts — 독립 테스트
wrangler.toml  — Cloudflare Workers 설정
```

## Solana 지갑
`Fud6r47Ld26eZhfwNFnA5PjkUAEnJvKHp6wrUbmfwLqj`
