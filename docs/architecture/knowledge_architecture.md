# Knowledge 아키텍처

> 외부 표준 **7**종 · 저장 **DuckDB + Parquet** · 원본 용어와 표준 용어를 **둘 다** 보존
>
> `AT2` · `alveolar type 2` · `ATII` 는 한 세포 유형이다. 이걸 분석 직전에 맞추면
> 기준이 코드 여기저기 흩어진다. 그래서 **KB 를 먼저** 세운다.

## 1. 왜 KB 를 먼저 세우는가

데이터셋마다 같은 것을 다르게 부른다. `AT2`, `alveolar type 2`, `AT2 cell`, `ATII` 는
한 세포 유형이다. 이걸 분석 직전에 그때그때 맞추면, 맞춘 기준이 코드 여기저기에 흩어지고
나중에 왜 그렇게 묶였는지 아무도 모르게 된다.

**KB 는 "같은 것을 같다고 말하는 근거"를 한 곳에 모아 둔 것이다.**
→ [ADR-002](../adr/ADR-002-knowledge-base-first.md), [ADR-003](../adr/ADR-003-ontology-based-metadata-standardization.md)

## 2. 메타데이터와 KB 의 분업

```mermaid
flowchart TB
    subgraph MD["메타데이터 — 데이터의 구조와 값"]
        M1["datasets · samples · donors"]
        M2["cell_type_raw = 'AT2 cell'"]
    end
    subgraph KB["Knowledge Base — 용어의 의미와 관계"]
        K1["ontology_terms<br/>CL:0002063 = type II pneumocyte"]
        K2["ontology_mappings<br/>'AT2 cell' → CL:0002063"]
        K3["knowledge_relations<br/>CL:0002063 has_marker SFTPC"]
        K4["evidence<br/>PMID · DB 버전 · 수집 시각"]
    end
    M2 -- "표준 식별자로 연결" --> K2
    K2 --> K1
    K2 --> K4
    K3 --> K4
    style MD fill:#1e3a8a,color:#fff
    style KB fill:#065f46,color:#fff
```

| | 메타데이터 | KB |
|---|---|---|
| 답하는 질문 | "이 샘플은 무엇인가" | "이 말이 무슨 뜻인가" |
| 위치 | `data/metadata/` | `knowledge_base/` |
| 바뀌는 계기 | 데이터셋 추가 | 온톨로지 갱신 · 매핑 검토 |

## 3. 외부 표준

| 영역 | 표준 | 쓰는 곳 |
|---|---|---|
| 세포 유형 | **Cell Ontology (CL)** | `cell_type_id` |
| 조직 · 해부 | **UBERON** | `tissue_id` |
| 생물종 | **NCBI Taxonomy** | `organism_id` |
| 실험 · assay | **EFO**, **OBI** | `assay_id` |
| 질병 | **MONDO** | 질병 맥락 |
| 세포주 | **Cellosaurus** | iPSC · ESC 식별 |
| 유전자 | **HGNC**, **Ensembl** | `gene_id` · 별칭 |
| 기능 · 경로 | **Gene Ontology**, **Reactome** | 해석 |
| 마커 후보 | CellMarker, PanglaoDB | **후보 탐색만** |
| 문헌 | PubMed, Europe PMC | 근거 |

쓰기 전에 **버전 · 라이선스 · 다운로드 가능성**을 확인하고 기록한다.

> CellMarker · PanglaoDB 는 후보를 찾는 데만 쓴다. 마커는 종 · 조직 · 세포 상태 · 실험 조건에
> 따라 달라진다. **보편적 사실로 취급하지 않는다.** 이 프로젝트가 실제로 쓰는 마커표는
> 논문을 보고 사람이 적은 `knowledge_base/relations/celltype_markers.csv` 다.

## 4. 논리 모델

| 테이블 | 핵심 필드 |
|---|---|
| `ontology_terms` | term_id, ontology, label, definition, **version** |
| `ontology_mappings` | mapping_id, source_scope, raw_label, term_id, mapping_method, **mapping_status**, evidence_id |
| `genes` | gene_id, species_id, ensembl_id, hgnc_id, symbol |
| `entities` | entity_id, entity_type, external_id, label |
| `knowledge_relations` | relation_id, subject_id, **predicate**, object_id, **context**, evidence_id |
| `evidence` | evidence_id, source, reference_id, evidence_type, source_version, retrieved_at |
| `gene_signatures` | signature_id, name, gene_ids, context, evidence_id |

