import json
import os
import logging
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

logger = logging.getLogger(__name__)

class IPCBNSExplorer:
    def __init__(self, data_path: str = "app/data/ipc_bns_mapping_detailed.json"):
        self.data_path = data_path
        self.mappings = []
        self.vectorizer = TfidfVectorizer(stop_words='english')
        self.tfidf_matrix = None
        self.is_loaded = False
        
    def load_data(self):
        if not os.path.exists(self.data_path):
            logger.error(f"Mapping data not found at {self.data_path}")
            return False
            
        try:
            with open(self.data_path, 'r', encoding='utf-8') as f:
                self.mappings = json.load(f)
                
            # Prepare corpus for TF-IDF
            corpus = [item['search_text'] for item in self.mappings]
            self.tfidf_matrix = self.vectorizer.fit_transform(corpus)
            self.is_loaded = True
            logger.info(f"Loaded {len(self.mappings)} IPC-BNS mappings for Explorer.")
            return True
        except Exception as e:
            logger.error(f"Failed to load IPC-BNS mapping data: {e}")
            return False

    def search(self, query: str, top_k: int = 5) -> list:
        if not self.is_loaded:
            self.load_data()
            
        if not self.mappings:
            return []

        # Check for exact matches in sections first
        query_lower = query.lower().strip()
        exact_matches = []
        for idx, item in enumerate(self.mappings):
            if query_lower == item['ipc_section'].lower() or query_lower == item['bns_section'].lower():
                # Score 1.0 for exact section match
                matched_item = dict(item)
                matched_item['similarity_score'] = 1.0
                exact_matches.append((idx, matched_item))

        # Transform the query using TF-IDF
        query_vec = self.vectorizer.transform([query])
        similarities = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
        
        # Get top indices
        top_indices = similarities.argsort()[-top_k:][::-1]
        
        results = []
        added_indices = set()
        
        # First add exact matches
        for idx, item in exact_matches:
            if idx not in added_indices:
                # Remove search_text before returning
                item.pop('search_text', None)
                results.append(item)
                added_indices.add(idx)
                
        # Then add TF-IDF matches
        for idx in top_indices:
            if len(results) >= top_k:
                break
            if similarities[idx] > 0 and idx not in added_indices:
                matched_item = dict(self.mappings[idx])
                matched_item['similarity_score'] = round(float(similarities[idx]), 3)
                matched_item.pop('search_text', None)
                results.append(matched_item)
                added_indices.add(idx)
                
        return results
