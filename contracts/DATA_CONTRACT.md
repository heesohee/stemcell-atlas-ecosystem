# Data Contract

**버전: `0.1.0-draft`** · 상태: **초안 — 아직 어떤 산출물도 이 계약을 따르지 않는다**

ai 가 만들고 explorer 가 읽는 산출물의 명세다. 이 문서가 둘 사이의 **유일한 접점**이다.

> 버전 **0.1.0-draft** · 따르는 산출물 **아직 없음** · SemVer
>
> 아직 초안이다. `1.0.0` 으로 확정되기 전에는 explorer 개발을 시작하지 않는다 —
> 계약이 바뀔 때마다 다시 만들게 되기 때문이다.
→ [ADR-006](../docs/adr/ADR-006-versioned-data-contract.md)

## 1. 규칙

1. 계약은 **여기에만** 정의한다. ai 와 explorer 는 버전을 지정해 참조한다.
2. 산출물은 전부 `manifest.json` 과 함께 나간다.
3. explorer 는 **지원 범위 밖 `schema_version` 을 거부한다.** 조용히 적재하지 않는다.
4. 계약 변경은 SemVer 를 따른다.

| 변경 | 버전 | 예 |
|---|---|---|
| 필드 추가 (선택) | PATCH | `n_cells` 추가 |
| 필드 추가 (필수) · 의미 변경 | **MINOR** | `cell_type_id` 필수화 |
| 필드 삭제 · 자료형 변경 | **MAJOR** | `stage` → `stage_standardized` |

MINOR 이상은 explorer 가 대응할 때까지 **두 버전을 함께 낸다.**

## 2. manifest.json

모든 산출물 묶음에 하나씩. 이게 없으면 적재하지 않는다.

```json
{
  "schema_version": "0.1.0",
  "dataset_version": "2026-12-10",
  "analysis_run_id": "run_20261210_a1b2c3",
  "mlflow_run_id": null,
  "git_commit": "fb9c1d8",
  "kb_version": "none",
  "created_at": "2026-12-10T09:00:00+09:00",
  "is_synthetic": false,
  "artifacts": [
    { "name": "dataset_catalog.parquet", "checksum": "sha256:...", "n_rows": 108 }
  ]
}
```

| 필드 | 뜻 |
|---|---|
| `schema_version` | **이 계약의 버전.** explorer 가 가장 먼저 본다 |
| `dataset_version` | 입력 데이터 스냅샷 |
| `analysis_run_id` | 이 묶음을 만든 실행 |
| `mlflow_run_id` | 해당되면. 모델 관련 산출물에 필수 |
| `git_commit` | 만든 코드 |
| `kb_version` | 온톨로지 + 매핑 스냅샷 |
| **`is_synthetic`** | **Demo 데이터면 `true`.** explorer 는 화면에 표시해야 한다 |

## 3. 산출물

> 아래는 **설계 중인 명세**다. 구현된 것은 없다.
> `상태` 열이 실제를 말한다.

| 산출물 | 내용 | 상태 |
|---|---|---|
| `dataset_catalog.parquet` | 데이터셋 목록 | 📋 CSV 로 존재 (108행) |
| `sample_metadata.parquet` | 표본 수준 메타데이터 | 📋 CSV 로 존재 (86행) |
| `cell_metadata.parquet` | 세포 수준 주석 | 🔴 없음 |
| `umap_embeddings.parquet` | 2D 좌표 | 🔴 없음 |
| `expression.zarr` | 발현 행렬 | 🔴 없음 |
| `deg_results.parquet` | 대조별 DEG | 📋 CSV 로 존재 |
| `pathway_results.parquet` | 경로 활성 · enrichment | 📋 일부 (경로 delta) |
| `trajectory.parquet` | pseudotime | 🔴 없음 |
| `knowledge_entities.parquet` | KB 엔티티 | 🔴 없음 |
| `knowledge_relations.parquet` | KB 관계 | 📋 마커 CSV 만 |
| `model_metrics.parquet` | 모델 평가 | 📋 기준선 JSON 만 |

