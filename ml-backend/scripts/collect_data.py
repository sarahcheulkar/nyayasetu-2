import pandas as pd
import numpy as np
import requests
from bs4 import BeautifulSoup
import time
import json
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import os
from datetime import datetime
from typing import List, Dict, Any

class LegalDataCollector:
    def __init__(self):
        self.base_dir = "app/data"
        os.makedirs(self.base_dir, exist_ok=True)

    def create_synthetic_cases_dataset(self, n_samples: int = 100000) -> pd.DataFrame:
        """Create synthetic case data for training"""
        print(f"Creating synthetic dataset with {n_samples} samples...")

        # Case types and their distributions
        case_types = ['criminal_bailable', 'criminal_non_bailable', 'serious_criminal',
                     'civil', 'family', 'property', 'labor', 'consumer']
        case_type_weights = [0.2, 0.25, 0.15, 0.15, 0.1, 0.08, 0.05, 0.02]

        # Evidence strength
        evidence_levels = ['weak', 'moderate', 'strong']
        evidence_weights = [0.3, 0.4, 0.3]

        # Prior record
        prior_records = ['none', 'minor', 'major']
        prior_weights = [0.7, 0.2, 0.1]

        # Representation
        representations = ['senior_advocate', 'experienced', 'junior', 'none']
        rep_weights = [0.2, 0.4, 0.3, 0.1]

        # Court levels
        courts = ['magistrate', 'sessions', 'high_court']
        court_weights = [0.6, 0.3, 0.1]

        # Locations (Indian states)
        locations = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh',
                    'Gujarat', 'Rajasthan', 'Punjab', 'Haryana', 'West Bengal']
        location_weights = [0.15, 0.12, 0.1, 0.1, 0.1, 0.08, 0.08, 0.07, 0.07, 0.13]

        # IPC sections commonly used
        ipc_sections = [302, 376, 420, 498, 304, 354, 363, 378, 392, 406, 307, 323, 341, 120, 153, 279, 294, 186, 34, 500]

        # Outcomes
        outcomes = ['acquittal', 'conviction', 'settlement']
        outcome_weights = [0.35, 0.45, 0.2]

        data = []

        for i in range(n_samples):
            case_type = np.random.choice(case_types, p=case_type_weights)
            evidence = np.random.choice(evidence_levels, p=evidence_weights)
            prior = np.random.choice(prior_records, p=prior_weights)
            rep = np.random.choice(representations, p=rep_weights)
            court = np.random.choice(courts, p=court_weights)
            location = np.random.choice(locations, p=location_weights)
            ipc_section = np.random.choice(ipc_sections)
            year_filed = np.random.randint(2015, 2025)
            time_elapsed = np.random.randint(1, 120)  # months

            # Judge strictness based on court level
            if court == 'high_court':
                judge_strictness = np.random.randint(40, 80)
            elif court == 'sessions':
                judge_strictness = np.random.randint(50, 85)
            else:
                judge_strictness = np.random.randint(30, 75)

            # Outcome influenced by factors
            base_score = 50

            # Evidence factor
            if evidence == 'strong':
                base_score += 20
            elif evidence == 'weak':
                base_score -= 15

            # Representation factor
            if rep == 'senior_advocate':
                base_score -= 15
            elif rep == 'none':
                base_score += 10

            # Prior record factor
            if prior == 'none':
                base_score -= 10
            elif prior == 'major':
                base_score += 15

            # Time factor (longer cases tend to favor accused)
            if time_elapsed > 24:
                base_score -= 8

            # Judge factor
            base_score += (judge_strictness - 50) * 0.3

            # Random variation
            base_score += np.random.normal(0, 10)

            # Determine outcome
            if base_score < 40:
                outcome = 'acquittal'
            elif base_score > 70:
                outcome = 'conviction'
            else:
                outcome = np.random.choice(outcomes, p=outcome_weights)

            # Generate incident description
            description = self._generate_incident_description(case_type, ipc_section)

            # Generate applicable sections
            sections = self._generate_applicable_sections(case_type, ipc_section)

            data.append({
                'case_id': f"CASE-{year_filed}-{i:04d}",
                'case_type': case_type,
                'evidence_strength': evidence,
                'prior_record': prior,
                'representation': rep,
                'time_elapsed_months': time_elapsed,
                'court_level': court,
                'ipc_section': ipc_section,
                'judge_strictness': judge_strictness,
                'location': location,
                'year_filed': year_filed,
                'outcome': outcome,
                'incident_description': description,
                'sections': ','.join(sections)
            })

        df = pd.DataFrame(data)
        return df

    def _generate_incident_description(self, case_type: str, ipc_section: int) -> str:
        """Generate realistic incident description based on case type and section"""
        templates = {
            'criminal_bailable': [
                "The accused allegedly committed theft of property worth ₹{amount} from the complainant's house.",
                "The accused was involved in a physical altercation resulting in simple hurt to the complainant.",
                "The accused wrongfully restrained the complainant preventing their movement.",
                "The accused used obscene language and gestures causing annoyance to the complainant."
            ],
            'criminal_non_bailable': [
                "The accused allegedly committed robbery using force and took cash and valuables from the complainant.",
                "The accused kidnapped the complainant's minor child and demanded ransom.",
                "The accused subjected the complainant to cruelty and harassment in their matrimonial home.",
                "The accused committed house trespass and criminal breach of trust."
            ],
            'serious_criminal': [
                f"The accused allegedly committed murder under section {ipc_section} by causing death of the victim.",
                f"The accused committed rape under section {ipc_section} against the victim.",
                "The accused attempted to murder the complainant using a deadly weapon.",
                "The accused committed dacoity with multiple accomplices."
            ],
            'civil': [
                "Dispute regarding property ownership and title documents.",
                "Breach of contract regarding business agreement and financial obligations.",
                "Dispute over inheritance and succession rights.",
                "Consumer complaint regarding defective product and service."
            ],
            'family': [
                "Matrimonial dispute regarding divorce and alimony payments.",
                "Custody battle for minor children in divorce proceedings.",
                "Dispute over maintenance and child support payments.",
                "Domestic violence complaint and protection order."
            ],
            'property': [
                "Dispute over land ownership and boundary issues.",
                "Tenant-landlord dispute regarding rent and eviction.",
                "Property partition dispute among family members.",
                "Encroachment and illegal construction on property."
            ],
            'labor': [
                "Wrongful termination and denial of dues by employer.",
                "Dispute over working conditions and labor rights.",
                "Non-payment of wages and statutory benefits.",
                "Sexual harassment complaint at workplace."
            ],
            'consumer': [
                "Defective product causing financial loss to consumer.",
                "Poor service quality and breach of consumer rights.",
                "Misleading advertisement and unfair trade practice.",
                "Dispute over service agreement and refund."
            ]
        }

        if case_type in templates:
            template = np.random.choice(templates[case_type])
            if '{amount}' in template:
                amount = np.random.randint(5000, 500000)
                template = template.format(amount=amount)
            return template
        else:
            return f"Legal dispute related to {case_type} matter."

    def _generate_applicable_sections(self, case_type: str, primary_section: int) -> List[str]:
        """Generate list of applicable IPC/BNS sections"""
        base_sections = [f"IPC-{primary_section}"]

        # Add related sections based on case type
        related_sections = {
            'criminal_bailable': ['IPC-323', 'IPC-341', 'IPC-294'],
            'criminal_non_bailable': ['IPC-34', 'IPC-120B', 'IPC-201'],
            'serious_criminal': ['IPC-34', 'IPC-120B', 'IPC-201', 'IPC-307'],
            'family': ['IPC-498A', 'IPC-125', 'DV Act 2005'],
            'property': ['IPC-406', 'IPC-420', 'IPC-441'],
        }

        if case_type in related_sections:
            additional = np.random.choice(related_sections[case_type],
                                        size=np.random.randint(0, 3), replace=False)
            base_sections.extend(additional)

        return list(set(base_sections))  # Remove duplicates

    def collect_real_cases_from_api(self) -> pd.DataFrame:
        """Collect real case data from Indian court APIs (if available)"""
        # This would integrate with actual court APIs
        # For now, return empty dataframe
        print("Real case data collection would require API access to court databases...")
        return pd.DataFrame()

    def save_dataset(self, df: pd.DataFrame, filename: str):
        """Save dataset to CSV file"""
        filepath = os.path.join(self.base_dir, filename)
        df.to_csv(filepath, index=False)
        print(f"Dataset saved to {filepath} with {len(df)} records")

    def create_training_data(self):
        """Main function to create all training datasets"""
        print("Starting data collection process...")

        # Create cases dataset
        cases_df = self.create_synthetic_cases_dataset(100000)
        self.save_dataset(cases_df, "cases.csv")

        # Create situations dataset (for situation classifier)
        situations_data = []
        situation_types = ['police_arrest', 'domestic_violence', 'fraud_crime', 'privacy_breach',
                          'tenant_landlord', 'traffic_accident', 'employment_issue', 'property_dispute']

        for situation in situation_types:
            # Add sample descriptions for each situation type
            descriptions = self._get_situation_descriptions(situation)
            for desc in descriptions:
                situations_data.append({
                    'description': desc,
                    'situation_type': situation
                })

        situations_df = pd.DataFrame(situations_data)
        self.save_dataset(situations_df, "situations.csv")

        print("Data collection completed!")

    def _get_situation_descriptions(self, situation_type: str) -> List[str]:
        """Get sample descriptions for situation classification training"""
        descriptions = {
            'police_arrest': [
                "Police arrested me without telling me the reason",
                "I was taken into custody for questioning",
                "Police detained me at the police station",
                "I need help with police arrest procedures"
            ],
            'domestic_violence': [
                "My husband beats me regularly",
                "Domestic violence in my marriage",
                "In-laws are harassing and abusing me",
                "Physical abuse by spouse"
            ],
            'fraud_crime': [
                "Someone cheated me and took my money",
                "Online fraud through bank account",
                "Investment scam stole my savings",
                "Fake company cheated me"
            ],
            'privacy_breach': [
                "My personal data was leaked online",
                "Privacy violation by company",
                "Unauthorized use of my personal information",
                "Data breach affected my privacy"
            ],
            'tenant_landlord': [
                "Landlord trying to evict me illegally",
                "Not returning my security deposit",
                "Rent increase without notice",
                "Tenant rights violation"
            ],
            'traffic_accident': [
                "Car accident injured me",
                "Hit by vehicle on road",
                "Motor accident claim needed",
                "Traffic accident compensation"
            ],
            'employment_issue': [
                "Wrongful termination from job",
                "Non-payment of salary",
                "Harassment at workplace",
                "Unfair labor practices"
            ],
            'property_dispute': [
                "Neighbor encroaching on my land",
                "Property ownership dispute",
                "Boundary wall issue",
                "Land title dispute"
            ]
        }

        return descriptions.get(situation_type, [])

if __name__ == "__main__":
    collector = LegalDataCollector()
    collector.create_training_data()