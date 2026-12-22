import type { Course } from "@/types/course.interface";

export const courseAI: Course = {
  slug: "inteligencia-artificial",
  name: "Inteligência Artificial",
  alternativeName: "Engenharia de IA",
  semesters: [
    {
      number: 1,
      subjects: [
        {
          number: 1,
          name: "Introdução à Ciência da Computação com Python I",
          url: "https://youtube.com/playlist?list=PLcoJJSvnDgcKpOi_UeneTNTIVOigRQwcn",
          prerequisites: [],
          books: [],
        },
        {
          number: 2,
          name: "Geometria Analítica",
          url: "https://www.youtube.com/watch?v=ijkDjQT7UPM&list=PL82Svt6JAgOH3M6TCELx8oegTVCriUg3L",
          prerequisites: [],
          books: [],
        },
        {
          number: 3,
          name: "Cálculo I",
          url: "https://www.youtube.com/watch?v=WgHUHPlJETs&list=PLAudUnJeNg4tr-aiNyYCXE46L3qEZ2Nzx",
          prerequisites: ["Geometria Analítica"],
          books: [],
        },
        {
          number: 4,
          name: "Álgebra Linear I",
          url: "https://www.youtube.com/playlist?list=PLIEzh1OveCVczEZAjhVIVd7Qs-X8ILgnI",
          prerequisites: ["Geometria Analítica"],
          books: [],
        },
      ],
    },
    {
      number: 2,
      subjects: [
        {
          number: 1,
          name: "Estruturas de Dados",
          url: "https://www.youtube.com/watch?v=0hT3EKGhbpI&list=PLndfcZyvAqbofQl2kLLdeWWjCcPlOPnrW",
          prerequisites: ["Introdução à Ciência da Computação com Python I"],
          books: [],
        },
        {
          number: 2,
          name: "Probabilidade e Estatística",
          url: "https://www.youtube.com/watch?v=snXf8YT7L3U&list=PLrOyM49ctTx8HWnxWRBtKrfcuf7ew_3nm",
          prerequisites: ["Cálculo I"],
          books: [],
        },
        {
          number: 3,
          name: "Cálculo II",
          url: "https://www.youtube.com/watch?v=lQdzRBRL9Tw&list=PLAudUnJeNg4sd0TEJ9EG6hr-3d3jqrddN",
          prerequisites: ["Cálculo I"],
          books: [],
        },
        {
          number: 4,
          name: "Métodos Numéricos I",
          url: "https://www.youtube.com/watch?v=a6nNQ6qKgiY&list=PLI9WiBCz67cPTTRER4CrsN0wpRN-NmjGA",
          prerequisites: ["Introdução à Ciência da Computação com Python I"],
          books: [],
        },
      ],
    },
    {
      number: 3,
      subjects: [
        {
          number: 1,
          name: "Programação Matemática",
          url: "https://www.youtube.com/watch?v=8rrgnFCL9LM&list=PL2peXovwG2kuqXC6sECjFSiG-MT1yXMQ-",
          prerequisites: ["Álgebra Linear I"],
          books: [],
        },
        {
          number: 2,
          name: "Inteligência Artificial",
          url: "https://www.youtube.com/watch?v=-T3zDFxngf4&list=PLeejGOroKw_txh7j7S3etF5eudI2WvMx0",
          prerequisites: ["Estruturas de Dados", "Probabilidade e Estatística"],
          books: [],
        },
        {
          number: 3,
          name: "Deep Learning",
          url: "https://www.youtube.com/watch?v=0VD_2t6EdS4&list=PL9At2PVRU0ZqVArhU9QMyI3jSe113_m2-",
          prerequisites: ["Inteligência Artificial", "Álgebra Linear I"],
          books: [],
        },
        {
          number: 4,
          name: "Fundamentos de Modelos e LLMs",
          url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi",
          prerequisites: ["Deep Learning"],
          books: [
            {
              name: "Speech and Language Processing (Jurafsky & Martin)",
              url: "https://web.stanford.edu/~jurafsky/slp3/",
            },
          ],
        },
      ],
    },
    {
      number: 4,
      subjects: [
        {
          number: 1,
          name: "Inferência e Engenharia de Contexto",
          url: "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ",
          prerequisites: ["Fundamentos de Modelos e LLMs"],
          books: [
            {
              name: "AI Engineering Resources (Chip Huyen)",
              url: "https://github.com/chiphuyen/aie-book",
            },
          ],
        },
        {
          number: 2,
          name: "Busca Vetorial e Arquiteturas RAG",
          url: "https://www.youtube.com/playlist?list=PLoROMvodv4rOSH4v6133s9LFPRHjEmbmJ",
          prerequisites: ["Fundamentos de Modelos e LLMs"],
          books: [
            {
              name: "Introduction to Information Retrieval (Stanford)",
              url: "https://nlp.stanford.edu/IR-book/",
            },
          ],
        },
        {
          number: 3,
          name: "Agentes Autônomos e Orquestração",
          url: "https://www.youtube.com/playlist?list=PLoROMvodv4rOca_Ovz1DvdtWuz8BfSWL2",
          prerequisites: [
            "Inferência e Engenharia de Contexto",
            "Busca Vetorial e Arquiteturas RAG",
          ],
          books: [
            {
              name: "Artificial Intelligence: A Modern Approach",
              url: "https://aima.cs.berkeley.edu/",
            },
          ],
        },
      ],
    },
  ],
};

export default courseAI;