🔴 없음 · 📋 다른 형식으로 일부 존재 · ✅ 계약 준수

### 3.1 dataset_catalog

| 필드 | 형 | 필수 | 비고 |
|---|---|---|---|
| `dataset_id` | string | ✅ | 내부 식별자 (PK) |
| `study_id` | string | ✅ | |
| `accession` | string | ✅ | GSE · E-MTAB 등 |
| `species` | string | ✅ | NCBI Taxonomy 라벨 |
| `organism_id` | string | | NCBITaxon ID |
| `tissue_id` | string | | UBERON ID |
| `modality` | enum | ✅ | `bulk_rna` · `scrna` · `atac` · `other` |
| `assay` · `platform` | string | | |
| `stem_cell_type` | string | | iPSC · ESC · adult |
| `n_samples` · `n_cells` | int | | 결측 허용 |
| `source_url` · `data_version` · `checksum` | string | ✅ | |
| `license` · `access_status` · `qc_status` | string | ✅ | |

### 3.2 sample_metadata

| 필드 | 형 | 필수 |
|---|---|---|
| `sample_id` | string | ✅ |
| `dataset_id` | string | ✅ (FK) |
| `donor_id` · `cell_line_id` · `batch_id` | string | |
| `tissue_id` | string | |
| `lineage` | string | |
| `stage_raw` | string | ✅ |
| `stage_standardized` | string | |
| `timepoint` · `unit` | float · string | |
| `protocol` | string | |

**`stage_raw` 는 필수, `stage_standardized` 는 선택이다.** 표준화하지 못한 것을
억지로 채우지 않는다.

### 3.3 model_metrics

| 필드 | 형 | 필수 | 비고 |
|---|---|---|---|
| `model_id` · `model_version` | string | ✅ | |
| `mlflow_run_id` | string | ✅ | |
| `task` | string | ✅ | `differentiation_prediction` 등 |
| `split_strategy` | string | ✅ | **`leave_one_study_out` 등 — 반드시 적는다** |
| `metric_name` · `metric_value` | string · float | ✅ | |
| `baseline_name` · `baseline_value` | string · float | ✅ | **기준선 없는 수치는 싣지 않는다** |
| `validation_status` | enum | ✅ | `registered` · `staging` · `validated` · `rejected` |
| `external_dataset_id` | string | | 외부 검증이면 |

explorer 는 **`validated` 만 기본 노출**한다.

## 4. 공통 규칙

| 항목 | 규칙 |
|---|---|
| 결측 | `null`. 빈 문자열 · `"NA"` · `-1` 금지 |
| 식별자 | 온톨로지 ID 는 접두어까지 (`CL:0002063`) |
| 시각 | ISO 8601 + 타임존 |
| 유전자 | Ensembl ID 기본, symbol 은 보조 (symbol 은 바뀐다) |
| 좌표계 | UMAP 은 결정적 시드 기록 |
| 파일명 | 위 표의 이름 그대로 |

## 5. 검증

```
ai:       산출물 생성 → 스키마 검증 → checksum → manifest
explorer: manifest → 버전 확인 → checksum 확인 → 적재
```

양쪽 다 같은 JSON Schema 를 쓴다. 원본은 `contracts/schemas/` 에 둔다.

> 현재 `contracts/schemas/` 는 비어 있다. Phase 02 에서 채운다.

## 6. 미확정

| 항목 | 질문 | 언제 정하나 |
|---|---|---|
| 산출물 저장 위치 | 로컬 · S3 · GitHub Release? | Phase 02 |
| 발현 데이터 형식 | Zarr 청크 크기 · 압축 | Phase 06 |
| 세포 수준 데이터 규모 | 전부 vs 다운샘플 | Phase 06 |
| 증분 갱신 | 전체 재생성만? | Phase 04 |
| 분화 단계 통제 어휘 | 프로토콜마다 다르다 | Phase 01 |

**`0.1.0` 을 `1.0.0` 으로 올리는 조건:** 실제 산출물이 한 번 explorer 에 적재되고,
위 미확정 항목이 전부 결정됐을 때.
