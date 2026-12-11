# 초기 작업 목록 (GitHub Issue 후보)

Phase 00–02 에서 할 일을 저장소별로 적는다. 그대로 Issue 로 등록할 수 있다.

**우선순위:** `P0` 다른 일의 전제 · `P1` 이번 Phase 안에 · `P2` 해도 되고 미뤄도 됨

> 대상 Phase **00~02** · 저장소 **3**개 · 그대로 Issue 로 등록 가능
>
> 가장 먼저 할 일은 **분석 결과의 신뢰가 걸린 것**들이다. 그 뒤에 저장소별 작업이 온다.

---

## 🔴 가장 먼저 — 분석 결과의 신뢰가 걸린 일

### AI-01 · scRNA 주석 포화 해결 `P0`

**왜:** 지금 라벨이 틀렸다. 생쥐 EB 조건에서 pit 0.996, unassigned 1.5% (사람은 13.1%).
`MIN_SCORE = 0.0` 이라 최고 z-점수가 0만 넘으면 무조건 배정된다.
**이 라벨 위에서 만든 모든 모델과 수치가 무의미하다.**

**선행:** 없음
**완료 기준:**
- [ ] 생쥐 unassigned 비율이 사람과 비슷한 범위에 든다
- [ ] 양성 대조 통과 — 1차 성체 AT2 오가노이드 → `differentiated` 0.9 이상
- [ ] `MIN_SCORE` 값을 **결과가 좋아 보이는 쪽이 아니라** unassigned 비율과 양성 대조로 정하고,
      그 근거를 적는다
- [ ] T00 을 다시 재고 `experiments/T00_baseline/README.md` 표를 갱신한다

**주의:** 임계값을 결과 보고 고르면 순환논증이다. 기준을 먼저 적고 그다음에 고른다.

### AI-02 · T00 재측정 후 한 장 보고서 v0.3 `P1`
**선행:** AI-01
**완료 기준:** PDF 의 수치가 재현값과 일치. 그 전까지 외부 배포 금지.

---

## stemcell-atlas-ecosystem

### ECO-01 · 문서 상호 링크 검증 `P1`
**완료 기준:** 세 저장소 README 와 ecosystem 문서의 모든 상대 · 절대 링크가 유효하다.

### ECO-02 · Data Contract 미확정 5건 결정 `P0`
**왜:** explorer 개발의 전제. 확정 전에 프론트를 만들면 다시 만들게 된다.
**선행:** ECO-03
**완료 기준:** 산출물 저장 위치 · Zarr 형식 · 세포 데이터 규모 · 증분 갱신 ·
분화 단계 통제 어휘가 결정되고 `1.0.0` 으로 승격.

### ECO-03 · JSON Schema 원본 작성 `P0`
**선행:** AI-04
**완료 기준:** `contracts/schemas/` 에 manifest + 주요 산출물 스키마.
ai 와 explorer 가 **같은 파일로** 검증한다.

### ECO-04 · 용어집 (Glossary) `P2`
**왜:** `class`, `condition`, `study`, `delta` 가 문서마다 조금씩 다르게 쓰인다.

---

## stemcell-atlas-ai

### AI-03 · MLflow 로컬 서버 1회 구동 검증 `P0`
**왜:** Phase 00 완료 기준인데 아직 한 번도 뜬 적이 없다. 문서의 명령은 **미검증**이다.
**완료 기준:**
- [ ] MLflow 버전 고정 (`pyproject.toml`)
- [ ] 서버가 뜨고 Run 1건이 기록된다
- [ ] 태그 4개(`git_commit` · `dataset_version` · `kb_version` · `random_seed`)가 실제로 붙는다
- [ ] 문서의 명령을 검증된 것으로 갱신

### AI-04 · 메타데이터 스키마 + 검증 `P0`
**선행:** 없음 (ECO-03 과 함께)
**완료 기준:**
- [ ] 10개 엔티티 Pydantic 모델
- [ ] 참조 무결성 검사 (`conditions.dataset_id` → `datasets.id` 등)
- [ ] **현재 CSV 가 통과한다** (통과 못 하면 데이터를 고친다)

### AI-05 · `celltype_markers.csv` 에 CL ID 부여 `P0`
**왜:** KB 의 출발점. CL ID 없이는 외부 데이터와 이어지지 않는다.
**완료 기준:** 33행 전부 CL ID 매핑 또는 `review_pending`. **억지로 매핑하지 않는다.**

