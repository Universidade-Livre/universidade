import { Course } from "@/shared/types/course/course.interface";
import { SubjectBook } from "@/shared/types/course/subject-book.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import {
  CommunityDebateThread,
  CuratedBookRecommendation,
  IsometricMotif,
  SubjectDocument,
  SubjectLab,
  SubjectQuestion,
  SubjectResourceBundle,
} from "@/shared/types/learning/learning-resources.interface";

type SubjectSeedPartial = Omit<SubjectResourceBundle, "subjectSlug">;

const MOTIF_CYCLE: readonly IsometricMotif[] = [
  "tensor-cube",
  "code-matrices",
  "vector-vault",
  "agent-network",
  "compute-stack",
  "logic-gates",
  "manifold-axes",
  "syntax-tree",
] as const;

const hashString = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const pickMotifForSlug = (slug: string): IsometricMotif =>
  MOTIF_CYCLE[hashString(slug) % MOTIF_CYCLE.length] ?? "tensor-cube";

const CURATED_SUBJECT_BUNDLES: Record<string, SubjectSeedPartial> = {
  "fundamentos-de-modelos-e-llms": {
    summaryDescription:
      "Acompanhe o caminho do texto bruto até a predição probabilística. Entenda tokenização subword, espaços de embeddings, mecanismo de autoatenção em Transformers e calibração de saída.",
    motif: "tensor-cube",
    accentDomain: "ia",
    documents: [
      {
        id: "doc-llm-tokenization-attention",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        title: "Da Tokenização à Autoatenção Escalonada",
        summary:
          "Notas técnicas sobre algoritmos BPE, geometria de embeddings densos e o cálculo matricial QKV em blocos Transformer.",
        formatLabel: "Documento Técnico",
        readingTimeMinutes: 14,
        lessonNumber: 1,
        sections: [
          {
            heading: "1. Vocabulários Subword e Byte-Pair Encoding (BPE)",
            body: "Modelos de linguagem modernos não operam diretamente sobre caracteres isolados nem palavras inteiras. O algoritmo BPE equilibra tamanho de vocabulário e comprimento de sequência fundindo iterativamente os pares de bytes ou subpalavras mais frequentes do corpus.",
            codeOrFormula:
              "texto = 'aprendizado profundo'\n# Exemplo de segmentação subword:\ntokens = ['apren', 'dizado', ' pro', 'fundo']  # 4 tokens em vez de 20 chars",
            codeLabel: "Python · Inspeção de Tokens",
          },
          {
            heading: "2. Autoatenção com Produto Escalar Escalonado",
            body: "Cada token projetado gera vetores Query (Q), Key (K) e Value (V). A divisão por √d_k evita que produtos escalares em alta dimensão empurrem a softmax para regiões de gradiente quase nulo.",
            codeOrFormula: "Attention(Q, K, V) = softmax((Q · K^T) / √d_k) · V",
            codeLabel: "Formulação Matricial",
          },
        ],
        keyTakeaways: [
          "Tokenizadores subword determinam o custo real de janela de contexto em idiomas como português.",
          "Embeddings codificam proximidade semântica e sintática como direções em ℝ^d.",
          "O escalonamento por √d_k estabiliza gradientes durante o pré-treinamento.",
        ],
      },
      {
        id: "doc-llm-calibration",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        title: "Treinamento, Pós-Treino e Calibração de Confiança",
        summary:
          "Como pré-treino auto-supervisionado, SFT e alinhamento alteram a distribuição de probabilidades e quando um modelo deve abster-se.",
        formatLabel: "Estudo de Caso",
        readingTimeMinutes: 11,
        lessonNumber: 5,
        sections: [
          {
            heading: "Entropia Cruzada vs. Comportamento Calibrado",
            body: "Minimizar negative log-likelihood no pré-treino ensina o modelo a prever a distribuição do próximo token, mas etapas agressivas de pós-treinamento podem torná-lo excessivamente confiante em fatos incertos.",
            codeOrFormula: "L_NLL = - ∑_t log P_θ(x_t | x_<t)",
            codeLabel: "Objetivo Autoregressivo",
          },
        ],
        keyTakeaways: [
          "Temperatura T > 1 suaviza logits; T → 0 aproxima decodificação gulosa (greedy).",
          "Sistemas críticos devem combinar logprobs, verificação externa e critérios explícitos de abstenção.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-llm-bpe-tokenizer",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        title: "Implementando um Tokenizador BPE Minimalista do Zero",
        summary:
          "Construa em Python puro o loop de fusão de pares (merge table), codifique frases em português e meça a taxa de compressão.",
        difficulty: "Intermediário",
        durationMinutes: 35,
        environment: "Python 3 · Script / Notebook",
        lessonNumber: 1,
        objective:
          "Implementar `get_stats` e `merge_vocab` sobre bytes UTF-8 para treinar 50 merges e inspecionar tokens resultantes.",
        starterCode: `def get_pair_counts(ids: list[int]) -> dict[tuple[int, int], int]:
    counts: dict[tuple[int, int], int] = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

def merge_pair(ids: list[int], pair: tuple[int, int], new_id: int) -> list[int]:
    # TODO: substitua ocorrências consecutivas de 'pair' por 'new_id'
    out: list[int] = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out`,
        tasks: [
          {
            id: "task-bpe-1",
            instruction:
              "Converta um parágrafo em português para lista de bytes UTF-8 (`list(texto.encode('utf-8'))`).",
            hint: "Caracteres acentuados ocupam 2 bytes em UTF-8; observe como o BPE os funde nas primeiras iterações.",
          },
          {
            id: "task-bpe-2",
            instruction:
              "Execute 50 rodadas escolhendo o par mais frequente e registrando a tabela `(par) -> novo_token_id`.",
          },
          {
            id: "task-bpe-3",
            instruction:
              "Implemente `decode(ids)` garantindo round-trip exato `decode(encode(s)) == s`.",
          },
        ],
        deliverable:
          "Script validando round-trip sem perda e relatório da razão bytes/token antes e após o treino.",
      },
      {
        id: "lab-llm-attention-numpy",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        title: "Simulando Máscara Causal e Softmax com Temperatura",
        summary:
          "Implemente um bloco de autoatenção causal matricial e visualize os pesos atribuídos a tokens anteriores.",
        difficulty: "Intermediário",
        durationMinutes: 40,
        environment: "Python · NumPy / PyTorch",
        lessonNumber: 3,
        objective:
          "Verificar numericamente como a máscara triangular superior impede vazamento de tokens futuros.",
        starterCode: `import numpy as np

def causal_self_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    d_k = Q.shape[-1]
    scores = (Q @ K.T) / np.sqrt(d_k)
    mask = np.triu(np.ones_like(scores), k=1) * -1e9
    weights = np.exp(scores + mask - np.max(scores + mask, axis=-1, keepdims=True))
    weights /= weights.sum(axis=-1, keepdims=True)
    return weights @ V`,
        tasks: [
          {
            id: "task-att-1",
            instruction:
              "Teste matrizes Q, K, V de dimensão (6, 16) e confirme que cada linha dos pesos soma 1.0.",
          },
          {
            id: "task-att-2",
            instruction:
              "Altere o último token da entrada e verifique que as saídas das posições 0..4 permanecem idênticas.",
          },
        ],
        deliverable:
          "Teste unitário comprovando invariância causal das posições anteriores.",
      },
    ],
    questions: [
      {
        id: "q-llm-1",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        difficulty: "Fundamento",
        lessonNumber: 1,
        prompt:
          "Por que textos em português costumam consumir ligeiramente mais tokens do que o equivalente em inglês em vocabulários BPE treinados majoritariamente em corpus anglófono?",
        options: [
          {
            id: "a",
            text: "Porque o algoritmo BPE ignora caracteres Unicode acima de ASCII 127.",
          },
          {
            id: "b",
            text: "Porque radicais e sufixos menos frequentes no corpus de treino sofrem menos fusões e são quebrados em mais subpalavras.",
          },
          {
            id: "c",
            text: "Porque a camada de atenção exige um token extra para cada espaço em branco.",
          },
          {
            id: "d",
            text: "Porque embeddings só aceitam palavras de até 4 caracteres.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A tabela de merges do BPE prioriza pares mais frequentes no corpus de treinamento. Morfemas menos representados sofrem menos fusões, gerando sequências com mais subtokens.",
      },
      {
        id: "q-llm-2",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        difficulty: "Aplicação",
        lessonNumber: 3,
        prompt:
          "Na equação de Scaled Dot-Product Attention, qual é o papel principal da divisão por √d_k antes da softmax?",
        options: [
          {
            id: "a",
            text: "Reduzir o número de parâmetros treináveis das matrizes W_Q e W_K.",
          },
          {
            id: "b",
            text: "Garantir que os vetores Value tenham norma unitária.",
          },
          {
            id: "c",
            text: "Controlar a variância do produto escalar QK^T em alta dimensão, evitando saturação da softmax e desaparecimento do gradiente.",
          },
          {
            id: "d",
            text: "Substituir a necessidade de codificação posicional (Positional Encoding).",
          },
        ],
        correctOptionId: "c",
        explanation:
          "Se componentes de Q e K têm média 0 e variância 1, seu produto escalar possui variância d_k. Dividir por √d_k restaura variância unitária.",
      },
      {
        id: "q-llm-3",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        difficulty: "Desafio",
        lessonNumber: 5,
        prompt:
          "Um sistema médico baseado em LLM precisa decidir quando responder ou encaminhar para revisão humana. Qual estratégia representa melhor calibração e abstenção?",
        options: [
          {
            id: "a",
            text: "Usar temperatura 1.5 para diversificar diagnósticos possíveis.",
          },
          {
            id: "b",
            text: "Avaliar incerteza calibrada em conjunto de validação + exigir evidência recuperada antes de emitir resposta final.",
          },
          {
            id: "c",
            text: "Pedir no prompt para o modelo escrever 'Tenho 100% de certeza' ao final.",
          },
          {
            id: "d",
            text: "Aumentar apenas o limite máximo de tokens gerados.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Verbalização livre de confiança no prompt costuma ser mal calibrada; abstenção confiável exige limiares validados empiricamente e verificação de evidências.",
      },
    ],
    curatedBooks: [
      {
        id: "book-jurafsky-slp3",
        title: "Speech and Language Processing (3rd ed. draft)",
        authors: "Dan Jurafsky & James H. Martin",
        level: "Intermediário",
        whyRead:
          "Referência aberta de Stanford cobrindo BPE, embeddings, Transformers, pré-treino e alinhamento com clareza matemática.",
        focusChapters: "Capítulos 2 (Tokenização), 6 (Embeddings) e 10 (Transformers)",
        isOpenAccess: true,
        url: "https://web.stanford.edu/~jurafsky/slp3/",
      },
      {
        id: "book-udl-prince",
        title: "Understanding Deep Learning",
        authors: "Simon J. D. Prince",
        level: "Aprofundamento",
        whyRead:
          "Excelente tratamento geométrico e visual de Transformers, atenção multi-cabeça e treinamento moderno.",
        focusChapters: "Capítulo 12 — Transformers",
        isOpenAccess: true,
        url: "https://udlbook.github.io/udlbook/",
      },
    ],
    discussions: [
      {
        id: "disc-llm-1",
        subjectSlug: "fundamentos-de-modelos-e-llms",
        title: "Comparativo de fertilidade de tokens em Português vs Inglês nos modelos abertos",
        category: "Debate Conceitual",
        authorName: "Marina Costa",
        authorRole: "Trilha Engenharia de IA",
        createdAtLabel: "há 2 dias",
        prompt:
          "Rodei o Lab de BPE comparando textos jurídicos em PT-BR com artigos em inglês. Vocês notaram diferença grande no custo por janela de contexto?",
        tags: ["tokenização", "bpe", "português"],
        upvotes: 19,
        replies: [
          {
            id: "rep-llm-1",
            authorName: "Rafael Nogueira",
            authorRole: "Monitor voluntário · Computação",
            content:
              "Ótima medição! Vocabulários de 128k+ tokens reduziram bastante essa diferença em PT-BR comparado aos antigos de 32k, mas termos técnicos ainda fragmentam mais.",
            createdAtLabel: "há 1 dia",
          },
        ],
      },
    ],
  },

  "inferencia-e-engenharia-de-contexto": {
    summaryDescription:
      "Domine KV Cache, quantização, saídas estruturadas com schemas rigorosos, orçamento de janela de contexto e avaliação sistemática de prompts em produção.",
    motif: "code-matrices",
    accentDomain: "ia",
    documents: [
      {
        id: "doc-inf-kvcache",
        subjectSlug: "inferencia-e-engenharia-de-contexto",
        title: "Anatomia da Inferência: Prefill, Decode e KV Cache",
        summary:
          "Entenda gargalos de banda de memória (memory-bound vs compute-bound), Time-to-First-Token (TTFT) e cache de prefixo.",
        formatLabel: "Guia de Engenharia",
        readingTimeMinutes: 13,
        lessonNumber: 1,
        sections: [
          {
            heading: "Prefill Paralelo vs. Decodificação Autoregressiva",
            body: "Na fase de prefill todos os tokens do prompt são processados em paralelo (alto uso de FLOPs). Já na geração token a token, reutilizamos as matrizes Key e Value armazenadas no KV Cache para evitar recomputação quadrática.",
            codeOrFormula:
              "Memória_KV ≈ 2 × n_layers × n_kv_heads × d_head × seq_len × bytes_por_param",
            codeLabel: "Dimensionamento de VRAM",
          },
        ],
        keyTakeaways: [
          "Manter instruções fixas no início do prompt maximiza reutilização de Prefix Caching.",
          "Grouped-Query Attention (GQA) reduz drasticamente o consumo de memória do KV Cache.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-inf-structured-eval",
        subjectSlug: "inferencia-e-engenharia-de-contexto",
        title: "Pipeline de Extração Estruturada com Validação Zod e Suite de Eval",
        summary:
          "Construa um extrator tipado e um avaliador determinístico com casos de borda para medir precisão antes de alterar prompts.",
        difficulty: "Intermediário",
        durationMinutes: 45,
        environment: "TypeScript / Python · JSON Schema",
        lessonNumber: 2,
        objective:
          "Garantir conformidade de schema 100% e calcular F1 por campo extraído em um dataset de 15 exemplos.",
        starterCode: `import { z } from "zod";

export const PaperMetadataSchema = z.object({
  titulo: z.string().min(3),
  areaPrincipal: z.enum(["computacao", "matematica", "ia"]),
  conceitosChave: z.array(z.string()).min(1).max(5),
  possuiExperimentoReprodutivel: z.boolean(),
});`,
        tasks: [
          {
            id: "task-inf-1",
            instruction:
              "Posicione o contexto estático e o schema no prefixo imutável e os dados variáveis ao final.",
          },
          {
            id: "task-inf-2",
            instruction:
              "Implemente um runner de avaliação que pontua exatidão por campo e registra regressões.",
          },
        ],
        deliverable:
          "Relatório JSON comparando acurácia e tokens consumidos entre duas variantes de contexto.",
      },
    ],
    questions: [
      {
        id: "q-inf-1",
        subjectSlug: "inferencia-e-engenharia-de-contexto",
        difficulty: "Aplicação",
        prompt:
          "Qual prática de engenharia de contexto permite reduzir simultaneamente latência (TTFT) e custo em chamadas repetidas com documentos longos?",
        options: [
          {
            id: "a",
            text: "Inserir um timestamp dinâmico na primeira linha do system prompt.",
          },
          {
            id: "b",
            text: "Fixar instruções, ferramentas e documento-base no prefixo exato da mensagem, deixando apenas a pergunta variável no sufixo.",
          },
          {
            id: "c",
            text: "Reembaralhar exemplos few-shot a cada requisição.",
          },
          {
            id: "d",
            text: "Desativar KV Cache para liberar largura de banda.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Prefix caching reutiliza os estados KV enquanto os tokens iniciais forem idênticos byte a byte; qualquer mutação no início invalida todo o sufixo.",
      },
    ],
    curatedBooks: [
      {
        id: "book-huyen-ai-eng",
        title: "AI Engineering: Building Applications with Foundation Models",
        authors: "Chip Huyen",
        level: "Intermediário",
        whyRead:
          "Aborda avaliação orientada a dados, latência de inferência, guardrails e arquitetura de aplicações reais.",
        focusChapters: "Capítulos 3 (Evaluation), 5 (Prompt/Context) e 9 (Inference Optimization)",
        isOpenAccess: false,
        url: "https://github.com/chiphuyen/aie-book",
      },
    ],
    discussions: [
      {
        id: "disc-inf-1",
        subjectSlug: "inferencia-e-engenharia-de-contexto",
        title: "Lost-in-the-middle: quando vale comprimir contexto vs enviar tudo?",
        category: "Projeto Prático",
        authorName: "Lucas Andrade",
        authorRole: "Estudante · Computação & IA",
        createdAtLabel: "há 4 dias",
        prompt:
          "Mesmo com janelas grandes, percebi queda de recall quando despejo 40 páginas inteiras. Como vocês estruturam seções relevantes no contexto?",
        tags: ["context-engineering", "kv-cache", "avaliação"],
        upvotes: 14,
        replies: [],
      },
    ],
  },

  "busca-vetorial-e-arquiteturas-rag": {
    summaryDescription:
      "Construa sistemas de recuperação híbrida (BM25 + vetores densos), chunking semântico, índices HNSW, reranking cross-encoder e geração ancorada em fontes verificáveis.",
    motif: "vector-vault",
    accentDomain: "ia",
    documents: [
      {
        id: "doc-rag-hybrid-hnsw",
        subjectSlug: "busca-vetorial-e-arquiteturas-rag",
        title: "Busca Híbrida, Reciprocal Rank Fusion (RRF) e Índices HNSW",
        summary:
          "Por que busca puramente vetorial falha em identificadores exatos e como fundir rankings léxicos e semânticos.",
        formatLabel: "Documento Técnico",
        readingTimeMinutes: 15,
        lessonNumber: 2,
        sections: [
          {
            heading: "Fusão de Rankings com RRF",
            body: "Embeddings densos capturam paráfrases, enquanto BM25 captura códigos de erro, siglas e teoremas específicos. O Reciprocal Rank Fusion combina ambas as listas sem depender de calibração entre escalas de score distintas.",
            codeOrFormula: "RRF_score(d) = ∑_{r ∈ Rankings} 1 / (k + pos_r(d)),  k = 60",
            codeLabel: "Fórmula de Fusão RRF",
          },
        ],
        keyTakeaways: [
          "Meça Recall@K e MRR da recuperação separadamente da qualidade da geração textual.",
          "Rerankers cross-encoder refinam o Top-20 para um Top-5 altamente preciso.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-rag-hybrid-search",
        subjectSlug: "busca-vetorial-e-arquiteturas-rag",
        title: "Construindo um Motor Híbrido BM25 + Similaridade de Cosseno com Citações",
        summary:
          "Indexe apostilas de Matemática e Computação, combine busca léxica e vetorial via RRF e exija citações verificáveis por trecho.",
        difficulty: "Intermediário",
        durationMinutes: 50,
        environment: "Python / PostgreSQL + pgvector",
        lessonNumber: 3,
        objective:
          "Comparar Recall@5 de busca vetorial isolada versus busca híbrida com RRF em consultas com termos técnicos.",
        starterCode: `def reciprocal_rank_fusion(rankings: list[list[str]], k: int = 60) -> list[tuple[str, float]]:
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank_idx, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank_idx)
    return sorted(scores.items(), key=lambda item: item[1], reverse=True)`,
        tasks: [
          {
            id: "task-rag-1",
            instruction:
              "Segmente documentos preservando títulos de seção como metadados de cada chunk.",
          },
          {
            id: "task-rag-2",
            instruction:
              "Aplique `reciprocal_rank_fusion` sobre os rankings BM25 e cosseno e calcule Recall@5.",
          },
        ],
        deliverable:
          "Benchmark com 10 perguntas técnicas mostrando ganho de Recall@5 e verificação de citações.",
      },
    ],
    questions: [
      {
        id: "q-rag-1",
        subjectSlug: "busca-vetorial-e-arquiteturas-rag",
        difficulty: "Fundamento",
        prompt:
          "Qual vantagem principal torna o Reciprocal Rank Fusion (RRF) atrativo para combinar BM25 e similaridade vetorial?",
        options: [
          {
            id: "a",
            text: "Ele re-treina os embeddings em tempo de consulta.",
          },
          {
            id: "b",
            text: "Opera apenas sobre as posições (ranks), evitando incompatibilidade de escala entre scores BM25 ilimitados e cossenos em [-1, 1].",
          },
          {
            id: "c",
            text: "Elimina a necessidade de dividir documentos longos em chunks.",
          },
          {
            id: "d",
            text: "Substitui índices HNSW por busca linear exata.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Scores brutos de BM25 variam conforme tamanho da coleção e raridade dos termos; o RRF usa apenas a ordem relativa de cada documento.",
      },
    ],
    curatedBooks: [
      {
        id: "book-manning-ir",
        title: "Introduction to Information Retrieval",
        authors: "Christopher D. Manning, Prabhakar Raghavan & Hinrich Schütze",
        level: "Intermediário",
        whyRead:
          "Obra clássica gratuita de Stanford sobre índices invertidos, TF-IDF/BM25 e métricas rigorosas de avaliação (Precision, Recall, NDCG).",
        focusChapters: "Capítulos 1, 6 e 8 (Evaluation in Information Retrieval)",
        isOpenAccess: true,
        url: "https://nlp.stanford.edu/IR-book/",
      },
    ],
    discussions: [
      {
        id: "disc-rag-1",
        subjectSlug: "busca-vetorial-e-arquiteturas-rag",
        title: "Estratégias de chunking para textos com demonstrações matemáticas e código",
        category: "Dúvida Técnica",
        authorName: "Beatriz Almeida",
        authorRole: "Trilha Matemática & IA",
        createdAtLabel: "há 3 dias",
        prompt:
          "Cortar por número fixo de caracteres quebrou várias provas e blocos LaTeX no meio. Alguém testou split hierárquico por cabeçalhos Markdown?",
        tags: ["rag", "chunking", "pgvector"],
        upvotes: 22,
        replies: [],
      },
    ],
  },

  "agentes-autonomos-e-orquestracao": {
    summaryDescription:
      "Projete loops de tool-calling determinísticos, máquinas de estados, delegação multi-agente, memória episódica e barreiras de segurança contra prompt injection.",
    motif: "agent-network",
    accentDomain: "ia",
    documents: [
      {
        id: "doc-agents-patterns",
        subjectSlug: "agentes-autonomos-e-orquestracao",
        title: "Workflows Determinísticos vs. Loops Agênticos Abertos",
        summary:
          "Quando usar pipelines encadeados, roteadores, paralelismo map-reduce ou agentes com uso iterativo de ferramentas.",
        formatLabel: "Arquitetura de Sistemas",
        readingTimeMinutes: 12,
        lessonNumber: 1,
        sections: [
          {
            heading: "Princípio da Complexidade Mínima Necessária",
            body: "Sistemas agênticos trocam latência e custo por autonomia em problemas cujo caminho de passos não é conhecido a priori. Sempre imponha orçamento máximo de iterações, schemas estritos nas ferramentas e permissões de menor privilégio.",
            codeOrFormula:
              "while step < MAX_STEPS:\n  action = model.decide(messages, tools)\n  if action.type == 'final': return action.answer\n  obs = execute_sandboxed_tool(action)\n  messages.append(obs)",
            codeLabel: "Loop ReAct Controlado",
          },
        ],
        keyTakeaways: [
          "Prefira workflows explícitos quando o grafo de tarefas é fixo e previsível.",
          "Toda ferramenta com efeito colateral externo deve exigir confirmação ou política de autorização.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-agents-tool-loop",
        subjectSlug: "agentes-autonomos-e-orquestracao",
        title: "Orquestrador de Agente com Ferramentas Tipadas e Orçamento de Passos",
        summary:
          "Implemente um executor com validação de argumentos, tratamento resiliente de erros de ferramenta e proteção contra loops infinitos.",
        difficulty: "Avançado",
        durationMinutes: 55,
        environment: "TypeScript / Python",
        lessonNumber: 3,
        objective:
          "Construir um agente pesquisador capaz de consultar calculadora simbólica e base local respeitando `maxSteps = 6`.",
        starterCode: `export interface ToolCallResult {
  toolName: string;
  ok: boolean;
  output: string;
}

export async function runBoundedAgent(goal: string, maxSteps = 6) {
  for (let step = 1; step <= maxSteps; step += 1) {
    // TODO: executar decisão do modelo, validar args da tool e registrar trace
  }
  throw new Error("Limite de passos excedido com segurança.");
}`,
        tasks: [
          {
            id: "task-ag-1",
            instruction:
              "Retorne erros de validação de argumentos como observação estruturada para o agente corrigir a chamada.",
          },
          {
            id: "task-ag-2",
            instruction:
              "Registre um trace completo (passo, ferramenta, latência, tokens) para auditoria.",
          },
        ],
        deliverable:
          "Executor testado contra 5 tarefas multi-etapa e 2 cenários simulados de falha de ferramenta.",
      },
    ],
    questions: [
      {
        id: "q-ag-1",
        subjectSlug: "agentes-autonomos-e-orquestracao",
        difficulty: "Aplicação",
        prompt:
          "Ao expor ferramentas para um agente que lê conteúdos externos não confiáveis, qual defesa é indispensável contra Indirect Prompt Injection?",
        options: [
          {
            id: "a",
            text: "Confiar em uma instrução textual dizendo para o modelo ignorar comandos maliciosos.",
          },
          {
            id: "b",
            text: "Aplicar controle de acesso determinístico fora do LLM, isolamento de privilégios e confirmação humana em ações sensíveis.",
          },
          {
            id: "c",
            text: "Aumentar a temperatura para dificultar ataques reproduzíveis.",
          },
          {
            id: "d",
            text: "Remover validação de tipos dos parâmetros das ferramentas.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Fronteiras de segurança nunca devem depender exclusivamente do julgamento probabilístico do modelo; políticas determinísticas no host limitam o raio de impacto.",
      },
    ],
    curatedBooks: [
      {
        id: "book-russell-norvig",
        title: "Artificial Intelligence: A Modern Approach (4th ed.)",
        authors: "Stuart Russell & Peter Norvig",
        level: "Aprofundamento",
        whyRead:
          "Conecta agentes modernos baseados em LLMs aos fundamentos clássicos de agentes racionais, busca, planejamento e decisão sob incerteza.",
        focusChapters: "Capítulos 2 (Intelligent Agents) e 11 (Automated Planning)",
        isOpenAccess: false,
        url: "https://aima.cs.berkeley.edu/",
      },
    ],
    discussions: [
      {
        id: "disc-ag-1",
        subjectSlug: "agentes-autonomos-e-orquestracao",
        title: "Subagentes especializados vs agente único com boas ferramentas",
        category: "Debate Conceitual",
        authorName: "Gabriel Ferreira",
        authorRole: "Trilha Engenharia de IA",
        createdAtLabel: "há 1 dia",
        prompt:
          "Quando dividir em múltiplos agentes realmente melhora o resultado (por isolamento de contexto) versus só multiplicar latência e perda de informação?",
        tags: ["agentes", "orquestração", "arquitetura"],
        upvotes: 27,
        replies: [],
      },
    ],
  },

  "algebra-linear-i": {
    summaryDescription:
      "Espaços vetoriais, transformações lineares, autovalores, decomposições matriciais e projeções ortogonais — a espinha dorsal da Computação Gráfica, Otimização e Inteligência Artificial.",
    motif: "manifold-axes",
    accentDomain: "matematica",
    documents: [
      {
        id: "doc-alglin-svd",
        subjectSlug: "algebra-linear-i",
        title: "Interpretação Geométrica de Transformações Lineares, Autovetores e SVD",
        summary:
          "Veja matrizes como deformações do espaço: rotações, cisalhamentos, direções invariantes e aproximação de posto baixo.",
        formatLabel: "Notas de Matemática & IA",
        readingTimeMinutes: 16,
        lessonNumber: 1,
        sections: [
          {
            heading: "Matrizes São Funções Lineares, Não Apenas Tabelas",
            body: "Uma matriz A ∈ ℝ^(m×n) fica completamente determinada pela imagem dos vetores da base canônica: suas colunas são exatamente para onde os eixos coordenados são levados.",
            codeOrFormula: "T(αu + βv) = αT(u) + βT(v)   |   A v = λ v",
            codeLabel: "Linearidade & Autovalores",
          },
          {
            heading: "Conexão Direta com IA (LoRA e PCA)",
            body: "Na adaptação eficiente de LLMs (LoRA), atualizações de peso ΔW ∈ ℝ^(d×k) são fatoradas como B·A com posto r ≪ min(d,k), aplicação direta de álgebra linear de baixo posto.",
            codeOrFormula: "W' = W_0 + B A,   B ∈ ℝ^(d×r), A ∈ ℝ^(r×k)",
            codeLabel: "Fatoração de Posto Baixo",
          },
        ],
        keyTakeaways: [
          "O posto (rank) mede a dimensão real da imagem da transformação.",
          "Bases ortonormais transformam projeções complexas em simples produtos internos.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-alglin-pca-svd",
        subjectSlug: "algebra-linear-i",
        title: "Compressão de Imagens e Redução Dimensional com SVD na Prática",
        summary:
          "Use decomposição em valores singulares para comprimir matrizes mantendo 95% da energia espectral.",
        difficulty: "Iniciante",
        durationMinutes: 35,
        environment: "Python · NumPy",
        lessonNumber: 4,
        objective:
          "Reconstruir uma matriz com apenas os k maiores valores singulares e medir o erro de Frobenius.",
        starterCode: `import numpy as np

def low_rank_approx(A: np.ndarray, k: int) -> np.ndarray:
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    return (U[:, :k] * s[:k]) @ Vt[:k, :]`,
        tasks: [
          {
            id: "task-alg-1",
            instruction:
              "Plote a razão de energia acumulada ∑_{i=1..k} σ_i² / ∑ σ_j² para k = 1..50.",
          },
          {
            id: "task-alg-2",
            instruction:
              "Verifique o teorema de Eckart-Young comparando com aproximações aleatórias de mesmo posto.",
          },
        ],
        deliverable:
          "Notebook demonstrando taxa de compressão vs erro relativo de reconstrução.",
      },
    ],
    questions: [
      {
        id: "q-alglin-1",
        subjectSlug: "algebra-linear-i",
        difficulty: "Fundamento",
        prompt:
          "Seja A uma matriz real 5×5 cujo núcleo (nullspace) possui dimensão 2. Pelo Teorema do Núcleo e da Imagem, qual é o posto (rank) de A?",
        options: [
          { id: "a", text: "2" },
          { id: "b", text: "3" },
          { id: "c", text: "5" },
          { id: "d", text: "0" },
        ],
        correctOptionId: "b",
        explanation:
          "Pelo Teorema do Núcleo e da Imagem, dim(Nuc(A)) + dim(Im(A)) = n. Logo, 2 + posto(A) = 5 ⇒ posto(A) = 3.",
      },
    ],
    curatedBooks: [
      {
        id: "book-axler-ladone",
        title: "Linear Algebra Done Right (4th ed. — Open Access)",
        authors: "Sheldon Axler",
        level: "Aprofundamento",
        whyRead:
          "Edição oficial aberta pela Springer; constrói intuição estrutural sobre operadores lineares sem depender prematuramente de determinantes.",
        focusChapters: "Capítulos 1–3 (Espaços e Mapas Lineares) e 7 (Operadores Autoadjuntos e SVD)",
        isOpenAccess: true,
        url: "https://linear.axler.net/",
      },
      {
        id: "book-mml-deisenroth",
        title: "Mathematics for Machine Learning",
        authors: "Marc Peter Deisenroth, A. Aldo Faisal & Cheng Soon Ong",
        level: "Intermediário",
        whyRead:
          "Ponte ideal unindo Matemática, Computação e IA com foco em álgebra linear matricial, decomposições e cálculo vetorial.",
        focusChapters: "Capítulos 2, 3 e 4",
        isOpenAccess: true,
        url: "https://mml-book.github.io/",
      },
    ],
    discussions: [
      {
        id: "disc-alglin-1",
        subjectSlug: "algebra-linear-i",
        title: "Trilha Integrada: estudar Álgebra Linear pensando em Provas ou Aplicações em IA?",
        category: "Grupo de Estudo",
        authorName: "Helena Martins",
        authorRole: "Trilhas Matemática + IA",
        createdAtLabel: "há 5 dias",
        prompt:
          "Estou combinando as aulas teóricas de espaços vetoriais com implementação em NumPy. Quais exercícios ajudaram vocês a visualizar mudança de base?",
        tags: ["álgebra-linear", "svd", "matemática-ia"],
        upvotes: 31,
        replies: [],
      },
    ],
  },

  "estruturas-de-dados": {
    summaryDescription:
      "Projete e analise listas, pilhas, filas, árvores balanceadas, heaps e tabelas hash entendendo custo assintótico, localidade de cache e trade-offs de memória.",
    motif: "syntax-tree",
    accentDomain: "computacao",
    documents: [
      {
        id: "doc-ed-complexity-cache",
        subjectSlug: "estruturas-de-dados",
        title: "Complexidade Amortizada e Localidade de Cache em Estruturas Modernas",
        summary:
          "Por que vetores contíguos frequentemente superam listas encadeadas na prática mesmo quando a análise assintótica parece favorável.",
        formatLabel: "Guia de Computação",
        readingTimeMinutes: 12,
        lessonNumber: 1,
        sections: [
          {
            heading: "Análise Amortizada de Arrays Dinâmicos",
            body: "Dobrar a capacidade de um vetor quando cheio custa O(n) ocasionalmente, mas distribuído por n inserções resulta em custo amortizado O(1) com excelente localidade espacial na hierarquia de cache L1/L2.",
            codeOrFormula: "∑_{i=0}^{⌊log2 n⌋} 2^i < 2n  ⇒  Custo médio por push = O(1)",
            codeLabel: "Soma Geométrica de Realocações",
          },
        ],
        keyTakeaways: [
          "Ponteiros espalhados na heap causam cache misses caros em CPUs modernas.",
          "Tabelas hash exigem boas funções de dispersão e controle de fator de carga α = n/m.",
        ],
      },
    ],
    labs: [
      {
        id: "lab-ed-lru-cache",
        subjectSlug: "estruturas-de-dados",
        title: "Construindo um Cache LRU O(1) com Hash Map + Lista Duplamente Encadeada",
        summary:
          "Combine acesso direto por chave e reordenação em tempo constante para implementar política Least Recently Used.",
        difficulty: "Intermediário",
        durationMinutes: 45,
        environment: "Python / C / TypeScript",
        lessonNumber: 4,
        objective:
          "Garantir complexidade O(1) estrita em `get(key)` e `put(key, value)` sob capacidade fixa.",
        starterCode: `class Node:
    def __init__(self, key: str, value: int):
        self.key = key
        self.value = value
        self.prev: "Node | None" = None
        self.next: "Node | None" = None`,
        tasks: [
          {
            id: "task-ed-1",
            instruction:
              "Use nós sentinelas `head` e `tail` para eliminar ramificações de ponteiro nulo ao remover/inserir.",
          },
          {
            id: "task-ed-2",
            instruction:
              "Escreva um teste de estresse com 10.000 operações verificando a ordem exata de evicção.",
          },
        ],
        deliverable:
          "Implementação de `LRUCache` passando casos de borda de capacidade 1 e atualização de chaves existentes.",
      },
    ],
    questions: [
      {
        id: "q-ed-1",
        subjectSlug: "estruturas-de-dados",
        difficulty: "Fundamento",
        prompt:
          "Qual estrutura garante simultaneamente consulta do menor elemento em O(1) e remoção desse menor elemento em O(log n)?",
        options: [
          { id: "a", text: "Vetor não ordenado" },
          { id: "b", text: "Min-Heap binária" },
          { id: "c", text: "Pilha (LIFO) simples" },
          { id: "d", text: "Tabela Hash com encadeamento" },
        ],
        correctOptionId: "b",
        explanation:
          "Em uma Min-Heap, a raiz sempre contém o menor elemento (consulta O(1)) e `extractMin` restaura a propriedade de heap em altura O(log n).",
      },
    ],
    curatedBooks: [
      {
        id: "book-ods-morin",
        title: "Open Data Structures",
        authors: "Pat Morin",
        level: "Intermediário",
        whyRead:
          "Livro totalmente aberto e conciso cobrindo arrays, listas, skiplists, hashing, árvores binárias, heaps e grafos.",
        focusChapters: "Capítulos 2, 5 (Hash Tables), 6–10 (Árvores e Heaps)",
        isOpenAccess: true,
        url: "https://opendatastructures.org/",
      },
    ],
    discussions: [
      {
        id: "disc-ed-1",
        subjectSlug: "estruturas-de-dados",
        title: "Implementar estruturas em C vs Python para realmente entender ponteiros e memória",
        category: "Debate Conceitual",
        authorName: "Pedro Henrique",
        authorRole: "Trilha Ciência da Computação",
        createdAtLabel: "há 6 dias",
        prompt:
          "Quem fez em Python sentiu falta de gerenciar alocação manual ou vale implementar as principais árvores nas duas linguagens?",
        tags: ["estruturas-de-dados", "memória", "algoritmos"],
        upvotes: 25,
        replies: [],
      },
    ],
  },
};

const inferDomainFromSubject = (
  subject: Pick<Subject, "slug" | "name" | "category" | "tracks">,
): "computacao" | "matematica" | "ia" => {
  const normalized = `${subject.slug} ${subject.name} ${subject.category ?? ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (
    normalized.includes("inteligencia artificial") ||
    normalized.includes("deep learning") ||
    normalized.includes("llm") ||
    normalized.includes("rag") ||
    normalized.includes("agentes") ||
    normalized.includes("inferencia") ||
    subject.tracks.some((t) => t.course.slug === "inteligencia-artificial") &&
      !subject.tracks.some(
        (t) =>
          t.course.slug === "matematica" ||
          t.course.slug === "ciencia-da-computacao",
      )
  ) {
    return "ia";
  }

  if (
    subject.category?.toLowerCase().includes("matem") ||
    normalized.includes("calculo") ||
    normalized.includes("algebra") ||
    normalized.includes("geometria") ||
    normalized.includes("probabilidade") ||
    normalized.includes("estatistica") ||
    normalized.includes("topologia") ||
    normalized.includes("equacoes") ||
    normalized.includes("aneis") ||
    normalized.includes("corpos") ||
    normalized.includes("conjuntos") ||
    normalized.includes("analise")
  ) {
    return "matematica";
  }

  return "computacao";
};

const buildFallbackBooks = (
  subject: Pick<Subject, "slug" | "name" | "books">,
  domain: "computacao" | "matematica" | "ia",
): CuratedBookRecommendation[] => {
  const fromDb: CuratedBookRecommendation[] = subject.books.map(
    (book: SubjectBook, index) => ({
      id: `db-book-${book.id}`,
      title: book.name,
      authors: "Curadoria Universidade Brasileira Livre",
      level: index === 0 ? "Introdutório" : "Aprofundamento",
      whyRead: `Bibliografia selecionada pela comunidade aberta da UBL para acompanhar os tópicos centrais de ${subject.name}.`,
      focusChapters: "Guia completo de leituras e capítulos recomendados por unidade",
      isOpenAccess: true,
      url: book.url,
    }),
  );

  if (fromDb.length > 0) {
    return fromDb;
  }

  if (domain === "matematica") {
    return [
      {
        id: `fallback-book-${subject.slug}`,
        title: `Cadernos Abertos e Referências Clássicas — ${subject.name}`,
        authors: "Acervo Aberto de Matemática Universitária (IMPA / OBMEP / MIT OCW)",
        level: "Intermediário",
        whyRead: `Reúne demonstrações rigorosas, listas graduadas de problemas e intuição geométrica para consolidar ${subject.name}.`,
        focusChapters: "Definições fundamentais, teoremas estruturais e listas resolvidas",
        isOpenAccess: true,
        url: "https://github.com/Universidade-Livre/matematica",
      },
    ];
  }

  return [
    {
      id: `fallback-book-${subject.slug}`,
      title: `Bibliografia Aberta — ${subject.name}`,
      authors: "Curadoria Universidade Brasileira Livre",
      level: "Intermediário",
      whyRead: `Referências técnicas selecionadas para aprofundar teoria e implementação prática em ${subject.name}.`,
      focusChapters: "Fundamentos conceituais, estudos de caso e exercícios",
      isOpenAccess: true,
      url: "https://github.com/Universidade-Livre/ciencia-da-computacao",
    },
  ];
};

const buildSynthesizedBundle = (subject: Subject): SubjectResourceBundle => {
  const domain = inferDomainFromSubject(subject);
  const motif = pickMotifForSlug(subject.slug);
  const prereqNames =
    subject.prerequisites.length > 0
      ? subject.prerequisites.map((p) => p.name).join(", ")
      : "base introdutória aberta";

  const domainContext =
    domain === "matematica"
      ? "rigor conceitual, intuição geométrica e demonstrações estruturadas"
      : domain === "ia"
        ? "modelagem matemática, experimentação reprodutível e sistemas inteligentes"
        : "arquitetura, algoritmos eficientes e construção prática de software";

  const summaryDescription =
    subject.description?.trim() ||
    `Explore ${subject.name} combinando aulas, notas técnicas em texto, laboratório guiado e questões de fixação com foco em ${domainContext}.`;

  const documents: SubjectDocument[] = [
    {
      id: `doc-${subject.slug}-guia`,
      subjectSlug: subject.slug,
      title: `Guia de Estudo e Conceitos-Chave: ${subject.name}`,
      summary: `Síntese estruturada dos fundamentos de ${subject.name}, conectando pré-requisitos (${prereqNames}) às aplicações práticas da trilha.`,
      formatLabel: "Documento em Texto",
      readingTimeMinutes: 10,
      lessonNumber: 1,
      sections: [
        {
          heading: "Visão Estrutural do Módulo",
          body: `Para dominar ${subject.name} sem depender passivamente apenas de vídeos, alterne entre leitura ativa das definições formais, reconstrução dos exemplos no caderno e resolução de problemas antes de avançar para os tópicos finais.`,
        },
        {
          heading: "Conexão Interdisciplinar (Computação · Matemática · IA)",
          body:
            domain === "matematica"
              ? `Os resultados estudados em ${subject.name} sustentam desde provas formais até algoritmos numéricos, otimização e modelagem probabilística em Inteligência Artificial.`
              : `Os princípios de ${subject.name} aparecem diretamente no projeto de sistemas confiáveis, análise de desempenho e infraestrutura moderna de dados e IA.`,
          codeOrFormula:
            domain === "matematica"
              ? "Definição → Intuição Geométrica → Lema Auxiliar → Demonstração → Contraexemplo"
              : "Especificação → Invariante → Implementação → Teste de Borda → Análise de Custo",
          codeLabel: "Protocolo de Estudo Ativo UBL",
        },
      ],
      keyTakeaways: [
        `Reescreva as definições centrais de ${subject.name} com suas próprias palavras após o primeiro bloco.`,
        "Teste limites das hipóteses procurando contraexemplos ou entradas extremas.",
        `Use o laboratório prático e as questões abaixo para validar retenção real (${subject.lessons} aulas mapeadas).`,
      ],
    },
  ];

  const labs: SubjectLab[] = [
    {
      id: `lab-${subject.slug}-pratica`,
      subjectSlug: subject.slug,
      title:
        domain === "matematica"
          ? `Oficina de Resolução & Verificação Computacional: ${subject.name}`
          : `Laboratório Prático Guiado: ${subject.name}`,
      summary:
        domain === "matematica"
          ? `Construa exemplos concretos, verifique propriedades simbolicamente em Python e redija uma solução comentada dos conceitos nucleares de ${subject.name}.`
          : `Implemente um protótipo enxuto aplicando os conceitos centrais de ${subject.name}, valide invariantes e meça comportamento em casos de borda.`,
      difficulty: subject.prerequisites.length >= 2 ? "Avançado" : "Intermediário",
      durationMinutes: 40,
      environment:
        domain === "matematica"
          ? "Caderno de Provas + Python (SymPy / NumPy)"
          : "Python / Terminal · Ambiente Local",
      lessonNumber: Math.min(2, Math.max(1, subject.lessons)),
      objective: `Consolidar ${subject.name} transformando teoria em artefato verificável e testado.`,
      starterCode:
        domain === "matematica"
          ? `# Verificação computacional de exemplos para ${subject.name}\nimport numpy as np\n\ndef verificar_propriedade(amostras: int = 100) -> bool:\n    # Construa casos concretos e cheque invariantes do teorema estudado\n    return amostras > 0\n\nassert verificar_propriedade(), "Invariante violado!"`
          : `# Laboratório prático — ${subject.name}\ndef executar_experimento(entrada: list[int]) -> dict[str, int]:\n    # Implemente o núcleo conceitual estudado no módulo\n    return {"tamanho": len(entrada), "processados": len(entrada)}\n\nif __name__ == "__main__":\n    print(executar_experimento([1, 2, 3, 5, 8]))`,
      tasks: [
        {
          id: `task-${subject.slug}-1`,
          instruction: `Identifique as definições ou invariantes principais das primeiras aulas de ${subject.name} e traduza-as em casos de teste explícitos.`,
          hint: "Comece pelo menor caso não-trivial antes de generalizar.",
        },
        {
          id: `task-${subject.slug}-2`,
          instruction:
            "Construa pelo menos um caso-limite (entrada vazia, matriz singular, grafo desconexo ou hipótese violada) e documente o comportamento.",
        },
        {
          id: `task-${subject.slug}-3`,
          instruction:
            "Compare seu resultado com a bibliografia recomendada e compartilhe dúvidas ou descobertas na aba Comunidade.",
        },
      ],
      deliverable: `Repositório ou nota técnica reproduzível resolvendo o desafio central de ${subject.name}.`,
    },
  ];

  const questions: SubjectQuestion[] = [
    {
      id: `q-${subject.slug}-1`,
      subjectSlug: subject.slug,
      difficulty: "Fundamento",
      lessonNumber: 1,
      prompt: `Ao iniciar o estudo ativo de ${subject.name}, qual abordagem garante compreensão profunda em vez de familiaridade superficial com as aulas?`,
      options: [
        {
          id: "a",
          text: "Assistir a todas as aulas seguidas em velocidade 2x sem pausar para resolver exemplos.",
        },
        {
          id: "b",
          text: "Alternar exposição conceitual com reconstrução ativa de provas/código e validação de casos-limite sem consultar a resposta imediatamente.",
        },
        {
          id: "c",
          text: "Memorizar nomenclaturas isoladas ignorando pré-requisitos e invariantes.",
        },
        {
          id: "d",
          text: "Pular exercícios introdutórios porque parecem simples à primeira vista.",
        },
      ],
      correctOptionId: "b",
      explanation:
        "A recuperação ativa (active recall) e o teste deliberado de casos-limite revelam lacunas reais de entendimento que a visualização passiva oculta.",
    },
    {
      id: `q-${subject.slug}-2`,
      subjectSlug: subject.slug,
      difficulty: "Aplicação",
      lessonNumber: Math.min(3, Math.max(1, subject.lessons)),
      prompt:
        subject.prerequisites.length > 0
          ? `${subject.name} apoia-se em conceitos recomendados como ${prereqNames}. Quando surge dificuldade em uma passagem intermediária, qual diagnóstico técnico é mais eficaz?`
          : `Durante a prática de ${subject.name} (módulo de entrada livre), qual estratégia acelera a depuração de um erro conceitual?`,
      options: [
        {
          id: "a",
          text: "Reduzir o problema à menor instância concreta possível, verificar cada hipótese passo a passo e checar qual propriedade base falhou.",
        },
        {
          id: "b",
          text: "Trocar imediatamente de bibliografia a cada parágrafo denso.",
        },
        {
          id: "c",
          text: "Decorar a fórmula final sem inspecionar as condições de validade.",
        },
        {
          id: "d",
          text: "Assumir que casos extremos não ocorrem em aplicações reais.",
        },
      ],
      correctOptionId: "a",
      explanation:
        "Isolar um exemplo mínimo reproduzível permite localizar exatamente qual definição, pré-requisito ou invariante deixou de valer.",
    },
  ];

  const discussions: CommunityDebateThread[] = [
    {
      id: `disc-${subject.slug}-1`,
      subjectSlug: subject.slug,
      title: `Roteiro de estudo e melhores exercícios práticos em ${subject.name}`,
      category: "Grupo de Estudo",
      authorName: "Comunidade UBL",
      authorRole: `Trilha ${subject.category ?? "Aberta"}`,
      createdAtLabel: "Tópico fixado",
      prompt: `Quais capítulos da bibliografia, listas de problemas ou projetos curtos mais ajudaram você a destravar ${subject.name}? Compartilhe suas notas e soluções!`,
      tags: [
        subject.slug.slice(0, 24),
        domain === "matematica"
          ? "matemática"
          : domain === "ia"
            ? "ia"
            : "computação",
        "estudo-ativo",
      ],
      upvotes: 12,
      replies: [
        {
          id: `rep-${subject.slug}-1`,
          authorName: " Mentoria Aberta UBL",
          authorRole: "Colaborador",
          content: `Dica: resolva o Lab guiado deste módulo logo após as duas primeiras unidades e compare com o capítulo inicial da bibliografia recomendada.`,
          createdAtLabel: "há 3 dias",
        },
      ],
    },
  ];

  return {
    subjectSlug: subject.slug,
    summaryDescription,
    motif,
    accentDomain: domain,
    documents,
    labs,
    questions,
    curatedBooks: buildFallbackBooks(subject, domain),
    discussions,
  };
};

export const getSubjectResourceBundle = (
  subject: Subject,
): SubjectResourceBundle => {
  const curated = CURATED_SUBJECT_BUNDLES[subject.slug];
  if (!curated) {
    return buildSynthesizedBundle(subject);
  }

  const dbBookUrls = new Set(curated.curatedBooks.map((b) => b.url));
  const mergedBooks: CuratedBookRecommendation[] = [
    ...curated.curatedBooks,
    ...subject.books
      .filter((b) => !dbBookUrls.has(b.url))
      .map((b) => ({
        id: `db-book-${b.id}`,
        title: b.name,
        authors: "Acervo Aberto UBL",
        level: "Intermediário" as const,
        whyRead: `Lista complementar de referências abertas da UBL para ${subject.name}.`,
        focusChapters: "Bibliografia complementar completa",
        isOpenAccess: true,
        url: b.url,
      })),
  ];

  return {
    subjectSlug: subject.slug,
    ...curated,
    summaryDescription:
      subject.description?.trim() || curated.summaryDescription,
    curatedBooks: mergedBooks,
  };
};

export interface LessonFormatDescriptor {
  tags: string[];
  hasLab: boolean;
  hasDocument: boolean;
  hasQuestions: boolean;
}

export const getLessonFormatDescriptor = (
  bundle: SubjectResourceBundle,
  lessonNumber: number,
  totalLessons: number,
): LessonFormatDescriptor => {
  const hasDocument = bundle.documents.some(
    (doc) => doc.lessonNumber === lessonNumber || (lessonNumber === 1 && !doc.lessonNumber),
  );
  const hasLab = bundle.labs.some(
    (lab) =>
      lab.lessonNumber === lessonNumber ||
      (lessonNumber === totalLessons && bundle.labs.length > 0 && totalLessons <= 6),
  );
  const hasQuestions = bundle.questions.some(
    (q) => q.lessonNumber === lessonNumber,
  );

  const tags: string[] = [hasLab ? "Vídeo e lab" : "Vídeo"];
  if (hasDocument) {
    tags.push("Documento");
  }
  if (hasQuestions) {
    tags.push("Questões");
  }
  if (!hasDocument && !hasQuestions) {
    tags.push("Estudo dirigido");
  }

  return {
    tags,
    hasLab,
    hasDocument,
    hasQuestions,
  };
};

export interface CourseAggregatedResources {
  subjects: Subject[];
  bundlesBySlug: Map<string, SubjectResourceBundle>;
  allLabs: Array<{ subject: Subject; lab: SubjectLab }>;
  allQuestions: Array<{ subject: Subject; question: SubjectQuestion }>;
  allDocuments: Array<{ subject: Subject; document: SubjectDocument }>;
  allBooks: Array<{ subject: Subject; book: CuratedBookRecommendation }>;
  allDiscussions: Array<{ subject: Subject; thread: CommunityDebateThread }>;
}

export const aggregateCourseResources = (
  course: Course,
): CourseAggregatedResources => {
  const seenSubjectIds = new Set<string>();
  const subjects: Subject[] = [];
  const bundlesBySlug = new Map<string, SubjectResourceBundle>();

  const allLabs: Array<{ subject: Subject; lab: SubjectLab }> = [];
  const allQuestions: Array<{ subject: Subject; question: SubjectQuestion }> = [];
  const allDocuments: Array<{ subject: Subject; document: SubjectDocument }> = [];
  const allBooks: Array<{ subject: Subject; book: CuratedBookRecommendation }> = [];
  const allDiscussions: Array<{
    subject: Subject;
    thread: CommunityDebateThread;
  }> = [];

  for (const semester of course.semesters) {
    for (const subject of semester.subjects) {
      if (seenSubjectIds.has(subject.id)) {
        continue;
      }
      seenSubjectIds.add(subject.id);
      subjects.push(subject);

      const bundle = getSubjectResourceBundle(subject);
      bundlesBySlug.set(subject.slug, bundle);

      for (const lab of bundle.labs) {
        allLabs.push({ subject, lab });
      }
      for (const question of bundle.questions) {
        allQuestions.push({ subject, question });
      }
      for (const document of bundle.documents) {
        allDocuments.push({ subject, document });
      }
      for (const book of bundle.curatedBooks) {
        allBooks.push({ subject, book });
      }
      for (const thread of bundle.discussions) {
        allDiscussions.push({ subject, thread });
      }
    }
  }

  return {
    subjects,
    bundlesBySlug,
    allLabs,
    allQuestions,
    allDocuments,
    allBooks,
    allDiscussions,
  };
};
