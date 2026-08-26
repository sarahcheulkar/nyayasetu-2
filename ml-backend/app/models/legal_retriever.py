import os
import json
import logging
import chromadb
from chromadb.utils import embedding_functions

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LegalRetriever:
    def __init__(self, db_path="data/chroma_db", json_path="data/laws.json"):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.db_path = os.path.join(base_dir, db_path)
        self.json_path = os.path.join(base_dir, json_path)
        
        # We use a lightweight, fast local embedding model
        self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
        
        self.client = chromadb.PersistentClient(path=self.db_path)
        self.collection = self.client.get_or_create_collection(
            name="indian_laws",
            embedding_function=self.embedding_fn
        )
        
        # Initialize DB if it's empty
        if self.collection.count() == 0:
            self._load_and_embed_data()
            
    def _load_and_embed_data(self):
        """Loads chunks from JSON and embeds them into ChromaDB."""
        logger.info("Initializing ChromaDB collection with BNS laws. This might take a moment...")
        if not os.path.exists(self.json_path):
            logger.error(f"Could not find dataset at {self.json_path}")
            return
            
        with open(self.json_path, "r", encoding="utf-8") as f:
            chunks = json.load(f)
            
        if not chunks:
            logger.warning("JSON dataset is empty.")
            return
            
        ids = [chunk["id"] for chunk in chunks]
        documents = [chunk["text"] for chunk in chunks]
        metadatas = [{"law": chunk["law"]} for chunk in chunks]
        
        # Add to ChromaDB (it will automatically compute embeddings)
        batch_size = 50
        for i in range(0, len(ids), batch_size):
            self.collection.add(
                ids=ids[i:i+batch_size],
                documents=documents[i:i+batch_size],
                metadatas=metadatas[i:i+batch_size]
            )
            
        logger.info(f"Successfully embedded {len(chunks)} legal chunks into ChromaDB.")

    def search(self, query: str, top_k: int = 3) -> str:
        """
        Searches the vector database for the most relevant legal chunks given a query.
        Returns a formatted string of the retrieved context.
        """
        if self.collection.count() == 0:
            return "No legal context available."
            
        results = self.collection.query(
            query_texts=[query],
            n_results=top_k
        )
        
        if not results['documents'] or not results['documents'][0]:
            return "No relevant laws found."
            
        context_parts = []
        for doc, metadata in zip(results['documents'][0], results['metadatas'][0]):
            law_source = metadata.get("law", "Unknown Law")
            context_parts.append(f"[{law_source}]: {doc}")
            
        return "\n\n".join(context_parts)
