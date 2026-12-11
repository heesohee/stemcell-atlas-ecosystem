# ADR-003 · Ontology-based Metadata Standardization

**상태:** Accepted · **날짜:** 2026-12-10

> **결정** — 외부 온톨로지(CL · UBERON · EFO · MONDO)를 **1차 표준**으로 쓴다. 자체 어휘는 외부 표준이 없는 영역에만 만든다.

## 배경

같은 것을 다르게 부른다. `AT2` · `alveolar type 2` · `AT2 cell` · `ATII` 는 한 세포 유형이다.
자체 어휘를 만들어 묶을 수도 있지만, 그러면:

- 다른 연구 · 다른 DB 와 이어지지 않는다
- 우리 어휘가 맞는지 검증할 외부 기준이 없다
- 어휘를 유지하는 일이 통째로 우리 몫이 된다

## 결정

**외부 온톨로지를 1차 표준으로 쓴다.** 자체 어휘는 외부 표준이 없는 영역에만 만든다.

| 영역 | 표준 |
|---|---|
| 세포 유형 | Cell Ontology (CL) |
| 조직 | UBERON |
| 생물종 | NCBI Taxonomy |
| 실험 · assay | EFO · OBI |
| 질병 | MONDO |
| 세포주 | Cellosaurus |
| 유전자 | HGNC · Ensembl |
| 기능 · 경로 | GO · Reactome |

자체 어휘가 필요한 곳: **분화 단계(differentiation stage)**.
프로토콜마다 정의가 달라 외부 표준이 그대로 맞지 않는다 → `vocabularies/` 에 통제 어휘를 두되
**프로토콜 맥락과 함께** 정의한다.

## 세 가지 규칙

### 1. 원본을 지운다 = 되돌릴 수 없게 된다

`*_raw` 와 `*_standardized` 를 **둘 다** 남긴다.
매핑이 틀렸을 때 원본으로 돌아갈 수 있어야 하고, 매핑 규칙을 바꾸면 다시 돌릴 수 있어야 한다.

### 2. 억지로 매핑하지 않는다

`mapping_status` 로 신뢰도를 표시한다: `confirmed` · `candidate` · `review_pending` · `rejected`.

**매핑 불가능한 항목을 가장 비슷한 용어에 밀어 넣으면 데이터가 조용히 망가진다.**
틀린 매핑은 결측보다 나쁘다 — 결측은 보이지만 틀린 매핑은 안 보인다.
`review_pending` 으로 남기고 분석에서는 제외하거나 별도 취급한다.

### 3. 관계에는 맥락이 붙는다

`CL:0002063 has_marker SFTPC` 는 **사람 폐에서** 참이다.
맥락 없이 쓰면 다른 종 · 다른 조직에서 틀린다.
모든 `knowledge_relations` 에 `context`(종 · 조직 · 단계 · 조건)와 `evidence_id` 를 붙인다.

## 결과

**좋아지는 것**
- 외부 데이터셋 · DB 와 바로 이어진다. CELLxGENE 처럼 이미 CL 로 주석된 데이터를 그대로 쓴다
- 매핑의 옳고 그름을 외부 기준으로 따질 수 있다
- 온톨로지 유지 비용을 우리가 지지 않는다

**나빠지는 것**
- 온톨로지 버전이 올라가면 용어가 바뀌거나 폐기된다 → `version` 기록 필수
- CL 이 너무 세밀하거나 너무 거칠 때가 있다 → 추상 class 축을 그 위에 따로 둔다
- 초기 매핑 작업이 수작업이다

## 추상 class 축은 왜 따로 두나

CL 은 "무슨 세포인가"를 말하지 **"얼마나 분화했는가"를 말하지 않는다.**
조직을 가로질러 비교하려면 그 축이 필요하다:

`stem_progenitor` · `proliferating` · `transitional` · `differentiated`

이건 CL 을 대체하지 않고 **CL 위에 얹는 투영**이다.
`celltype_markers.csv` 의 `class` 열이 그 투영을 정의한다.

## 재검토 조건

- 분화 단계 통제 어휘가 EFO 등으로 충분히 표현되면 자체 어휘를 버린다
- 온톨로지 대규모 개편이 있으면 매핑 전체를 재검토한다
