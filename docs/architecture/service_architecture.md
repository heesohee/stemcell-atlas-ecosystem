# 서비스 아키텍처 — Cell Atlas Explorer

> explorer 는 **읽기 전용** · 버전 안 맞으면 **적재 거부** · 계산 **안 함**
>
> 분석은 ai 에서만 한다. explorer 는 계약 산출물을 읽어서 보여줄 뿐이고,
> 지원 범위 밖 `schema_version` 을 만나면 멈추고 경보한다.

## 1. 위치

explorer 는 **읽기 전용 소비자**다. 분석을 하지 않고, 계약 산출물을 읽어서 보여준다.
→ [ADR-005](../adr/ADR-005-separation-of-analysis-and-visualization.md)

```mermaid
flowchart TB
    S[("산출물 저장소<br/>Parquet · Zarr · manifest.json")]
    MLF[("MLflow Registry")]

    subgraph BE["Backend — FastAPI"]
        LOAD["적재 · 계약 버전 검증"]
        DUCK[("DuckDB<br/>메타데이터 질의")]
        ZARR["Zarr/AnnData 리더<br/>발현값 부분 읽기"]
        REST["REST API · OpenAPI"]
    end

    subgraph FE["Frontend — Next.js + TypeScript"]
        PAGES["Explorer 화면"]
        VIZ["Plotly.js"]
    end

    S --> LOAD --> DUCK & ZARR --> REST --> PAGES --> VIZ
    MLF -. "validated 모델만" .-> REST

    style S fill:#065f46,color:#fff
    style BE fill:#1e3a8a,color:#fff
```

## 2. 화면

| 화면 | 보여주는 것 | 읽는 산출물 |
|---|---|---|
| **Dataset Explorer** | 데이터셋 검색 · 필터 · 상세 | `dataset_catalog`, `sample_metadata` |
| **Data Quality Explorer** | QC 지표, 배치 분포, 결측 | `sample_metadata` |
| **Knowledge Explorer** | 온톨로지 용어 · 매핑 · 근거 | `knowledge_entities`, `knowledge_relations` |
| **Cell Atlas** | UMAP, 세포 유형 | `umap_embeddings`, `cell_metadata` |
| **Gene Expression Explorer** | 유전자별 발현 | `expression.zarr` |
| **Cell Fate Explorer** | 분화 궤적 · 예측 상태 | `trajectory`, `model_metrics` |
| **Pathway Explorer** | 경로 활성 · enrichment | `pathway_results` |
| **ML Experiment Explorer** | 실험 목록 · 파라미터 | MLflow API |
| **Model Performance Explorer** | 지표 · 혼동행렬 · SHAP | `model_metrics` |
| **Research Reports** | 연구 서술 | 정적 문서 |

## 3. 적재 — 버전이 안 맞으면 멈춘다

```mermaid
flowchart TD
    A["manifest.json 읽기"] --> B{"schema_version 이<br/>지원 범위인가?"}
    B -- 아니오 --> X["❌ 적재 거부 · 경보<br/>이전 산출물 유지"]
    B -- 예 --> C{"checksum 일치?"}
    C -- 아니오 --> X
    C -- 예 --> D["DuckDB 적재"] --> E["✅ 서비스"]
    style X fill:#7f1d1d,color:#fff
    style E fill:#065f46,color:#fff
```

**조용히 넘어가지 않는다.** 낡은 데이터를 새 UI 로 보여주는 것이 가장 찾기 어려운 오류다.

## 4. 기술 선택

| 구분 | 선택 | 이유 |
|---|---|---|
| Frontend | **Next.js** + TypeScript | SSR 로 첫 화면이 빠르다. 타입이 계약을 지킨다 |
| Styling | Tailwind CSS | |
| Backend | **FastAPI** | OpenAPI 자동 생성, Pydantic 이 스키마와 한 몸 |
| 시각화 | **Plotly.js** | 과학 플롯 기본기. D3 · deck.gl 은 세포 수십만 개를 그릴 때 |
| 메타데이터 질의 | **DuckDB** | Parquet 직접 질의, 서버 불필요 |
| 단일세포 | AnnData · H5AD · **Zarr** | Zarr 는 유전자 하나만 떼어 읽을 수 있다 |
| 인프라 | Docker Compose | |
| CI/CD | GitHub Actions | |

UI/UX 는 CELLxGENE, Human Protein Atlas, UCSC Cell Browser 를 참고한다.

> Streamlit 은 **내부 프로토타입**에만 쓴다. 공개 Explorer 는 Next.js + FastAPI 다.
> ai 저장소의 FastAPI 대시보드도 내부 검증용이며 배포하지 않는다.

## 5. 성능이 걸리는 지점

| 문제 | 대책 |
|---|---|
| 세포 수십만 개 산점도 | 서버에서 다운샘플 · 타일링. deck.gl 검토 |
| 유전자 하나 발현 조회 | Zarr 청크 단위 부분 읽기. 전체 적재 금지 |
| 메타데이터 교차 필터 | DuckDB 가 Parquet 위에서 처리 |
| 콜드 스타트 | 적재 결과를 캐시. manifest 해시가 바뀔 때만 다시 |

## 6. 공개 전 확인

- [ ] 재배포 불가 데이터의 원본 값이 산출물에 섞이지 않았다
- [ ] MLflow 서버 · 내부 경로가 노출되지 않는다
- [ ] `validated` 아닌 모델의 지표가 나가지 않는다
- [ ] **Synthetic Demo Data 가 실제 결과와 구분돼 표시된다**
- [ ] 각 데이터셋의 출처 · 라이선스가 화면에 보인다

## 7. 지금 있는 것

**아무것도 없다.** 저장소에 `LICENSE` 와 `.gitignore` 뿐이다.

Data Contract 가 확정되고 (Phase 02) 표준화된 테스트 데이터가 나오면 병렬 개발을 시작한다.
그 전에 프론트를 먼저 만들면 계약이 바뀔 때마다 다시 만들게 된다.
