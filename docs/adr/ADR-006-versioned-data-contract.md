# ADR-006 · Versioned Data Contract

**상태:** Accepted · **날짜:** 2026-12-10

> **결정** — ai → explorer 산출물을 **버전이 붙은 Data Contract** 로 정의한다. 계약 원본은 ecosystem 에만 두고, SemVer 를 따른다.

## 배경

[ADR-005](ADR-005-separation-of-analysis-and-visualization.md) 로 ai 와 explorer 를 갈랐다.
그러면 둘 사이에 **인터페이스**가 생긴다. 인터페이스를 문서 없이 두면 이렇게 된다.

- ai 가 열 이름을 바꾼다 → explorer 가 깨진다. 운이 좋으면 에러, 나쁘면 **빈 화면**
- explorer 가 기대하는 필드를 ai 가 만드는지 아무도 확신하지 못한다
- 산출물이 언제 만든 건지 모른 채 서비스된다

세 번째가 가장 위험하다. **조용히 낡은 데이터를 새 UI 로 보여주는 것**은 에러가 안 나서
한참 뒤에야 발견된다.

### 이 프로젝트가 이미 겪은 일

2026-12-09, 파이프라인을 다시 돌렸더니 기준선이 0.1244 → 0.1442 로 바뀌었다.
원인 중 하나는 `.output/modeling/labelled.csv` 가 **9일 전 파일인 채로 읽히고 있었던 것**이다.
에러는 없었다. 숫자만 틀렸다.

산출물에 버전이 붙어 있었다면 즉시 드러났을 문제다.

## 결정

**ai → explorer 산출물을 버전이 붙은 Data Contract 로 정의한다.**

1. 계약 원본은 **ecosystem 에만** 둔다 ([`contracts/DATA_CONTRACT.md`](../../contracts/DATA_CONTRACT.md))
2. 모든 산출물 묶음에 `manifest.json` 이 따라간다
3. explorer 는 **지원 범위 밖 `schema_version` 을 거부한다.** 적재하지 않고 경보한다
4. SemVer 를 따른다

| 변경 | 버전 |
|---|---|
| 선택 필드 추가 | PATCH |
| 필수 필드 추가 · 의미 변경 | MINOR |
| 필드 삭제 · 자료형 변경 | MAJOR |

MINOR 이상은 explorer 가 대응할 때까지 두 버전을 함께 낸다.

### manifest 가 답해야 하는 질문

| 필드 | 답하는 질문 |
|---|---|
| `schema_version` | 이 모양을 내가 읽을 수 있나? |
| `dataset_version` | 어떤 데이터 스냅샷인가? |
| `analysis_run_id` · `git_commit` | 어떤 코드가 만들었나? |
| `kb_version` | 어떤 표준으로 표준화했나? |
| `checksum` | 전송 중 깨지지 않았나? |
| **`is_synthetic`** | **진짜 결과인가 데모인가?** |

마지막 필드가 중요하다. **Demo 데이터와 실제 연구 결과가 섞이면 플랫폼 전체의 신뢰가 깨진다.**
explorer 는 `is_synthetic: true` 를 화면에 표시해야 한다.

## 실패하면 멈춘다

버전이 안 맞으면 explorer 는 **이전 산출물을 유지하고 경보한다.**
"일단 읽어 보고 되는 만큼"은 하지 않는다. 부분적으로 읽힌 데이터가 가장 찾기 어렵다.

## 결과

**좋아지는 것**
- 깨짐이 **배포 시점에** 드러난다. 사용자가 발견하지 않는다
- ai 와 explorer 가 독립적으로 움직일 수 있다
- 산출물 하나로 원본 accession 까지 되짚을 수 있다

**나빠지는 것**
- 필드 하나 추가에도 계약 문서를 고쳐야 한다 — 의도한 마찰이다
- 과도기에 두 버전을 함께 내야 한다
- manifest 생성을 빠뜨리면 전부 무의미하다 → **생성 자동화가 필수다**

## 대안

| 대안 | 왜 안 골랐나 |
|---|---|
| 계약 없이 관례로 | 위 배경 그대로 |
| explorer 가 ai 스키마를 직접 import | 저장소 결합. ADR-001 · 005 와 충돌 |
| GraphQL 스키마를 계약으로 | 서빙 계층이 계약이 되면 저장 형식을 못 바꾼다 |
| Protobuf · Avro | 타입은 엄격하지만 사람이 읽기 어렵다. 지금은 문서 + JSON Schema 가 낫다 |

## 지금 상태

계약은 `0.1.0-draft` 이고 **이 계약을 따르는 산출물은 아직 없다.**
`contracts/schemas/` 도 비어 있다.

`1.0.0` 승격 조건: 실제 산출물이 한 번 explorer 에 적재되고, 미확정 5건이 결정됐을 때.
