import os
import re
import pandas as pd
import pdfplumber
from datetime import datetime
import logging
from typing import Dict, List, Optional, Tuple
import glob

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SupremeCourtDataExtractor:
    def __init__(self, judgments_path: str = "/Users/sarah/Documents/Final year Project/supreme_court_judgments"):
        self.judgments_path = judgments_path
        self.case_data = []

        # IPC/BNS section patterns
        self.section_patterns = [
            r'section\s+(\d+)',  # "section 302"
            r'sections?\s+(\d+(?:\s*,\s*\d+)*)',  # "sections 302, 304"
            r'IPC\s+(\d+)',  # "IPC 302"
            r'BNS\s+(\d+)',  # "BNS 101"
            r'under\s+section\s+(\d+)',  # "under section 302"
        ]

        # Outcome patterns
        self.outcome_patterns = {
            'conviction': [
                r'convicted', r'guilty', r'sentence', r'imprisonment',
                r'punished', r'penalty', r'fine'
            ],
            'acquittal': [
                r'acquitted', r'not guilty', r'discharged', r'innocent',
                r'insufficient evidence', r'benefit of doubt'
            ],
            'settlement': [
                r'settled', r'compromise', r'withdrawn', r'dismissed',
                r'quashed', r'set aside'
            ]
        }

    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract text content from PDF file"""
        try:
            with pdfplumber.open(pdf_path) as pdf:
                text = ""
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                return text
        except Exception as e:
            logger.error(f"Error extracting text from {pdf_path}: {e}")
            return ""

    def parse_case_info_from_filename(self, filename: str) -> Dict[str, str]:
        """Parse case information from filename"""
        # Pattern: Party1_vs_Party2_on_Date.PDF
        pattern = r'(.+?)_vs_(.+?)_on_(.+?)_(\d+)\.PDF'
        match = re.match(pattern, filename, re.IGNORECASE)

        if match:
            party1 = match.group(1).replace('_', ' ')
            party2 = match.group(2).replace('_', ' ')
            date_str = match.group(3)
            year = None

            # Extract year from path
            path_parts = filename.split('/')
            for part in path_parts:
                if part.isdigit() and len(part) == 4:
                    year = int(part)
                    break

            return {
                'party1': party1,
                'party2': party2,
                'date': date_str,
                'year': year
            }

        return {}

    def extract_sections(self, text: str) -> List[str]:
        """Extract IPC/BNS sections mentioned in the text"""
        sections = []

        for pattern in self.section_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                if isinstance(match, str):
                    # Handle comma-separated sections
                    section_nums = [s.strip() for s in match.split(',')]
                    for num in section_nums:
                        if num.isdigit():
                            sections.append(f"IPC-{num}")

        # Remove duplicates and sort
        return sorted(list(set(sections)))

    def determine_outcome(self, text: str) -> str:
        """Determine case outcome from text content"""
        text_lower = text.lower()

        scores = {'conviction': 0, 'acquittal': 0, 'settlement': 0}

        for outcome, patterns in self.outcome_patterns.items():
            for pattern in patterns:
                if re.search(pattern, text_lower):
                    scores[outcome] += 1

        # Return outcome with highest score
        if max(scores.values()) > 0:
            return max(scores, key=scores.get)

        return 'unknown'

    def classify_case_type(self, text: str, sections: List[str]) -> str:
        """Classify the type of case based on content and sections"""
        text_lower = text.lower()

        # Criminal cases
        if any(section.startswith('IPC-') for section in sections):
            ipc_nums = [int(s.split('-')[1]) for s in sections if s.startswith('IPC-')]

            if 302 in ipc_nums or 303 in ipc_nums:  # Murder
                return 'serious_criminal'
            elif 376 in ipc_nums:  # Rape
                return 'serious_criminal'
            elif any(num in [341, 323, 294] for num in ipc_nums):  # Minor offenses
                return 'criminal_bailable'
            else:
                return 'criminal_non_bailable'

        # Keywords-based classification
        if any(word in text_lower for word in ['murder', 'rape', 'dacoity', 'robbery']):
            return 'serious_criminal'
        elif any(word in text_lower for word in ['theft', 'cheating', 'fraud']):
            return 'criminal_non_bailable'
        elif any(word in text_lower for word in ['divorce', 'maintenance', 'custody']):
            return 'family'
        elif any(word in text_lower for word in ['property', 'land', 'inheritance']):
            return 'property'
        elif any(word in text_lower for word in ['contract', 'agreement', 'breach']):
            return 'civil'
        elif any(word in text_lower for word in ['employment', 'labor', 'termination']):
            return 'labor'
        else:
            return 'civil'  # Default

    def process_single_case(self, pdf_path: str, filename: str) -> Optional[Dict]:
        """Process a single case file"""
        try:
            # Extract text
            text = self.extract_text_from_pdf(pdf_path)
            if not text or len(text.strip()) < 100:  # Skip if too little content
                return None

            # Parse filename info
            file_info = self.parse_case_info_from_filename(filename)

            # Extract sections
            sections = self.extract_sections(text)

            # Determine outcome
            outcome = self.determine_outcome(text)

            # Classify case type
            case_type = self.classify_case_type(text, sections)

            # Extract additional features
            evidence_keywords = ['evidence', 'witness', 'proof', 'document', 'record']
            evidence_strength = 'strong' if any(word in text.lower() for word in evidence_keywords) else 'moderate'

            lawyer_keywords = ['advocate', 'counsel', 'lawyer', 'attorney']
            representation = 'experienced' if any(word in text.lower() for word in lawyer_keywords) else 'none'

            # Estimate case duration (simplified)
            time_elapsed = 12  # Default 1 year

            # Judge strictness (placeholder - would need more analysis)
            judge_strictness = 60  # Neutral

            case_record = {
                'case_id': f"SC-{file_info.get('year', 'UNK')}-{os.path.basename(pdf_path).split('_')[0]}",
                'case_type': case_type,
                'evidence_strength': evidence_strength,
                'prior_record': 'none',  # Default assumption
                'representation': representation,
                'time_elapsed_months': time_elapsed,
                'court_level': 'supreme_court',
                'ipc_section': sections[0].split('-')[1] if sections else None,
                'judge_strictness': judge_strictness,
                'location': 'India',  # Supreme Court cases are nationwide
                'year_filed': file_info.get('year'),
                'outcome': outcome,
                'incident_description': text[:500] + '...' if len(text) > 500 else text,
                'sections': ','.join(sections) if sections else '',
                'party1': file_info.get('party1', ''),
                'party2': file_info.get('party2', ''),
                'full_text': text
            }

            return case_record

        except Exception as e:
            logger.error(f"Error processing {pdf_path}: {e}")
            return None

    def process_all_cases(self, max_cases: int = None) -> pd.DataFrame:
        """Process all Supreme Court case files"""
        logger.info("Starting Supreme Court data extraction...")

        case_records = []
        processed_count = 0

        # Find all PDF files
        pdf_pattern = os.path.join(self.judgments_path, "**", "*.PDF")
        pdf_files = glob.glob(pdf_pattern, recursive=True)

        logger.info(f"Found {len(pdf_files)} PDF files")

        for pdf_path in pdf_files:
            if max_cases and processed_count >= max_cases:
                break

            filename = os.path.basename(pdf_path)
            case_record = self.process_single_case(pdf_path, filename)

            if case_record:
                case_records.append(case_record)
                processed_count += 1

                if processed_count % 100 == 0:
                    logger.info(f"Processed {processed_count} cases...")

        logger.info(f"Successfully processed {len(case_records)} cases")
        return pd.DataFrame(case_records)

    def save_dataset(self, df: pd.DataFrame, output_path: str = "app/data/supreme_court_cases.csv"):
        """Save the extracted dataset"""
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        df.to_csv(output_path, index=False)
        logger.info(f"Dataset saved to {output_path} with {len(df)} records")

    def create_ml_ready_dataset(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create ML-ready dataset by cleaning and preprocessing"""
        # Filter cases with known outcomes
        df = df[df['outcome'] != 'unknown'].copy()

        # Fill missing values
        df['ipc_section'] = df['ipc_section'].fillna(0)
        df['year_filed'] = df['year_filed'].fillna(df['year_filed'].median())

        # Convert categorical to numeric
        df['case_type'] = pd.Categorical(df['case_type']).codes
        df['evidence_strength'] = pd.Categorical(df['evidence_strength']).codes
        df['prior_record'] = pd.Categorical(df['prior_record']).codes
        df['representation'] = pd.Categorical(df['representation']).codes
        df['court_level'] = pd.Categorical(df['court_level']).codes
        df['location'] = pd.Categorical(df['location']).codes
        df['outcome'] = pd.Categorical(df['outcome']).codes

        return df

if __name__ == "__main__":
    extractor = SupremeCourtDataExtractor()

    # Process ALL cases (no limit)
    cases_df = extractor.process_all_cases(max_cases=None)

    if not cases_df.empty:
        # Save raw data
        extractor.save_dataset(cases_df, "app/data/supreme_court_cases_raw.csv")

        # Create ML-ready dataset
        ml_df = extractor.create_ml_ready_dataset(cases_df)
        extractor.save_dataset(ml_df, "app/data/supreme_court_cases_ml.csv")

        print(f"Extracted {len(cases_df)} cases from Supreme Court judgments")
        print(f"Outcome distribution: {cases_df['outcome'].value_counts().to_dict()}")
    else:
        print("No cases were successfully processed")