# StemCell Atlas Ecosystem

> **From Transcriptomes to Cell Fate.**
> Knowledge · Data · Intelligence · Discovery
>
> 저장소 **3**개 · ADR **6**건 · Data Contract **0.1.0-draft** · 진행 **Phase 00**

줄기세포 전사체 데이터를 표준화하고, 분석하고, 분화 상태를 예측하고, 그 결과를
공개 Cell Atlas 로 내보내는 연구 플랫폼의 **거버넌스 저장소**다.

이 저장소에는 **코드가 없다.** 세 저장소를 관통하는 공통 설계 · 표준 · 계약만 둔다.
같은 표준을 두 곳에 적어 두지 않기 위해서다 ([ADR-006](docs/adr/ADR-006-versioned-data-contract.md)).

**현재 상태:** Phase 00 (설계 · 문서 정비). 분석 엔진만 일부 구현돼 있다 — [아래](#지금-실제로-있는-것).

---

## 저장소 셋

| 저장소 | 역할 | 상태 |
|---|---|---|
| **stemcell-atlas-ecosystem** (여기) | 공통 설계 · 표준 · Data Contract · ADR | 설계 중 |
| [**stemcell-atlas-ai**](https://github.com/heesohee/stemcell-atlas-ai) | 연구 · 분석 엔진. KB, 전처리, 전사체 분석, ML, MLflow | 일부 구현 |
| [**stemcell-atlas-explorer**](https://github.com/heesohee/stemcell-atlas-explorer) | Cell Atlas 웹 서비스. Next.js + FastAPI | 미착수 |

```mermaid
flowchart LR
    ECO["<b>ecosystem</b><br/>표준 · 계약 · ADR"]
    AI["<b>ai</b><br/>분석 엔진"]
    EXP["<b>explorer</b><br/>웹 서비스"]

    ECO -- "표준을 따른다" --> AI
    ECO -- "표준을 따른다" --> EXP
    AI  -- "계약에 맞는 산출물" --> EXP

    style ECO fill:#1f2937,color:#fff,stroke:#111827
    style AI  fill:#065f46,color:#fff,stroke:#064e3b
    style EXP fill:#1e40af,color:#fff,stroke:#1e3a8a
```

**ai 는 산출물을 만들고, explorer 는 읽기만 한다.** explorer 가 분석을 다시 구현하지 않는다
([ADR-005](docs/adr/ADR-005-separation-of-analysis-and-visualization.md)).
둘 사이의 유일한 접점은 [Data Contract](contracts/DATA_CONTRACT.md) 다.

세 저장소는 독립적으로 Git 관리한다. 초기에는 Submodule 을 쓰지 않는다
([ADR-001](docs/adr/ADR-001-three-repository-strategy.md)).

---

## 문서

### 아키텍처
| 문서 | 다루는 것 |
|---|---|
| [시스템 아키텍처](docs/architecture/system_architecture.md) | 전체 흐름, 경계, 저장소 책임 분리 |
| [데이터 아키텍처](docs/architecture/data_architecture.md) | 수집 → 표준화 → 저장 → 발행, 메타데이터 엔티티 |
| [Knowledge 아키텍처](docs/architecture/knowledge_architecture.md) | 온톨로지, KB 논리 모델, 매핑과 근거 |
| [MLOps 아키텍처](docs/architecture/mlops_architecture.md) | MLflow, 실험 추적, Model Registry, 승격 규칙 |
| [서비스 아키텍처](docs/architecture/service_architecture.md) | Explorer 화면, API, 배포 |

### 연구 · 계약
| 문서 | 다루는 것 |
|---|---|
| [연구 계획](docs/research/research_plan.md) | 연구 질문, 가설, 평가 설계, 반증 조건 |
| [Data Contract](contracts/DATA_CONTRACT.md) | ai → explorer 산출물 명세 (버전 관리) |
| [ROADMAP](ROADMAP.md) | Phase 00–12, 완료 기준 |
| [ADR](docs/adr/) | 주요 기술 결정과 그 근거 |
| [초기 작업 목록](docs/INITIAL_TASKS.md) | GitHub Issue 후보 · 우선순위 · 의존 관계 |

---

## 지금 실제로 있는 것

문서가 계획을 적는 곳이라 실제와 벌어지기 쉽다. **2026-12-10 기준 사실만** 적는다.

| | 상태 |
|---|---|
| 데이터셋 카탈로그 | 108개 (accession 전수 조회 확인) — CSV, 아직 Parquet 아님 |
| 내려받아 분석 중 | 7개 |
| 조건 큐레이션 | 5개 데이터셋 · 86 샘플 |
| 세포 조성 라벨 | 4개 연구 · 54 조건 (위 · 폐 · 심장) |
| Bulk DEG | limma-voom / 분위수정규화 구현 |
| scRNA 주석 | 마커 argmax — **포화 문제 있음, 수정 대기** |
| 기준선 | T00 측정 완료 (class MAE 0.1442) |
| 학습된 모델 | **없음** |
| Knowledge Base | **없음** — 마커 · 경로 매핑 CSV 2개뿐 |
| Explorer | **없음** |

> ⚠ **알려진 문제 — T01 보류.** scRNA 주석이 포화돼 있다(생쥐 EB 조건에서 pit 0.996,
> unassigned 1.5%). 라벨을 고치기 전에는 모델을 학습하지 않는다.
> 경위: [stemcell-atlas-ai/experiments/T00_baseline/README.md](https://github.com/heesohee/stemcell-atlas-ai/blob/main/experiments/T00_baseline/README.md)

**검증되지 않은 수치를 이 저장소 어디에도 적지 않는다.** 계획은 계획이라고 쓴다.

---

## 원칙

1. 연구 재현성이 먼저다. 보고하는 수치는 파이프라인을 처음부터 한 번 돌린 직후의 것만 쓴다.
2. 분석 로직과 시각화 로직을 섞지 않는다.
3. 공통 표준은 여기에만 정의하고, 하위 저장소는 버전을 지정해 참조한다.
4. 주요 기술 결정은 [ADR](docs/adr/) 로 남긴다. 번복도 ADR 로 남긴다.
5. 실제 연구 결과와 Synthetic Demo Data 를 명확히 구분한다.
6. 대용량 데이터와 모델 가중치는 GitHub 밖에서 관리한다.
7. 인증 정보 · 토큰 · 개인정보를 커밋하지 않는다.
8. 문서는 한글, 코드와 이름은 영어.

## 라이선스

MIT. 외부 데이터와 온톨로지는 각자의 라이선스를 따른다 —
[데이터 아키텍처](docs/architecture/data_architecture.md#라이선스와-접근-조건) 참고.
