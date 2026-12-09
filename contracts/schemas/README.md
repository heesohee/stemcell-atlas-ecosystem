# JSON Schema 원본

**아직 비어 있다.** Phase 02 에서 채운다.

[DATA_CONTRACT.md](../DATA_CONTRACT.md) 가 사람이 읽는 명세라면, 여기는 **기계가 읽는 원본**이다.
ai 는 산출물을 내보내기 전에, explorer 는 적재하기 전에 **같은 스키마로** 검증한다.

넣을 것:

```
schemas/
├── manifest.schema.json
├── dataset_catalog.schema.json
├── sample_metadata.schema.json
├── cell_metadata.schema.json
├── model_metrics.schema.json
└── ...
```

Pydantic 모델은 이 스키마에서 **생성한다.** 손으로 둘 다 적으면 반드시 어긋난다.
