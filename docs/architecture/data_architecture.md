# 데이터 아키텍처

> 계층 **L0~L4** · Git 이 보존하는 곳 **2**군데 · 나머지는 **다시 만들 수 있다**
>
> 사람이 논문을 읽고 적은 것(메타데이터 · KB 매핑)만 Git 이 보존한다.
> 나머지는 전부 스크립트가 다시 만든다. 다시 만들 수 없는 것과 있는 것을 가르는 것이
> 이 문서의 요점이다.

## 1. 계층

```mermaid
flowchart LR
    subgraph L0["L0 · Raw"]
        R["내려받은 원본<br/>건드리지 않는다"]
    end
    subgraph L1["L1 · Processed"]
        P["표준 형식<br/>Parquet · H5AD"]
    end
    subgraph L2["L2 · Harmonized"]
        H["표준 용어로 매핑<br/>KB 참조"]
    end
    subgraph L3["L3 · Analysis"]
        A["DEG · 조성 · 경로<br/>임베딩"]
    end
    subgraph L4["L4 · Published"]
        PUB["Data Contract 산출물"]
    end
    R --> P --> H --> A --> PUB
    KB[("Knowledge Base")] -.-> H
    style R fill:#7f1d1d,color:#fff
    style PUB fill:#065f46,color:#fff
```

| 계층 | 위치 | Git | 다시 만들 수 있나 |
|---|---|---|---|
| L0 Raw | `data/raw/` | ❌ | 아니오 — manifest 로 다시 받는다 |
| L1 Processed | `data/processed/` | ❌ | 예 |
| L2 Harmonized | `data/processed/` | ❌ | 예 |
| L3 Analysis | `results/` | ❌ | 예 |
| L4 Published | 산출물 저장소 | ❌ | 예 |
| **메타데이터** | `data/metadata/` | ✅ | **아니오 — 사람이 만든다** |
| **KB 매핑** | `knowledge_base/` | ✅ | **아니오 — 사람이 만든다** |

**핵심은 마지막 두 줄이다.** 사람이 논문을 읽고 적은 것만 Git 이 보존할 가치가 있다.
나머지는 전부 스크립트가 다시 만든다. 다시 만들 수 없는 것과 있는 것을 섞지 않는다.

## 2. 메타데이터 엔티티

```mermaid
erDiagram
    STUDY        ||--o{ DATASET       : "포함"
    DATASET      ||--o{ SAMPLE        : "포함"
    DONOR        ||--o{ SAMPLE        : "제공"
    CELL_LINE    ||--o{ SAMPLE        : "유래"
    SAMPLE       ||--o{ EXPERIMENT    : "측정"
    SAMPLE       ||--o| DIFFERENTIATION : "분화 상태"
    SAMPLE       ||--o{ CELL          : "구성"
    CELL         }o--|| ONTOLOGY_TERM : "cell_type_id"
    SAMPLE       }o--|| ONTOLOGY_TERM : "tissue_id"
    ONTOLOGY_MAPPING }o--|| ONTOLOGY_TERM : "매핑 결과"
    ONTOLOGY_MAPPING }o--|| EVIDENCE  : "근거"
    DATASET      ||--|| DATA_MANIFEST : "출처 · checksum"
```

| 엔티티 | 핵심 필드 | 비고 |
|---|---|---|
| `studies` | study_id, title, pmid, doi | 논문 단위 |
| `datasets` | dataset_id, study_id, accession, modality | |
| `donors` | donor_id, organism_id, age, sex | 연구별 범위 |
| `cell_lines` | cell_line_id, cellosaurus_id, source | iPSC 식별 |
| `samples` | sample_id, dataset_id, donor_id, cell_line_id, batch_id, tissue_id | |
| `experiments` | experiment_id, sample_id, assay_id, platform | |
| `differentiation` | sample_id, lineage, stage_raw, **stage_standardized**, timepoint, unit, protocol | |
| `cells` | cell_id, sample_id, cell_type_raw, **cell_type_id**, annotation_source | AnnData obs |
| `genes` | gene_id, species_id, ensembl_id, hgnc_id, symbol | |
| `data_manifest` | dataset_id, source_url, checksum, data_version, retrieved_at, license | |