관계 술어: `has_marker`, `participates_in`, `differentiates_into`, `expressed_in`.

### 두 필드가 중요하다

**`mapping_status`** — `confirmed` / `candidate` / `review_pending` / `rejected`.
매핑되지 않은 라벨을 억지로 묶지 않는다. 검토 대기로 남겨 두는 편이 틀린 매핑보다 낫다.

**`context`** — 관계는 맥락 없이 참이 아니다.
`CL:0002063 has_marker SFTPC` 는 사람 폐에서 참이지만 맥락을 지우면 오용된다.
종 · 조직 · 분화 단계 · 실험 조건을 함께 적는다.

### 문헌 지식과 추론 후보를 구분한다

| 출처 | `evidence_type` |
|---|---|
| 논문에서 읽은 것 | `literature` |
| 외부 DB 에서 가져온 것 | `database` |
| **이 프로젝트 분석에서 나온 후보** | `inferred` |

`inferred` 를 `literature` 와 섞으면 자기가 만든 결과를 자기 근거로 쓰게 된다.

## 5. 저장 — DuckDB + Parquet

```
knowledge_base/
├── ontologies/     CL · UBERON · EFO · MONDO 원본 (버전 · 라이선스 기록)
├── vocabularies/   분화 단계 등 프로젝트 통제 어휘
├── mappings/       원본 라벨 → 표준 용어
├── entities/       유전자 · 세포주 · 조직
├── relations/      has_marker · differentiates_into
└── evidence/       출처 · 버전 · 수집 시각
```

DuckDB 를 고른 이유: 서버가 필요 없고, Parquet 을 그대로 질의하고, 단일 파일이라
버전을 붙여 산출물로 내보내기 쉽다. **초기 규모에서 Postgres 는 과하다.**

### Neo4j · Vector DB 는 초기 범위 밖

관계 질의가 2-hop 을 넘고 SQL 로 표현하기 어려워지는 시점에 다시 본다.
지금 필요한 질의는 전부 join 으로 된다. → [ADR-002](../adr/ADR-002-knowledge-base-first.md)

## 6. KB 버전

KB 가 바뀌면 같은 입력에서 다른 결과가 나온다. 그래서 **KB 버전은 실험 기록의 일부**다.

- `kb_version` = 온톨로지 버전 + 매핑 스냅샷 해시
- MLflow 태그로 모든 Run 에 붙인다
- 산출물 `manifest.json` 에도 적는다

## 7. 최소 완료 기준 (Phase 01)

- [ ] 온톨로지 · 식별자 사전 확보, 버전과 이용 조건 기록
- [ ] 원본 라벨 → 표준 용어 매핑 및 **검토 절차** 구축
- [ ] KB 테이블 · 관계 · 근거 스키마 구현
- [ ] 소규모 공개 데이터셋 1개로 매핑 검증
- [ ] 기존 `celltype_markers.csv` · `pathway_map.csv` 를 KB 스키마로 흡수

## 8. 지금 있는 것

| | 상태 |
|---|---|
| 온톨로지 원본 | **없음** |
| `ontology_mappings` | **없음** |
| `celltype_markers.csv` | 있음 — 33행, 조직별 마커 + 추상 class. **CL ID 없음** |
| `pathway_map.csv` | 있음 — 배지 성분 → 신호 경로 · 부호 |
| `evidence` | **없음** — 논문 출처가 주석으로만 남아 있다 |

두 CSV 는 이 프로젝트의 핵심 큐레이션이고, **분석 결과를 보고 되돌려 고치지 않는다.**
고치면 순환논증이 된다. 변경할 때는 논문 근거와 함께 기록한다.

가장 먼저 할 일은 `celltype_markers.csv` 의 세포 유형에 **CL ID 를 붙이는 것**이다.
그래야 조직을 가로지르는 비교가 말이 된다.