### AI-06 · `pathway_map.csv` 를 KB 스키마로 `P1`
**선행:** AI-05
**완료 기준:** Reactome ID 연결, `evidence` 에 논문 출처.

### AI-07 · DuckDB KB 스키마 구현 `P1`
**선행:** AI-05, AI-06
**완료 기준:** 7개 테이블 생성 · 질의. `kb_version` 산출.

### AI-08 · manifest 자동 기록 `P1`
**왜:** `data/raw/` 가 Git 밖이라 무엇을 어느 버전으로 받았는지 지금 기록이 없다.
**완료 기준:** `fetch.sh` 가 받을 때마다 source_url · checksum · 크기 · 시각 · 라이선스를 남긴다.

### AI-09 · 테스트 추가 `P1`
**완료 기준:**
- [ ] `src/paths.py` 의 경로가 전부 실재
- [ ] 메타데이터 참조 무결성
- [ ] 경로 delta 유도가 손으로 계산한 예와 일치
- [ ] **오래된 산출물을 읽지 않는지** — 2026-12-09 에 실제로 겪은 문제

### AI-10 · CSV → Parquet 전환 `P2`
**선행:** AI-04
**주의:** 사람이 적는 큐레이션 파일은 **CSV 로 남긴다.** diff 가 읽히는 게 더 중요하다.

### AI-11 · Snakemake 전환 `P2`
**선행:** AI-09
**왜 P2:** 지금 `run_all.sh` 로 불편하지 않다. 단계가 늘어 의존 관계를 손으로 못 따라갈 때 한다.

### AI-12 · 환경 고정 `P1`
**완료 기준:** `environment.yml` + `pyproject.toml` 로 Python · R 의존성 버전 고정.

---

## stemcell-atlas-explorer

### EXP-01 · 저장소 골격 `P1`
**선행:** ECO-02 (계약 `1.0.0`)
**완료 기준:** Next.js + FastAPI + Docker Compose 가 뜬다.

### EXP-02 · 계약 적재 · 버전 검증 `P0` (EXP 안에서)
**선행:** EXP-01
**완료 기준:** `schema_version` 불일치 시 **적재를 거부하고 경보한다.** 조용히 넘어가지 않는다.

### EXP-03 · Dataset Explorer `P1`
**선행:** EXP-02
**완료 기준:** 계약 산출물만 읽어서 108개 데이터셋 탐색. **ai 저장소를 참조하지 않는다.**

---

## 의존 관계

```mermaid
flowchart TD
    AI01["AI-01 주석 포화 해결"]:::crit
    AI03["AI-03 MLflow 검증"]
    AI04["AI-04 스키마+검증"]
    AI05["AI-05 CL ID"]
    AI06["AI-06 pathway KB"]
    AI07["AI-07 DuckDB KB"]
    ECO03["ECO-03 JSON Schema"]
    ECO02["ECO-02 계약 1.0.0"]:::crit
    EXP01["EXP-01 골격"]
    EXP02["EXP-02 적재·검증"]
    EXP03["EXP-03 Dataset Explorer"]
    ML["Phase 08 ML"]

    AI01 --> ML
    AI04 --> ECO03 --> ECO02 --> EXP01 --> EXP02 --> EXP03
    AI05 --> AI06 --> AI07
    AI07 -.kb_version.-> AI03

    classDef crit fill:#7f1d1d,color:#fff
```

**병렬로 갈 수 있는 두 줄기:**
- 🔴 `AI-01` (주석) — 혼자서 간다. 다른 것을 기다리지 않는다
- 🔵 `AI-04 → ECO-03 → ECO-02 → EXP-*` (계약 → explorer)

`AI-05 → AI-07` (KB) 은 세 번째 줄기로 독립적이다.

---

## 안 하는 일 (지금)

| | 왜 |
|---|---|
| RNA-seq 원시 리드 재분석 | 비용이 크다. processed matrix 로 충분하다 |
| Neo4j · Vector DB | 필요성 미검증 ([ADR-002](adr/ADR-002-knowledge-base-first.md)) |
| Geneformer · scGPT | 기준선도 못 넘긴 상태에서 대형 모델은 이르다 |
| 공개 배포 | 계약도 데이터도 준비 안 됨 |
| Docker · PostgreSQL · S3 | 지금 규모에서 유지 비용만 든다 |
