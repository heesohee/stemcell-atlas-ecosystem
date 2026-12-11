# 개발 로드맵

각 Phase 는 **완료 기준**이 있다. 기준을 못 채운 Phase 를 "대충 됐다"로 넘기지 않는다.

> Phase **00~12** · 진행 중 **Phase 00** · 최우선 위험 **Phase 06 (scRNA)**
>
> Phase 마다 완료 기준이 있고, 기준을 못 채우면 다음으로 넘어가지 않는다.

```mermaid
gantt
    dateFormat X
    axisFormat %s
    section 기반
    P00 Project Initialization  :done, p0, 0, 1
    P01 Knowledge Foundation    :active, p1, 1, 2
    P02 Schema & Data Contract  :p2, 2, 2
    P03 Data Engineering        :p3, 4, 2
    section 분석
    P04 Dataset Explorer        :p4, 6, 2
    P05 Bulk RNA-seq            :p5, 6, 2
    P06 scRNA-seq               :crit, p6, 8, 3
    P07 Biological Integration  :p7, 11, 2
    section 지능
    P08 Machine Learning        :p8, 13, 3
    P09 Model Registry & MLOps  :p9, 16, 2
    P10 XAI & External Valid.   :p10, 18, 3
    section 확장
    P11 Knowledge Graph         :p11, 21, 2
    P12 Integrated Platform     :p12, 23, 3
```

> 길이는 **상대적 비중**이지 일정이 아니다. 아직 일정을 약속하지 않는다.

---

## Phase 00 · Project Initialization — 진행 중

| 작업 | 상태 |
|---|---|
| 세 저장소 생성 | ✅ |
| 전체 아키텍처 문서 | ✅ 이번 작업 |
| ADR 6건 | ✅ 이번 작업 |
| Data Contract 초안 | ✅ `0.1.0-draft` |
| 하위 저장소 README 정비 | ✅ 이번 작업 |
| MLflow 로컬 환경 | ⏳ 스크립트는 있음, 서버 미구동 |
| 개발 환경 고정 (`environment.yml`) | ⏳ |

**완료 기준:** 세 저장소의 README 가 서로를 올바로 가리키고, 주요 결정이 ADR 로 남고,
MLflow 로컬 서버가 한 번 떠서 Run 하나를 기록한다.

---

## Phase 01 · Knowledge Foundation

가장 먼저 하는 이유: 표준 용어 없이 데이터를 모으면 나중에 전부 다시 매핑해야 한다.

| 작업 | 선행 | 완료 기준 |
|---|---|---|
| 온톨로지 확보 (CL · UBERON · EFO · MONDO) | — | 버전 · 라이선스 기록됨 |
| DuckDB KB 스키마 구현 | 위 | 7개 테이블 생성 · 질의됨 |
| `celltype_markers.csv` → **CL ID 부여** | 위 | 33행 전부 매핑 또는 `review_pending` |
| `pathway_map.csv` → KB 흡수 | 위 | Reactome ID 연결 |
| 매핑 검토 절차 | — | `mapping_status` 전이 규칙 문서화 |
| 데이터셋 1개로 매핑 검증 | 전부 | 원본 라벨 → CL 왕복 확인 |

**완료 기준:** 임의의 원본 라벨을 넣으면 표준 용어 · 근거 · 신뢰 상태가 나온다.

---

## Phase 02 · Metadata Schema & Data Contract

| 작업 | 선행 | 완료 기준 |
|---|---|---|
| 10개 엔티티 JSON Schema | P01 | `contracts/schemas/` 에 원본 |
| Pydantic 모델 생성 | 위 | 스키마에서 자동 생성 |
| 참조 무결성 검사 | 위 | 현재 CSV 가 통과 |
| Data Contract `1.0.0` 확정 | 위 | 미확정 5건 결정 |
| CSV → Parquet 전환 | 위 | 왕복 무손실 확인 |

**완료 기준:** `0.1.0-draft` 가 `1.0.0` 이 되고, explorer 가 병렬 개발을 시작할 수 있다.