**`*_raw` 와 `*_standardized` 를 둘 다 남긴다.** 표준화는 되돌릴 수 있어야 하고,
매핑이 틀렸을 때 원본으로 돌아갈 수 있어야 한다.

## 3. 데이터 수집 규칙

| 출처 | 쓰는 것 | 주의 |
|---|---|---|
| NCBI GEO | processed count matrix, supplementary | 보충파일 형식이 제각각 |
| NCBI SRA | 원시 리드 | 초기 범위 밖 — 재분석 비용 큼 |
| CELLxGENE | 큐레이션된 H5AD | 이미 CL 매핑됨 — 가장 저렴한 출발점 |
| Expression Atlas | 발현 프로파일 | |
| Stemformatics | 줄기세포 특화 | |

규칙:

1. 내려받은 파일은 **신뢰하지 않는 외부 데이터**로 다룬다. 각자 새 빈 디렉토리에 풀고,
   그 안의 코드를 실행하지 않는다.
2. 받을 때마다 manifest 에 **source_url · checksum · 크기 · 받은 시각 · 라이선스**를 남긴다.
3. 확인되지 않은 메타데이터를 추정해서 채우지 않는다. **결측으로 명시한다.**
4. 큰 파일은 받기 전에 크기를 먼저 확인한다.

## 4. 검증

JSON Schema + Pydantic 으로 2단계를 본다.

| 단계 | 보는 것 | 실패하면 |
|---|---|---|
| **구조** | 필수 필드, 자료형, 허용값 | 적재 거부 |
| **참조 무결성** | `samples.dataset_id` → `datasets.dataset_id` 등 | 적재 거부 |
| **용어** | `cell_type_id` 가 KB 에 있는 CL term 인가 | 경고 + 검토 대기 |

용어 검증만 경고로 두는 이유: 새 세포 유형은 늘 나오고, **매핑 불가능한 항목을
억지로 분류하면 데이터가 조용히 망가진다.** 검토 대기 상태로 보존한다.

## 5. 저장 형식

| 데이터 | 형식 | 이유 |
|---|---|---|
| 메타데이터 · 카탈로그 | **Parquet** | 열 기반, DuckDB 가 바로 읽는다 |
| Bulk 발현 행렬 | Parquet | |
| 단일세포 | **H5AD** (분석) → **Zarr** (서빙) | Zarr 는 부분 읽기가 된다 |
| KB 테이블 | **DuckDB + Parquet** | 단일 파일, 서버 불필요 |
| 사람이 적는 큐레이션 | **CSV** | diff 가 읽히는 것이 Parquet 의 성능보다 중요하다 |

> **현재:** 전부 CSV 다. Parquet · Zarr · DuckDB 전환은 Phase 02–03 작업이다.
> 지금 데이터 크기(108 데이터셋 · 86 샘플)에서는 CSV 로도 불편하지 않다.
> **불편해지기 전에 바꾸지 않는다** — 바꾸는 시점의 기준은 ROADMAP 에 적는다.

## 6. 라이선스와 접근 조건

| 대상 | 확인할 것 |
|---|---|
| 공개 데이터셋 | 재배포 가능 여부. 불가하면 manifest 만 두고 파일은 두지 않는다 |
| 온톨로지 | CC-BY 가 많지만 개별 확인. 버전과 함께 기록 |
| 논문 그림 · 표에서 옮긴 값 | 사실(fact)은 저작권 대상이 아니지만 **출처를 적는다** |

데이터셋마다 `license` · `access_status` 를 메타데이터에 남기고,
**재배포 불가 데이터는 산출물에 원본 값이 섞여 나가지 않는지 확인한다.**

## 7. 되짚을 수 있어야 한다 (Provenance)

산출물 하나를 집었을 때 여기까지 거슬러 갈 수 있어야 한다:

```
산출물 → analysis_run_id → git commit → 입력 dataset_version
       → data_manifest(source_url · checksum) → 원본 accession
       → KB 버전 → 매핑 근거(evidence) → 논문
```

이게 끊기는 지점이 곧 재현성이 끊기는 지점이다.
