# Graph Report - babel-experiments  (2026-12-31)

## Corpus Check
- 249 files · ~4,733,746 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 32 file(s) not represented in the graph (top: .jsonl 6, .css 6, (none) 4)

## Summary
- 1842 nodes · 3447 edges · 157 communities (102 shown, 55 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `40fdd2a6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- RawClusterRanker
- backend_app.py
- app.js
- library.js
- shared.js
- eval_harness_v2.py
- HierarchicalEnumeratorV1
- hierarchical_student_master.md
- enumerative_babel_mvp.py
- student-rank.js
- QwenWebTest
- production_scale_hierarchical_enumerator_design.md
- hierarchical_student_system.md
- generate.js
- ExactStudentRanker
- hierarchical_student_completion_roadmap.md
- MVP 3 / MVP 4: token automaton and discretized transformer
- Emergent Structure and Next Steps
- arena.js
- reader
- Product / architecture decisions
- fsm_poly_count.py
- run_pipeline.sh
- sentence_astar_frontier.py
- analytics.js
- download_social_datasets.py
- wllama-2.4.js
- Experiment B — A* Low-Energy Frontier
- Project Phase Summary
- hashlib
- search.js
- README.md
- ollama_generative_address.py
- Legacy: class-FSM student
- clusters.js
- language.c
- taskctl.sh
- engine
- Counting Infinity — Experiments
- Counting Infinity — Results
- Открытые задачи
- Текущий статус
- Action plan: human-ordered bijective Babel
- Markov Theory Notes
- frontier.js
- leaderboard.js
- Babel enumerative MVP
- check-stories.mjs
- Библиотека Вавилона
- suggestions.mjs
- Markov Experimental Results
- Counting Infinity
- STAGE 5. Определение того, что должно находиться около нуля
- Dataset source manifest
- hall.mjs
- QwenJobs
- pathlib
- Связность текста по первым адресам Babel-1
- ReferenceUnavailable
- compile.py
- run_hierarchical_students_pipeline.sh
- run_sentence_student_pipeline.sh
- run_word_student_pipeline.sh
- graphify-semantic.sh
- AGENTS.md
- neural.mjs
- PageCache
- evaluate_reference_readability.py
- clone_tg_economic.sh
- Можно ли отдать начало библиотеки языковой модели?
- qwen_web_jobs.py
- install_dataset_deps.sh
- BinaryShellRanker
- ChunkedRawCounter
- dataset_policy.md
- eval_harness_v1.md
- eval_harness_v2.md
- experiment_b2_sentence_paragraph_frontier.md
- experiment_c_hierarchical.md
- markov3_vs_transformer.md
- markov_scaling.md
- 01_raw_bijection.md
- 02_fsm.md
- 03_hierarchical.md
- 04_evaluation.md
- 05_cluster.md
- 06_ranking.md
- ranking_plan.md
- worklog.md
- deploy-babel-walk.sh
- enable-babel-walk-tls.sh
- order2.mjs
- measure-order.mjs
- evaluate_babel_1_shell.py
- ContextPermutationMarkov5
- ref_node_fs
- Random
- ollama_continuation_v3.py
- qwen_reference.py
- examples
- predict.c
- atlas.js
- address-space.js
- hall2.mjs
- STAGE 7. Исследование разнообразия соседних страниц
- STAGE 10. Финальная научная валидация и заморозка `Babel-1`
- 12. Главные исследовательские вопросы
- STAGE 2. Теория латентных энергетических оболочек
- STAGE 4. Связь с точной вероятностной моделью языка
- STAGE 3. Теорема о глобальном `rank/unrank`
- STAGE 6. Проверка смыслового градиента и геометрии адресов
- STAGE 1. Теорема о контекстной перестановочной биекции
- run
- test_qwen_reference.py
- ROADMAP.md
- STAGE 8. Условное расширение выразительности
- QwenPageCacheTest
- Этапы научной работы
- Какая маленькая модель удерживает развязку рассказа?
- QwenSearchSymbolsTest
- Что открывается на восьми малых и восьми далёких адресах Qwen3
- evaluate_continuations.py
- babel_shell_v1.py
- proof-film.mjs
- Слепое чтение одного контейнерного издания Qwen
- argparse
- Издание Babel Qwen v1
- rank.mjs
- Текущий план
- Вавилон II
- STAGE 9. Масштабирование, точная арифметика и воспроизводимость
- qwen35-reference/build.sh
- qwen-reference/build.sh
- qwen-reference/serve.sh
- qwen35-reference/serve.sh
- pool.mjs
- publish-reader.sh
- publish-edition.sh
- datasets.md
- build-predict.sh
- eval_harness_v1.py
- BabelRanker4096
- walk.js
- fetch-dpp.sh
- build-language.sh
- FakeReferenceClient
- reader.js
- Permutation
- Генераторы в браузере
- FakeClient
- compare_top256_markovs.py
- ContextPermutationWordV1
- Точный адрес страницы в издании Qwen
- seed-pool.mjs

## God Nodes (most connected - your core abstractions)
1. `checkModelLoaded()` - 31 edges
2. `HierarchicalEnumeratorV1` - 27 edges
3. `RawClusterRanker` - 23 edges
4. `QwenPageCacheTest` - 23 edges
5. `BinaryShellRanker` - 21 edges
6. `QwenJobs` - 20 edges
7. `QwenWebTest` - 20 edges
8. `require()` - 19 edges
9. `ReferenceUnavailable` - 19 edges
10. `ClusterRanker` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Каталог и оболочки Babel-1` --references--> `ContextPermutationWordV1`  [INFERRED]
  notes/current/architecture.md → experiments/babel_shell_v1.py
- `Практический вывод для текущего кода` --references--> `BinaryShellRanker`  [INFERRED]
  notes/proposed/babel-1-scientific-program.md → experiments/babel_shell_v1.py
- `E1. Латентный exact core` --references--> `BinaryShellRanker`  [INFERRED]
  notes/proposed/babel-1-work-breakdown.md → experiments/babel_shell_v1.py
- `Практический вывод для текущего кода` --references--> `RawClusterRanker`  [INFERRED]
  notes/proposed/babel-1-scientific-program.md → experiments/cluster_counting_mvp.py
- `E1. Латентный exact core` --references--> `RawClusterRanker`  [INFERRED]
  notes/proposed/babel-1-work-breakdown.md → experiments/cluster_counting_mvp.py

## Import Cycles
- None detected.

## Communities (157 total, 55 thin omitted)

### Community 0 - "RawClusterRanker"
Cohesion: 0.06
Nodes (21): ClusterRanker, HierarchicalRawRanker, main(), parse_path(), RawClusterRanker, Генерация по seed, Каталог и оболочки Babel-1, Кластерные блоки (+13 more)

### Community 1 - "backend_app.py"
Cohesion: 0.07
Nodes (45): api_atlas_page(), api_babel_1_route(), api_counting_proof(), api_exact_neighbor(), api_generate(), api_rank(), api_russian_walk(), api_score() (+37 more)

### Community 2 - "app.js"
Cohesion: 0.19
Nodes (21): boot(), cls(), detok(), escapeHtml(), generateFSM(), generateSentenceFromTemplate(), generateSentenceStudent(), hashSeed() (+13 more)

### Community 3 - "library.js"
Cohesion: 0.17
Nodes (29): attachExpand(), B64MAP, babelApi(), boot(), decimalSci(), decodeAddressInput(), decodePage64(), encodeFixedPage64() (+21 more)

### Community 4 - "shared.js"
Cohesion: 0.13
Nodes (7): cls(), isCombining(), normalizeText(), normChar(), pageFromText(), rankText(), scoreText()

### Community 5 - "eval_harness_v2.py"
Cohesion: 0.15
Nodes (22): corpus_profile(), detok(), gen_fsm(), gen_paragraph(), gen_sentence(), gen_sentence_from_template(), gen_word(), generate() (+14 more)

### Community 6 - "HierarchicalEnumeratorV1"
Cohesion: 0.06
Nodes (6): demo(), HierarchicalEnumeratorV1, ParagraphShape, SentenceTemplate, is_readable_russian(), main()

### Community 7 - "hierarchical_student_master.md"
Cohesion: 0.12
Nodes (16): 1. Long-page exact counting, 2. Paragraph hierarchy, 3. Energy compression, 4. Distilled transformer student, Canonical direction, Core idea, Hierarchical Student Master Note, Historical hierarchy direction (+8 more)

### Community 8 - "enumerative_babel_mvp.py"
Cohesion: 0.24
Nodes (12): build_dp(), count_less_cost(), default_costs(), explain_first(), main(), rank_page(), rank_within_cost(), read_dataset() (+4 more)

### Community 9 - "student-rank.js"
Cohesion: 0.21
Nodes (21): boot(), buildTinyRanker(), countBelow(), countExact(), pageCost(), pageIds(), rank(), unrank() (+13 more)

### Community 11 - "production_scale_hierarchical_enumerator_design.md"
Cohesion: 0.14
Nodes (13): Chunked page counting, Core insight, Counting strategy, Critical requirement, External-memory frontier, Hierarchical layers, Immediate implementation tasks, Main unresolved problem (+5 more)

### Community 12 - "hierarchical_student_system.md"
Cohesion: 0.15
Nodes (12): 1. Long-page exact counting, 2. Hierarchical factorization proof, 3. Sentence/template composition, 4. Energy normalization, 5. Production-scale student_rank, Core idea, Current direction, Current unfinished areas / TODO (+4 more)

### Community 13 - "generate.js"
Cohesion: 0.41
Nodes (12): boot(), detok(), generateCluster(), generateClusterV2(), generateFSM(), generateParagraph(), generateSentence(), generateSentenceFromTemplate() (+4 more)

### Community 15 - "hierarchical_student_completion_roadmap.md"
Cohesion: 0.17
Nodes (11): Current blocker, Goal, Hierarchical Student — Completion Roadmap, Introduce integer energies, Minimal grammar, Phase 1 — Freeze the hierarchy, Phase 2 — Unified energy model, Phase 3 — Exact compositional counting (+3 more)

### Community 16 - "MVP 3 / MVP 4: token automaton and discretized transformer"
Cohesion: 0.18
Nodes (10): 1. Hidden-state clustering, 2. VQ-VAE / vector quantization, 3. Finite-state abstraction, Cost model, Current ladder, MVP 3 / MVP 4: token automaton and discretized transformer, MVP 3: token automaton, MVP 4: tiny transformer teacher (+2 more)

### Community 17 - "Emergent Structure and Next Steps"
Cohesion: 0.18
Nodes (10): Conclusion, Emerged automatically, Emergent Structure and Next Steps, Existing groundwork, Goal, Manually specified, Next step — Cluster Student, Phase 1 — Raw bijection (+2 more)

### Community 18 - "arena.js"
Cohesion: 0.42
Nodes (10): boot(), cfgName(), esc(), nextPair(), renderPair(), renderVotes(), rows, sampleFrom() (+2 more)

### Community 19 - "reader"
Cohesion: 0.36
Nodes (11): motion(), reader(), animate(), clean(), columnAt(), face(), layout(), load() (+3 more)

### Community 20 - "Product / architecture decisions"
Cohesion: 0.20
Nodes (9): Current architecture, Goal, How to connect, Product / architecture decisions, Student design, Teacher choice, Why finite student, Why this matters (+1 more)

### Community 21 - "fsm_poly_count.py"
Cohesion: 0.42
Nodes (7): conv(), human_int(), main(), mat_mul(), run(), trim_poly(), vec_mul()

### Community 22 - "run_pipeline.sh"
Cohesion: 0.39
Nodes (6): fail(), log(), main(), need_file(), run_step(), run_pipeline.sh script

### Community 23 - "sentence_astar_frontier.py"
Cohesion: 0.26
Nodes (9): enumerate_pages(), main(), detok(), generate_sentence(), main(), paragraph_frontier(), realize(), sentence_frontier() (+1 more)

### Community 24 - "analytics.js"
Cohesion: 0.53
Nodes (8): boot(), codeInfo(), esc(), fmt(), labelChar(), pct(), renderBars(), renderSummary()

### Community 25 - "download_social_datasets.py"
Cohesion: 0.20
Nodes (3): write_texts(), consensus(), main()

### Community 26 - "wllama-2.4.js"
Cohesion: 0.05
Nodes (84): abort(), breakTokensIntoBatches(), checkModelLoaded(), clear(), computeNonCachedTokens(), constructor(), createChatCompletion(), createCompletion() (+76 more)

### Community 27 - "Experiment B — A* Low-Energy Frontier"
Cohesion: 0.25
Nodes (7): Advantages, Algorithm, B1 result: class-FSM collapse, Disadvantages, Experiment B — A* Low-Energy Frontier, Next: B2 sentence/word frontier, Status

### Community 28 - "Project Phase Summary"
Cohesion: 0.25
Nodes (7): Phase 1, Phase 2, Phase 3, Phase 4, Phase 5, Phase 6 (current), Project Phase Summary

### Community 30 - "search.js"
Cohesion: 0.08
Nodes (57): addressDetails, addressFormats, api(), bookActionStatus, bookStatus, byId(), changeMode(), charCount (+49 more)

### Community 32 - "ollama_generative_address.py"
Cohesion: 0.05
Nodes (52): GenerativeAddress, _self_test(), continuation(), opening(), canonical_json(), cold_generate(), resident(), decode() (+44 more)

### Community 33 - "Legacy: class-FSM student"
Cohesion: 0.29
Nodes (6): Current status, Legacy: class-FSM student, Replacement direction, What it is, What it proved, Why it is legacy

### Community 34 - "clusters.js"
Cohesion: 0.62
Nodes (6): esc(), load(), render(), showCluster(), summarizeFromMapping(), topTransitions()

### Community 35 - "language.c"
Cohesion: 0.28
Nodes (12): buffer(), code(), corpus(), get(), lookup(), mix(), offer(), predict() (+4 more)

### Community 36 - "taskctl.sh"
Cohesion: 0.60
Nodes (5): is_running(), taskctl.sh script, shell_quote_cmd(), usage(), write_status()

### Community 37 - "engine"
Cohesion: 0.38
Nodes (10): get(), engine(), encode(), find(), layer(), open(), rank(), read() (+2 more)

### Community 38 - "Counting Infinity — Experiments"
Cohesion: 0.33
Nodes (5): Counting Infinity — Experiments, Experiment A, Experiment B, Experiment C, Experiment D

### Community 39 - "Counting Infinity — Results"
Cohesion: 0.33
Nodes (5): Alphabet and corpus, Counting Infinity — Results, Exact rank MVP, Markov ladder, Student models

### Community 40 - "Открытые задачи"
Cohesion: 0.33
Nodes (6): 1. Порядок всех страниц по стоимости исходной модели, 2. Масштабирование точного подсчёта, 3. Читаемость, 4. Проверки нового порядка, 5. Связность и адреса в эксперименте с LLM, Открытые задачи

### Community 41 - "Текущий статус"
Cohesion: 0.18
Nodes (11): Как восстановить исходную таблицу Markov-5, Полные страницы Qwen3, Результаты слепой проверки, Слепое чтение эталонного издания, Текущий статус, Что остаётся проверить, Что показало сравнение малых языковых моделей, Что проверено на публичном сайте (+3 more)

### Community 42 - "Action plan: human-ordered bijective Babel"
Cohesion: 0.40
Nodes (4): Action plan: human-ordered bijective Babel, Do not do yet, Goal, Minimum path

### Community 43 - "Markov Theory Notes"
Cohesion: 0.40
Nodes (4): Markov as a measurement instrument, Markov Theory Notes, Proof-first vs quality-first, Scaling observations

### Community 44 - "frontier.js"
Cohesion: 0.70
Nodes (4): boot(), card(), esc(), tryFetch()

### Community 45 - "leaderboard.js"
Cohesion: 0.73
Nodes (5): boot(), show(), cfgName(), esc(), metricCards()

### Community 46 - "Babel enumerative MVP"
Cohesion: 0.50
Nodes (3): Babel enumerative MVP, Proof sketch, Run

### Community 47 - "check-stories.mjs"
Cohesion: 0.24
Nodes (9): cache, decodes, model, opts, prompts, shifted, allowed(), complete() (+1 more)

### Community 48 - "Библиотека Вавилона"
Cohesion: 0.22
Nodes (9): Библиотека Вавилона, Как текст получает адрес, Карта сайта, Локальный запуск, Откуда берётся читаемое начало, Предыдущие слепые проверки, Прежние издания Qwen, Слепое чтение эталонного издания (+1 more)

### Community 49 - "suggestions.mjs"
Cohesion: 0.36
Nodes (14): withModel(), branch(), button(), length(), path(), suggestions(), card(), update() (+6 more)

### Community 50 - "Markov Experimental Results"
Cohesion: 0.50
Nodes (3): General observation, Markov Experimental Results, Observed behavior

### Community 51 - "Counting Infinity"
Cohesion: 0.50
Nodes (3): Counting Infinity, The challenge, Why brute force does not work

### Community 52 - "STAGE 5. Определение того, что должно находиться около нуля"
Cohesion: 0.13
Nodes (15): STAGE 5. Определение того, что должно находиться около нуля, Возможное достоинство, Возможное достоинство, Гипотеза A. Вероятностный порядок, Гипотеза B. Локально-типичный порядок, Гипотеза C. Гибридный порядок, Гипотеза D. Типичная оболочка вместо минимальной энергии, Главный риск (+7 more)

### Community 54 - "hall.mjs"
Cohesion: 0.12
Nodes (23): corpus, canvas, ctx, glow(), input, obs, randomRank(), run() (+15 more)

### Community 56 - "pathlib"
Cohesion: 0.12
Nodes (4): sent_template(), tok_type(), template(), tok_type()

### Community 57 - "Связность текста по первым адресам Babel-1"
Cohesion: 0.50
Nodes (4): Как повторить, Результаты, Связность текста по первым адресам Babel-1, Условия проверки 20 ноября 2026 года

### Community 58 - "ReferenceUnavailable"
Cohesion: 0.14
Nodes (7): fill_half(), ReferenceClient, ReferenceEdition, generate(), ReferenceUnavailable, transport(), request()

### Community 59 - "compile.py"
Cohesion: 0.14
Nodes (7): add_file(), build(), compile_literature(), encode(), literature(), samples(), unpack()

### Community 65 - "neural.mjs"
Cohesion: 0.26
Nodes (9): evaluate(), analyze(), measure(), queue, start(), url(), message(), ready() (+1 more)

### Community 66 - "PageCache"
Cohesion: 0.22
Nodes (3): address_bytes(), PageCache, QwenReadingTest

### Community 67 - "evaluate_reference_readability.py"
Cohesion: 0.11
Nodes (37): address_digest(), analyze(), check_flag(), collect(), corpus_for(), counts(), difference(), draw() (+29 more)

### Community 69 - "Можно ли отдать начало библиотеки языковой модели?"
Cohesion: 0.33
Nodes (6): Как номер превращается в страницу, Можно ли отдать начало библиотеки языковой модели?, Первая проверка с языковой моделью, 20 ноября 2026 года, После сравнения продолжений, Что показали ещё 16 страниц, Что уже проверено

### Community 70 - "qwen_web_jobs.py"
Cohesion: 0.13
Nodes (4): Qwen35Client, describe_rank_error(), job_result(), page_result()

### Community 73 - "ChunkedRawCounter"
Cohesion: 0.18
Nodes (6): ChunkedRawCounter, main(), Как повторить проверки библиотеки, Как повторить проверку сайта, Проверка Qwen3, Справка о полном порядке по стоимости

### Community 93 - "order2.mjs"
Cohesion: 0.27
Nodes (10): abc, order, pages, starts, binomial(), cached(), limit, pack() (+2 more)

### Community 94 - "measure-order.mjs"
Cohesion: 0.22
Nodes (8): abc, alphabet, corpus, draw(), pages, rows, shuffled(), stats

### Community 95 - "evaluate_babel_1_shell.py"
Cohesion: 0.22
Nodes (8): blind_plan(), distinct_ranks(), load_prose(), main(), metrics(), raw_api_page(), run_blind(), write_fragments()

### Community 97 - "ref_node_fs"
Cohesion: 0.25
Nodes (4): ./assets/neural.mjs, ./assets/wllama-2.4.js, s, work

### Community 98 - "Random"
Cohesion: 0.15
Nodes (8): call_ollama(), judge_pair(), call_ollama(), gibberish_score(), judge_pair(), chat(), gibberish_score(), judge_pair()

### Community 99 - "ollama_continuation_v3.py"
Cohesion: 0.33
Nodes (4): compose(), escaped(), finish_word(), read_fields()

### Community 101 - "examples"
Cohesion: 0.35
Nodes (10): chars(), examples(), compare(), excerpt(), exhibit(), arrange(), preview(), show() (+2 more)

### Community 104 - "atlas.js"
Cohesion: 0.19
Nodes (24): atlasApi(), atlasBoot(), atlasDirections, atlasDrag(), atlasDraw(), atlasHash(), atlasHexPoints(), atlasKey() (+16 more)

### Community 105 - "address-space.js"
Cohesion: 0.57
Nodes (7): facts(), formatAddress(), locateRaw(), locateSemantic(), openRaw(), post(), setResult()

### Community 106 - "hall2.mjs"
Cohesion: 0.20
Nodes (8): canvas, ctx, glow(), input, obs, preferences(), randomRank(), status

### Community 107 - "STAGE 7. Исследование разнообразия соседних страниц"
Cohesion: 0.17
Nodes (12): 1. Тождественный порядок, 2. Аффинная перестановка, 3. Обратимая сеть Фейстеля, 4. Смешивание разрядов, STAGE 7. Исследование разнообразия соседних страниц, Важное ограничение, Кандидаты, Критерий завершения (+4 more)

### Community 108 - "STAGE 10. Финальная научная валидация и заморозка `Babel-1`"
Cohesion: 0.18
Nodes (11): 1. Формальная спецификация `Babel-1`, 2. Доказательный документ, 3. Экспериментальный отчёт, 4. Канонические тест-векторы, 5. Зафиксированное издание, STAGE 10. Финальная научная валидация и заморозка `Babel-1`, Доказуемые утверждения, Запрещённые утверждения (+3 more)

### Community 109 - "12. Главные исследовательские вопросы"
Cohesion: 0.20
Nodes (10): 12. Главные исследовательские вопросы, RQ1. Биективность, RQ2. Точный подсчёт, RQ3. Полный глобальный ранг, RQ4. Выразительность, RQ5. Определение начала, RQ6. Градиент, RQ7. Разнообразие (+2 more)

### Community 110 - "STAGE 2. Теория латентных энергетических оболочек"
Cohesion: 0.20
Nodes (10): 2.1. Общая стоимость, 2.2. Генерирующая функция, 2.3. Рекуррентная форма, 2.4. Бинарная базовая конструкция, 2.5. Точная нумерация внутри оболочки, STAGE 2. Теория латентных энергетических оболочек, Критерий завершения, Научный вопрос (+2 more)

### Community 111 - "STAGE 4. Связь с точной вероятностной моделью языка"
Cohesion: 0.20
Nodes (10): 4.1. Фиксированный спектр вероятностей, 4.2. Проекция существующей модели на фиксированный спектр, 4.3. Квантизация спектра, 4.4. Ошибка приближения полной страницы, STAGE 4. Связь с точной вероятностной моделью языка, Критерий завершения, Научный вопрос, Обязательные результаты Stage 4 (+2 more)

### Community 112 - "STAGE 3. Теорема о глобальном `rank/unrank`"
Cohesion: 0.22
Nodes (9): 3.1. Порядок оболочек, 3.2. Перемешивание внутри оболочки, 3.3. Глобальный ранг, 3.4. Глобальное восстановление, STAGE 3. Теорема о глобальном `rank/unrank`, Критерий завершения, Научный вопрос, Обязательный результат Stage 3 (+1 more)

### Community 113 - "STAGE 6. Проверка смыслового градиента и геометрии адресов"
Cohesion: 0.22
Nodes (9): 6.1. Операциональное определение человеческого качества, 6.2. Сэмплирование оболочек, 6.3. Основная статистическая гипотеза, 6.4. Необходимые сравнения, 6.5. Геометрия оболочек, 6.6. Критерии успеха, STAGE 6. Проверка смыслового градиента и геометрии адресов, Научный вопрос (+1 more)

### Community 114 - "STAGE 1. Теорема о контекстной перестановочной биекции"
Cohesion: 0.22
Nodes (9): STAGE 1. Теорема о контекстной перестановочной биекции, Критерий завершения, Логика доказательства, Научный вопрос, Обязательный научный результат Stage 1, Определение, Теорема 1. Контекстная биективность, Условия теоремы, которые нельзя ослаблять (+1 more)

### Community 115 - "run"
Cohesion: 0.33
Nodes (9): run(), browse(), changeLayer(), display(), linked(), list(), locate(), parse() (+1 more)

### Community 117 - "ROADMAP.md"
Cohesion: 0.09
Nodes (21): 11. Логическая зависимость стадий, 13. Условия, при которых научная работа считается законченной, 14. Математическая конструкция Babel-1, 1. Назначение документа, 2.1. Латентная страница, 2.2. Контекстная перестановка, 2.3. Главное математическое упрощение, 2. Центральная математическая гипотеза (+13 more)

### Community 118 - "STAGE 8. Условное расширение выразительности"
Cohesion: 0.22
Nodes (9): STAGE 8. Условное расширение выразительности, Критерий завершения, Критерий перехода на Stage 8, Принципиальное отличие от старого пути, Проблема фиксированного спектра, Расширение 8A. Позиционно-зависимые спектры, Расширение 8B. Периодические или блочные спектры, Расширение 8C. Малое латентное состояние (+1 more)

### Community 120 - "Этапы научной работы"
Cohesion: 0.13
Nodes (14): S0. Зафиксировать объект и версию, S1. Доказать латентно-перестановочную биекцию, S2. Точное перечисление латентных оболочек, S3. Связать слоты с языком, S4. Проверить гипотезу «раннее похоже на человеческое», S5. Разнообразие и порядок внутри оболочки, S6. Решение о выпуске, Зависимости и параллельность (+6 more)

### Community 121 - "Какая маленькая модель удерживает развязку рассказа?"
Cohesion: 0.67
Nodes (3): Из чего выбирали, Как перепроверить, Какая маленькая модель удерживает развязку рассказа?

### Community 123 - "Что открывается на восьми малых и восьми далёких адресах Qwen3"
Cohesion: 0.67
Nodes (3): Как воспроизвести адрес, Как отбирали страницы, Что открывается на восьми малых и восьми далёких адресах Qwen3

### Community 124 - "evaluate_continuations.py"
Cohesion: 0.27
Nodes (4): compare(), read_lines(), summarize(), validate_reading()

### Community 126 - "proof-film.mjs"
Cohesion: 0.15
Nodes (16): Текст, короткий ответ и отказ службы, loadEdition(), width, choose(), digits, draw(), observer, options (+8 more)

### Community 127 - "Слепое чтение одного контейнерного издания Qwen"
Cohesion: 0.33
Nodes (6): Генерация и слепая выдача, Границы вывода, Контроли, Один понятный абзац, Развитие между половинами, Слепое чтение одного контейнерного издания Qwen

### Community 128 - "argparse"
Cohesion: 0.16
Nodes (3): human_int(), main(), run()

### Community 129 - "Издание Babel Qwen v1"
Cohesion: 0.67
Nodes (3): Запуск готового образа, Издание Babel Qwen v1, Сборка из исходного кода

### Community 130 - "rank.mjs"
Cohesion: 0.33
Nodes (5): abc, order, pages, parts, scores

### Community 131 - "Текущий план"
Cohesion: 0.67
Nodes (3): Qwen3 с обратимой нумерацией, Следующий исследовательский вопрос, Текущий план

### Community 132 - "Вавилон II"
Cohesion: 0.20
Nodes (9): Архив · Вавилон I, Вавилон II, Как читать, Общий кеш, Ограничения, Проверки, Проверки и воспроизведение, Продолжения и контекст (+1 more)

### Community 133 - "STAGE 9. Масштабирование, точная арифметика и воспроизводимость"
Cohesion: 0.25
Nodes (8): 9.1. Целочисленный порядок кандидатов, 9.2. Точные размеры оболочек, 9.3. Версионирование, 9.4. Набор канонических тест-векторов, 9.5. Независимые реализации, STAGE 9. Масштабирование, точная арифметика и воспроизводимость, Критерий завершения, Научный вопрос

### Community 138 - "pool.mjs"
Cohesion: 0.47
Nodes (8): hot, isPublic(), load(), loading, publicPage(), remember(), url(), warm()

### Community 140 - "publish-edition.sh"
Cohesion: 0.83
Nodes (3): put(), rollback(), publish-edition.sh script

### Community 143 - "eval_harness_v1.py"
Cohesion: 0.39
Nodes (4): build_clusterer(), build_model(), sentence_energy(), tokenize()

### Community 144 - "BabelRanker4096"
Cohesion: 0.22
Nodes (4): BabelRanker4096, ContextPermutationV1, Практический вывод для текущего кода, E1. Латентный exact core

### Community 145 - "walk.js"
Cohesion: 0.42
Nodes (10): api(), boot(), compactCount(), current(), pageFromHash(), pages, setIndex(), showNeighbor() (+2 more)

### Community 149 - "reader.js"
Cohesion: 0.50
Nodes (6): characterX(), firstCharacter(), fitHeight(), layout(), scheduleLayout(), show()

### Community 151 - "Генераторы в браузере"
Cohesion: 0.40
Nodes (5): Генераторы в браузере, Локальный запуск, Поиск по библиотеке Qwen, Что считает Score, Шесть режимов генератора

### Community 154 - "compare_top256_markovs.py"
Cohesion: 0.46
Nodes (6): beam(), greedy(), load_model(), main(), state_of(), Markov5Rows

### Community 161 - "Точный адрес страницы в издании Qwen"
Cohesion: 0.40
Nodes (5): Как проверить свой файл, Почему работают оба направления, Проверенные факты и открытые вопросы, Сколько токенов помещается при любом входе, Точный адрес страницы в издании Qwen

## Knowledge Gaps
- **405 isolated node(s):** `serve.sh script`, `serve.sh script`, `clone_tg_economic.sh script`, `install_dataset_deps.sh script`, `s` (+400 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 685 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **55 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Текущая архитектура` connect `RawClusterRanker` to `README.md`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._
- **Why does `length()` connect `suggestions.mjs` to `student-rank.js`, `reader.js`, `hall.mjs`, `Генераторы в браузере`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Why does `Генераторы в браузере` connect `Генераторы в браузере` to `README.md`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **What connects `serve.sh script`, `serve.sh script`, `clone_tg_economic.sh script` to the rest of the system?**
  _405 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `RawClusterRanker` be split into smaller, more focused modules?**
  _Cohesion score 0.05649717514124294 - nodes in this community are weakly interconnected._
- **Should `backend_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06885245901639345 - nodes in this community are weakly interconnected._
- **Should `shared.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._