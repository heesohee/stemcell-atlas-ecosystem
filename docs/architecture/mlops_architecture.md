# MLOps 아키텍처

> MLflow 는 **기록 장치** · 반드시 남기는 태그 **4**개 · 등록 ≠ 검증
>
> MLflow 가 하는 일은 하나다 — "이 숫자는 어떤 코드가 어떤 데이터로 언제 만들었나"에
> 답하는 것. 분석을 만들지도, 데이터 버전 관리를 대신하지도 않는다.

## 1. MLflow 의 역할

MLflow 는 **기록 장치**다. 분석을 만들지 않고, 데이터 버전 관리를 대신하지 않는다.
하는 일은 하나다 — *"이 숫자는 어떤 코드가 어떤 데이터로 언제 만들었나"* 에 답한다.

```mermaid
flowchart LR
    subgraph AI["stemcell-atlas-ai"]
        T["학습 · 평가"]
        A["분석 (DEG · 주석)"]
    end
    MLF[("MLflow<br/>SQLite + 로컬 artifact")]
    REG["Model Registry<br/>버전 · alias · 검증 상태"]
    subgraph EXP["explorer"]
        API["FastAPI"]
    end

    T -- "params · metrics · artifacts · tags" --> MLF
    A -- "주요 설정과 산출물" --> MLF
    MLF --> REG
    REG -. "alias=validated 인 것만" .-> API
    API -. "❌ 직접 노출 안 함" .-x MLF

    style MLF fill:#7c2d12,color:#fff
    style REG fill:#065f46,color:#fff
```

## 2. 기록 항목

| 대상 | 내용 |
|---|---|
| Experiment / Run | 연구 과제 · 실행 식별자 |
| Parameters | QC 기준, 정규화, HVG, 특성 선택, 하이퍼파라미터 |
| Metrics | 과제별 지표 (Macro F1, Balanced Accuracy, AUROC, MAE) |
| **Tags** | **git commit · kb_version · dataset_version · random_seed** |
| Dataset | accession, digest/checksum, 분할 manifest, `log_input()` |
| Artifacts | QC · PCA · UMAP · ROC · 혼동행렬 · SHAP · DEG 요약 · 실행 설정 |
| Model | 모델 + 전처리 파이프라인 (따로 두면 재현이 깨진다) |

**태그 4개가 핵심이다.** 이게 없으면 Run 은 숫자일 뿐 재현할 수 없다.

Experiment 이름은 과제별로 나눈다:
`bulk_rnaseq` · `scrnaseq` · `pseudobulk_integration` · `differentiation_prediction` ·
`stemness_prediction` · `external_validation`

## 3. 등록과 검증은 다르다

```mermaid
stateDiagram-v2
    [*] --> Run: 학습
    Run --> Registered: 등록 (누구나)
    Registered --> Staging: alias=staging
    Staging --> Validated: 사전 정의한 기준 통과
    Staging --> Rejected: 기준 미달
    Validated --> [*]: explorer 노출
    Rejected --> [*]: 기록만 남긴다
```

**등록은 "저장했다"는 뜻이고, 검증 통과는 "믿어도 된다"는 뜻이다.**
`validated` alias 는 사전에 정한 기준을 넘긴 버전에만 붙인다.

`validated` 기준 (사전 등록, 결과를 본 뒤 바꾸지 않는다):

1. **leave-one-study-out** 으로 기준선(T00)을 넘는다
2. **독립 데이터셋** 1개 이상에서 성능이 유지된다
3. 특성 중요도가 알려진 생물학과 모순되지 않는다 (모순되면 *설명을 적는다* — 묻어 두지 않는다)
4. 학습 데이터 밖 donor · cell line 에서 평가했다

explorer 에는 `validated` 만 나간다.

## 4. 평가 설계 — 무너지기 쉬운 곳

| 위험 | 왜 생기나 | 대책 |
|---|---|---|
| **Data Leakage** | 같은 donor 가 train/test 양쪽에 | **donor · cell_line · study 단위로 분할** |
| **Batch Effect** | 연구마다 플랫폼이 다르다 → study = batch | leave-one-study-out 을 기본으로 |
| **Pseudoreplication** | 한 샘플의 세포 수천 개를 독립 표본으로 샘 | pseudobulk 로 모으거나 혼합효과 모형 |
| **Class Imbalance** | 분화 단계마다 샘플 수가 다르다 | Balanced Accuracy · Macro F1. 정확도 단독 금지 |
| **선택 누수** | 전체 데이터로 특성 선택 후 CV | **특성 선택 · 스케일링은 학습 폴드 안에서만** |

**기준선 없는 성능 수치는 보고하지 않는다.** 모든 과제에 사전 등록한 기준선을 둔다.
지금 기준선: `experiments/T00_baseline/` (class MAE 0.1442 — 성공선 0.1226).

## 5. SHAP 을 읽는 법

SHAP 과 특성 중요도는 **모델이 무엇을 보았는지**를 말한다.
**생물학적 인과관계를 말하지 않는다.**

| SHAP 이 말하는 것 | 말하지 않는 것 |
|---|---|
| 이 유전자가 예측을 바꿨다 | 이 유전자가 분화를 일으킨다 |
| 모델이 이 특성에 의존한다 | 그 의존이 옳다 |

상관된 특성끼리는 기여도가 임의로 나뉜다. 발현 데이터는 상관이 심하다.
**해석은 가설이고, 실험으로 검증하기 전까지 가설이다.** 문서에 그렇게 적는다.

## 6. 인프라

| 구성 | 초기 (로컬) | 확장 |
|---|---|---|
| Tracking Server | 로컬 MLflow | Docker |
| Backend Store | SQLite | PostgreSQL |
| Artifact Store | 로컬 파일시스템 | S3 / MinIO |
| Model Registry | MLflow | MLflow |

```bash
mlflow server \
  --backend-store-uri sqlite:///infrastructure/mlflow/mlflow.db \
  --artifacts-destination ./infrastructure/mlflow/artifacts \
  --host 127.0.0.1 --port 5000
```

학습 코드는 `MLFLOW_TRACKING_URI=http://127.0.0.1:5000` 을 쓴다.
설치할 MLflow 버전을 **고정한 뒤** 그 버전의 CLI 옵션을 확인한다 — 옵션 이름이 버전마다 바뀐다.

> 위 명령은 아직 실행 검증되지 않았다.

## 7. 보안

- MLflow 서버 · UI 를 **공개 웹에 노출하지 않는다.** explorer 의 FastAPI 가 앞에 서서
  승인된 정보만 중계한다.
- 민감 정보 · 재배포 제한 데이터를 artifact 와 로그에 남기지 않는다.
- 인증 정보와 토큰을 커밋하지 않는다.

## 8. 지금 있는 것

| | 상태 |
|---|---|
| `src/tracking/log_mlflow.py` | 있음 — **결과 파일을 읽어서** MLflow 에 넣는다 |
| Tracking Server | 상시 구동 안 함. 필요할 때 띄운다 |
| 등록된 모델 | **없음** — 모델 자체가 없다 |
| 기준선 Run | T00 (class · composition 3종) |

학습 코드가 직접 기록하지 않고 결과 파일을 사후에 읽는 방식인 점에 유의한다.
**사후 기록은 파라미터를 놓치기 쉽다.** Phase 08 에서 학습 코드 안으로 옮긴다.