---

## Phase 03 · Data Engineering

| 작업 | 완료 기준 |
|---|---|
| manifest 자동 기록 (checksum · 라이선스) | 받을 때마다 남는다 |
| Harmonization 파이프라인 | 원본 라벨 → 표준 용어 자동 |
| Snakemake 전환 | 의존 그래프가 돈다 |
| 데이터셋 10개로 확장 | scRNA 포함 |

**완료 기준:** 새 accession 을 넣으면 manifest · 표준화까지 자동으로 간다.

---

## Phase 04 · Dataset Explorer

| 작업 | 선행 |
|---|---|
| explorer 저장소 골격 (Next.js + FastAPI) | P02 |
| 계약 적재 · 버전 검증 | P02 |
| Dataset / Data Quality / Knowledge Explorer | 위 |

**완료 기준:** 계약 산출물만 읽어서 108개 데이터셋을 탐색할 수 있다.
ai 저장소를 전혀 참조하지 않는다.

---

## Phase 05 · Bulk RNA-seq

| 작업 | 상태 |
|---|---|
| limma-voom / 분위수정규화 | ✅ 구현됨 |
| DESeq2 · edgeR 비교 | ⏳ |
| 결과 → `deg_results.parquet` | ⏳ |

---

## Phase 06 · scRNA-seq — ⚠ 최우선 위험

| 작업 | 왜 |
|---|---|
| **주석 포화 해결** | **지금 라벨이 틀렸다. 그 위의 모든 것이 무의미하다** |
| Scanpy · AnnData 전환 | 자체 argmax 를 버린다 |
| 군집 기반 주석 | 마커 argmax 보다 견고 |
| Harmony · scVI 통합 | 배치 보정 |
| 양성 대조 검증 | 1차 성체 AT2 → `differentiated` 0.9 이상 |

**완료 기준:** 생쥐 unassigned 비율이 사람과 비슷한 범위에 들고, 양성 대조를 통과한다.

> **이 Phase 를 넘기기 전에는 Phase 08 을 시작하지 않는다.**

---

## Phase 07 · Biological Integration

Pathway enrichment (GO · GSEA · Reactome) · Trajectory (Slingshot · CellRank) ·
GRN (pySCENIC) · Pseudobulk.

---

## Phase 08 · Machine Learning

**선행: Phase 06 완료.**

| 작업 | 완료 기준 |
|---|---|
| T01 — LR · ElasticNet · RF · XGBoost | leave-one-study-out 에서 T00 초과 |
| LOMO 시험 (TGFβ) | 통과 또는 **실패 기록** |
| 학습 코드 안에서 MLflow 기록 | 사후 기록 폐지 |

**완료 기준:** 기준선을 넘든 못 넘든 **결과가 기록된다.** 실패도 결과다.

---

## Phase 09 · Model Registry & MLOps

Model Registry 운영 규칙 · `validated` 승격 자동 검사 · explorer 조회 API.

---

## Phase 10 · Explainable AI & External Validation

SHAP · 특성 중요도 · **독립 데이터셋 검증**.
여기를 통과하기 전까지 외부에 성능을 주장하지 않는다.

---

## Phase 11 · Knowledge Graph Extension

Neo4j · Vector DB RAG. **필요성이 검증되면** 한다.
판단 기준: 2-hop 넘는 관계 질의가 실제 연구 질문에서 반복적으로 필요해질 때.

---

## Phase 12 · Integrated Research Platform

Cell Atlas 전체 화면 · 공개 배포 · 연구 보고서.

---

## 지금 당장 할 일 셋

저장소별 작업 목록은 [docs/INITIAL_TASKS.md](docs/INITIAL_TASKS.md).

1. **scRNA 주석 포화 해결** (P06) — 다른 모든 것의 전제다
2. **온톨로지 매핑 시작** (P01) — `celltype_markers.csv` 에 CL ID
3. **MLflow 로컬 서버 한 번 띄우기** (P00) — 아직 검증 안 됨
