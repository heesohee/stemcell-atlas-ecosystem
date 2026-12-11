# 시스템 아키텍처

> 저장소 **3**개 · 데이터는 **한 방향**으로만 흐른다 · 되돌아오는 화살표 **없음**
>
> ecosystem 이 규칙을 정하고, ai 가 계산하고, explorer 가 보여준다.
> 무엇이 어디에 사는지와, 지금과 목표 사이의 거리를 적어 둔다.

## 1. 전체 흐름

```mermaid
flowchart TD
    subgraph EXT["External Data Sources"]
        GEO["NCBI GEO"]; SRA["NCBI SRA"]; CXG["CELLxGENE"]
        GXA["Expression Atlas"]; STF["Stemformatics"]
    end

    subgraph AI["stemcell-atlas-ai — 분석 엔진"]
        KF["<b>Knowledge Foundation</b><br/>온톨로지 · 엔티티 · 근거"]
        MS["<b>Metadata Schema &amp; Validation</b><br/>JSON Schema · Pydantic"]
        DE["<b>Data Engineering</b><br/>수집 · 전처리 · Harmonization"]
        SDS[("<b>Standardized Dataset</b><br/>Parquet · Zarr · H5AD")]
        TA["<b>Transcriptomics</b><br/>Bulk DEG · scRNA · Pseudobulk"]
        BI["<b>Biological Integration</b><br/>Pathway · Trajectory · GRN"]
        ML["<b>Machine Learning</b>"]
        XAI["<b>Explainable AI</b><br/>&amp; External Validation"]
        PUB["<b>Data Publication</b><br/>계약에 맞는 산출물"]
    end

    MLF[("<b>MLflow</b><br/>Tracking · Registry")]

    subgraph EXP["stemcell-atlas-explorer — 웹 서비스"]
        API["FastAPI"]; UI["Next.js Cell Atlas"]
    end

    ECO["<b>stemcell-atlas-ecosystem</b><br/>표준 · Data Contract · ADR"]

    EXT --> DE
    KF --> MS --> DE --> SDS --> TA --> BI --> ML --> XAI --> PUB
    KF -.표준 용어.-> DE
    ML <-.기록.-> MLF
    XAI <-.기록.-> MLF
    PUB -- "Data Contract" --> API --> UI
    MLF -. "승인된 모델만" .-> API
    ECO -. "표준을 정의" .-> AI
    ECO -. "표준을 정의" .-> EXP

    style ECO fill:#1f2937,color:#fff
    style MLF fill:#7c2d12,color:#fff
    style SDS fill:#374151,color:#fff
    style PUB fill:#065f46,color:#fff
```

## 2. 경계 — 무엇이 어디에 사는가

경계를 흐리면 같은 로직이 두 곳에 생기고, 둘이 조용히 어긋난다.
그래서 **경계는 규칙으로 정하고 ADR 에 남긴다.**

| | ecosystem | ai | explorer |
|---|---|---|---|
| 스키마 · 계약 **정의** | ✅ 유일 | ❌ 참조만 | ❌ 참조만 |
| 온톨로지 적재 · 매핑 | ❌ | ✅ | ❌ |
| 분석 (DEG · scRNA · ML) | ❌ | ✅ 유일 | ❌ |
| MLflow 기록 | ❌ | ✅ | ❌ 조회만 |
| 산출물 **생성** | ❌ | ✅ | ❌ |
| 산출물 **소비** | ❌ | — | ✅ |
| 웹 서비스 배포 | ❌ | ❌ | ✅ 유일 |
| 내부 검증용 시각화 | ❌ | ✅ 허용 | — |

### ai 의 `dashboard/` 는 왜 허용되는가

ai 저장소에는 이미 FastAPI 기반 데이터셋 대시보드가 있다. 겉보기에 §3.2 의
"실제 웹서비스는 이 Repository 에서 구현하지 않는다"와 부딪힌다.

구분 기준은 **누가 보는가**다.

| | ai `dashboard/` | explorer |
|---|---|---|
| 독자 | 분석하는 사람 (내부) | 연구자 일반 (공개) |
| 목적 | 큐레이션이 맞는지 눈으로 확인 | 연구 결과 탐색 |
| 데이터 | 저장소 안의 CSV 직접 | 계약 산출물 |
| 배포 | 안 한다 (localhost) | 한다 |

