import os
import json
import logging
from PyPDF2 import PdfReader

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def parse_pdf_to_chunks(pdf_path, law_name):
    """
    Parses a PDF file and splits it into smaller chunks (roughly by page for simplicity, 
    though a more advanced version would split by 'Section ' headers).
    """
    logger.info(f"Parsing {pdf_path}...")
    chunks = []
    try:
        reader = PdfReader(pdf_path)
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                # Clean up text
                text = text.replace('\n', ' ').strip()
                # We can split by reasonable chunk sizes if a page is too long, 
                # but pages usually serve as good semantic boundaries for legal texts if we don't have perfect regex.
                if len(text) > 50:
                    chunks.append({
                        "id": f"{law_name}_page_{i+1}",
                        "law": law_name,
                        "text": text
                    })
        logger.info(f"Successfully extracted {len(chunks)} chunks from {law_name}.")
    except Exception as e:
        logger.error(f"Error parsing {pdf_path}: {e}")
    return chunks

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dataset_dir = os.path.join(os.path.dirname(base_dir), "FinalYear Dataset")
    output_path = os.path.join(base_dir, "app", "data", "laws.json")
    
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    bns_path = os.path.join(dataset_dir, "BNS.pdf")
    bnss_path = os.path.join(dataset_dir, "BNSS.pdf")
    bsa_path = os.path.join(dataset_dir, "BSA.pdf")
    
    all_chunks = []
    
    if os.path.exists(bns_path):
        all_chunks.extend(parse_pdf_to_chunks(bns_path, "BNS"))
    else:
        logger.warning(f"File not found: {bns_path}")
        
    if os.path.exists(bnss_path):
        all_chunks.extend(parse_pdf_to_chunks(bnss_path, "BNSS"))
    else:
        logger.warning(f"File not found: {bnss_path}")
        
    if os.path.exists(bsa_path):
        all_chunks.extend(parse_pdf_to_chunks(bsa_path, "BSA"))
    else:
        logger.warning(f"File not found: {bsa_path}")
        
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(all_chunks, f, indent=4)
        
    logger.info(f"Successfully saved {len(all_chunks)} chunks to {output_path}")
