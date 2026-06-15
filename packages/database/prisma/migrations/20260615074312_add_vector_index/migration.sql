CREATE EXTENSION IF NOT EXISTS vector;

CREATE INDEX IF NOT EXISTS
code_embeddings_embedding_hnsw_idx
ON code_embeddings
USING hnsw (
  embedding vector_cosine_ops
);