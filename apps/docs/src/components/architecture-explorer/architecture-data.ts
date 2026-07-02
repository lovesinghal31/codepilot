import {
  GitBranch,
  FolderGit2,
  FileCode2,
  Layers,
  Brain,
  Database,
  Search,
  Bot,
  MessageSquareText,
} from 'lucide-react';
import type { ArchitectureStep } from './types';

export const architectureSteps: ArchitectureStep[] = [
  {
    id: 'github-repo',
    title: 'GitHub Repository',
    description:
      'Connects to any public or private GitHub repository via the GitHub App.',
    icon: GitBranch,
    technologies: ['GitHub App', 'OAuth', 'REST API'],
    color: 'hsl(220, 13%, 46%)',
    details: {
      purpose:
        'Entry point for the entire pipeline. Users authenticate with GitHub, install the CodePilot GitHub App, and select repositories for analysis.',
      internalProcess:
        'The GitHub App provides secure access to repository contents using installation tokens. OAuth handles user authentication while the App handles repository-level permissions.',
      input: 'GitHub repository URL',
      output: 'Repository metadata + installation token',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        { label: 'How It Works', href: '/docs/architecture/how-it-works' },
        { label: 'Quick Start', href: '/docs/getting-started/quick-start' },
      ],
    },
  },
  {
    id: 'repo-clone',
    title: 'Repository Clone',
    description:
      'Clones the GitHub repository into an isolated workspace.',
    icon: FolderGit2,
    technologies: ['Git', 'simple-git', 'BullMQ'],
    color: 'hsl(217, 91%, 60%)',
    details: {
      purpose:
        'Creates a local copy of the repository so files can be parsed and analyzed without repeated API calls to GitHub.',
      internalProcess:
        'A BullMQ worker picks up the INGEST job and uses simple-git to clone the repository with the installation token. The clone is stored in a temporary workspace directory.',
      input: 'Repository metadata + GitHub installation token',
      output: 'Local repository clone on disk',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        {
          label: 'Repository Ingestion',
          href: '/docs/architecture/repository-ingestion',
        },
        { label: 'Queue System', href: '/docs/workers/queues' },
      ],
    },
  },
  {
    id: 'file-parser',
    title: 'File Parser',
    description:
      'Analyzes source files using AST parsing and language-aware extraction.',
    icon: FileCode2,
    technologies: ['ts-morph', 'AST', 'TypeScript'],
    color: 'hsl(192, 91%, 50%)',
    details: {
      purpose:
        'Extracts structured, semantic information from source code rather than treating files as plain text. This enables intelligent chunking.',
      internalProcess:
        'TypeScript and JavaScript files are parsed using ts-morph for AST analysis, extracting functions, classes, interfaces, hooks, and exports. Other file types use a line-based fallback parser.',
      input: 'Raw source files from cloned repository',
      output: 'Structured code elements with metadata (type, name, location)',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        { label: 'File Parsing', href: '/docs/architecture/file-parsing' },
        {
          label: 'Chunking Strategy',
          href: '/docs/architecture/chunking-strategy',
        },
      ],
    },
  },
  {
    id: 'chunking-engine',
    title: 'Chunking Engine',
    description:
      'Splits parsed code into semantic, overlapping chunks optimized for embedding.',
    icon: Layers,
    technologies: ['AST Chunker', 'Overlap', 'Worker'],
    color: 'hsl(172, 66%, 50%)',
    details: {
      purpose:
        'Creates right-sized code segments that preserve semantic meaning. Each chunk should represent a complete, understandable unit of code.',
      internalProcess:
        'The AST-aware chunker splits code at natural boundaries — function declarations, class methods, component definitions. A fallback line-based chunker handles non-AST files with configurable overlap windows to maintain context.',
      input: 'Structured code elements from the parser',
      output: 'Semantic code chunks with context overlap',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        {
          label: 'Chunking Strategy',
          href: '/docs/architecture/chunking-strategy',
        },
        { label: 'Embeddings', href: '/docs/architecture/embeddings' },
      ],
    },
  },
  {
    id: 'embedding-generator',
    title: 'Embedding Generator',
    description:
      'Creates dense 768-dimensional vector representations of every code chunk.',
    icon: Brain,
    technologies: ['Ollama', 'nomic-embed-text', 'BullMQ'],
    color: 'hsl(250, 64%, 61%)',
    details: {
      purpose:
        'Transforms code text into numerical vectors that capture semantic meaning. Similar code produces similar vectors, enabling semantic search.',
      internalProcess:
        'Each code chunk is sent to Ollama running the nomic-embed-text model. The model returns a 768-dimensional float vector. Chunks are batched for efficiency and processed by a BullMQ worker.',
      input: 'Semantic code chunks',
      output: '768-dimensional embedding vectors',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        { label: 'Embeddings', href: '/docs/architecture/embeddings' },
        {
          label: 'Vector Database',
          href: '/docs/architecture/vector-database',
        },
      ],
    },
  },
  {
    id: 'vector-db',
    title: 'PostgreSQL + pgvector',
    description:
      'Stores embeddings with HNSW indexing for fast approximate nearest neighbor search.',
    icon: Database,
    technologies: ['PostgreSQL', 'pgvector', 'Prisma', 'HNSW'],
    color: 'hsl(221, 83%, 53%)',
    details: {
      purpose:
        'Persists all embedding vectors alongside their source code metadata. The HNSW index enables sub-millisecond similarity searches across thousands of vectors.',
      internalProcess:
        'Vectors are inserted into PostgreSQL using Prisma ORM with the pgvector extension. An HNSW (Hierarchical Navigable Small World) index is built on the vector column for efficient cosine similarity search.',
      input: '768-dimensional embedding vectors + chunk metadata',
      output: 'Indexed vector storage ready for similarity queries',
      usedIn: 'Repository Ingestion',
      docsLinks: [
        {
          label: 'Vector Database',
          href: '/docs/architecture/vector-database',
        },
        {
          label: 'Repository Ingestion',
          href: '/docs/architecture/repository-ingestion',
        },
      ],
    },
  },
  {
    id: 'semantic-retriever',
    title: 'Semantic Retriever',
    description:
      'Finds the most relevant code chunks for a user query using cosine similarity.',
    icon: Search,
    technologies: ['pgvector', 'Cosine Similarity', 'Top-K'],
    color: 'hsl(280, 67%, 55%)',
    details: {
      purpose:
        'Bridges the gap between a user question and relevant source code. Retrieves the most semantically similar code chunks to build context for the LLM.',
      internalProcess:
        'The user query is embedded using the same nomic-embed-text model. pgvector performs a cosine similarity search against all stored vectors. The top-k most similar chunks (typically 5–10) are retrieved with their source code and metadata.',
      input: 'User query (natural language question)',
      output: 'Top-k most relevant code chunks with similarity scores',
      usedIn: 'AI Chat / Retrieval',
      docsLinks: [
        { label: 'Repository Chat', href: '/docs/ai-pipeline/repository-chat' },
        {
          label: 'Vector Database',
          href: '/docs/architecture/vector-database',
        },
      ],
    },
  },
  {
    id: 'llm-ollama',
    title: 'LLM (Ollama)',
    description:
      'Generates context-aware answers grounded in retrieved source code.',
    icon: Bot,
    technologies: ['Ollama', 'qwen2.5-coder', 'Streaming'],
    color: 'hsl(330, 65%, 55%)',
    details: {
      purpose:
        'Produces human-readable, context-aware answers by combining the user question with relevant code context. This is the "Generation" step in RAG.',
      internalProcess:
        'Retrieved code chunks and the original user query are composed into a structured prompt. The prompt is sent to Ollama running qwen2.5-coder:3b. The response is streamed back to the frontend in real time.',
      input: 'User query + retrieved code chunks (context)',
      output: 'AI-generated answer with code references',
      usedIn: 'AI Chat / Retrieval',
      docsLinks: [
        { label: 'Repository Chat', href: '/docs/ai-pipeline/repository-chat' },
        { label: 'How It Works', href: '/docs/architecture/how-it-works' },
      ],
    },
  },
  {
    id: 'ai-response',
    title: 'AI Response',
    description:
      'Delivers a contextual, code-aware answer streamed to the user in real time.',
    icon: MessageSquareText,
    technologies: ['SSE', 'Markdown', 'React'],
    color: 'hsl(152, 60%, 48%)',
    details: {
      purpose:
        'The final output — a clear, actionable answer grounded in actual repository code. Users see the response streamed in real time with syntax-highlighted code blocks.',
      internalProcess:
        'The LLM response is streamed via Server-Sent Events (SSE) to the Next.js frontend. The chat interface renders Markdown with syntax highlighting, code references, and links back to the relevant source files.',
      input: 'LLM-generated response stream',
      output: 'Rendered answer in the chat interface',
      usedIn: 'AI Chat / Retrieval',
      docsLinks: [
        { label: 'Repository Chat', href: '/docs/ai-pipeline/repository-chat' },
        { label: 'Quick Start', href: '/docs/getting-started/quick-start' },
      ],
    },
  },
];