내부 검증 도구로 남기고 **공개 배포하지 않는다.** explorer 가 서면 역할이 겹치는지 다시 본다.
그때 겹치면 지운다 — 두 벌로 유지하지 않는다.

## 3. 데이터가 흐르는 방향

**한 방향이다.** explorer 가 ai 를 거꾸로 호출하지 않고, ai 가 explorer 를 알지 못한다.

```mermaid
sequenceDiagram
    participant R as 연구자
    participant AI as stemcell-atlas-ai
    participant S as 산출물 저장소
    participant E as explorer API
    participant U as Cell Atlas UI

    R->>AI: workflows 실행
    AI->>AI: 분석 · 학습 · 검증
    AI->>S: 계약 산출물 + manifest.json
    Note over S: schema_version · dataset_version<br/>analysis_run_id · checksum
    E->>S: manifest 읽고 버전 확인
    alt 계약 버전이 맞음
        E->>S: 산출물 적재
        U->>E: 질의
        E->>U: 응답
    else 버전이 안 맞음
        E-->>E: 적재 거부 · 경보
    end
```

버전이 안 맞으면 **조용히 넘어가지 않고 멈춘다.** 낡은 산출물을 새 UI 로 보여주는 것이
가장 찾기 어려운 종류의 오류다 — 이 프로젝트에서 이미 한 번 겪었다
([ADR-006](../adr/ADR-006-versioned-data-contract.md) 의 "왜 이 결정을 했나").

## 4. MLflow 의 위치

MLflow 는 파이프라인 **안**이 아니라 **옆**에 있다. 분석 결과를 만들지 않고 기록만 한다.

- ai 가 기록한다 (write)
- explorer 는 **승인된 모델과 그 지표만** 읽는다 (read)
- MLflow 서버 자체를 공개 웹에 노출하지 않는다 — explorer 의 FastAPI 가 앞에 선다

자세한 것은 [MLOps 아키텍처](mlops_architecture.md).

## 5. 지금과 목표 사이의 거리

설계는 목표를 적는다. **지금 구현된 것과 다르다는 것을 명시해 둔다.**

| 요소 | 목표 | 2026-12-10 현재 |
|---|---|---|
| Knowledge Base | DuckDB + Parquet | 없음. 마커 · 경로 매핑 CSV 2개 |
| 메타데이터 저장 | Parquet + 스키마 검증 | CSV, 검증 없음 |
| 워크플로 | Snakemake | bash 스크립트 |
| Bulk DEG | DESeq2 · edgeR | limma-voom (이미 동작) |
| scRNA | Scanpy · AnnData | 자체 마커 argmax — **포화 문제** |
| ML | LR · ElasticNet · RF · XGBoost | 기준선만, 모델 없음 |
| Explorer | Next.js + FastAPI | 없음 |

이 표가 곧 [ROADMAP](../../ROADMAP.md) 의 작업 목록이다.

## 6. 기술적 위험

| 위험 | 왜 문제인가 | 어떻게 다룰까 |
|---|---|---|
| **scRNA 주석 포화** | 목표 변수가 틀리면 그 위의 모든 모델이 무의미하다 | Phase 06 전에 해결. 양성 대조로 판정 |
| **라벨 양이 적다** | 54조건 · 4연구로는 일반화를 말하기 어렵다 | study 단위 분할, 외부 검증 전까지 성능 주장 않음 |
| **배치 효과 ↔ 생물학** | 연구마다 플랫폼이 달라 study 가 곧 batch 다 | leave-one-study-out 을 기본 평가로 |
| **큐레이션 순환논증** | 분석 결과를 보고 큐레이션을 고치면 자기 예언이 된다 | 큐레이션은 논문만 보고 적는다. 변경은 근거와 함께 기록 |
| **계약 drift** | ai 와 explorer 가 조용히 어긋난다 | 산출물마다 schema_version. 불일치 시 적재 거부 |
| **과도한 기술 도입** | MVP 에 Neo4j · Vector DB 를 넣으면 끝나지 않는다 | 초기 범위에서 제외 ([ADR-002](../adr/ADR-002-knowledge-base-first.md)) |
