import json
import os
import random

# Seed for reproducibility
random.seed(42)

def generate_data():
    certifications_pool = [
        "ISO 27001", "SOC 2 Type II", "CISSP", "AWS Certified Solutions Architect",
        "Google Cloud Professional Cloud Architect", "Microsoft Certified: Azure Solutions Architect",
        "Certified ScrumMaster (CSM)", "SAFe Agilist", "PMP", "CISM", "CEH", "TOGAF",
        "ITIL v4", "PCI-DSS", "HIPAA Compliance Certified", "FedRAMP Certified"
    ]

    clients = [
        "Department of Transportation", "Federal Health Authority", "Apex Financial Corp",
        "Nova Retail Group", "Global Logistics Inc", "SecureCare Hospitals",
        "State Department of Education", "Metro Transit Authority", "Nexus Tech Solutions",
        "Summit Energy Partners", "Vanguard Defense Systems", "Core Telecom",
        "Zenith Cybernetics", "Pinnacle Capital", "Horizon Aerospace"
    ]

    tech_stacks = [
        ["React", "Node.js", "PostgreSQL", "AWS"],
        ["Angular", "Spring Boot", "Oracle", "Azure"],
        ["Vue.js", "Python", "FastAPI", "MongoDB", "GCP"],
        ["Django", "PostgreSQL", "Docker", "Kubernetes"],
        ["ASP.NET Core", "SQL Server", "IIS", "Azure"],
        ["React Native", "Firebase", "Node.js", "MongoDB"],
        ["Go", "Rust", "gRPC", "PostgreSQL", "AWS"],
        ["Python", "PyTorch", "Spark", "AWS S3", "Snowflake"]
    ]

    industries = ["Government", "Healthcare", "Finance", "Retail", "Logistics", "Energy", "Education", "Defense", "Telecom"]

    projects = []
    # Generate 50 unique projects
    for i in range(1, 51):
        client = random.choice(clients)
        industry = random.choice(industries)
        tech = random.choice(tech_stacks)
        val = random.randint(150, 4800) * 1000  # $150k to $4.8M
        value_str = f"${val:,}"
        year = random.randint(2020, 2025)
        
        certs = random.sample(certifications_pool, random.randint(1, 3))
        
        # Build logical project descriptions based on index/type
        if i % 5 == 1:
            title = f"Enterprise Cloud Migration for {client}"
            desc = f"Led the architecture and migration of legacy on-premises databases and services to a multi-region cloud structure. Designed for active-active auto-scaling, supporting over 20,000 concurrent sessions. Achieved sub-second response times and high availability."
        elif i % 5 == 2:
            title = f"Cybersecurity Modernization & SOC 2 Compliance"
            desc = f"Implemented comprehensive cybersecurity posture improvements, including end-to-end data encryption at rest (AES-256) and in transit (TLS 1.3), automated vulnerability scanning, and robust IAM policies. Successfully guided client through SOC 2 Type II audit."
        elif i % 5 == 3:
            title = f"Agile Software Development and Support Platform"
            desc = f"Delivered core product development using Scrum-based agile development methodology with bi-weekly sprints, CI/CD automated pipeline, and TDD practices. Managed cross-functional teams with SAFe Agilist and Scrum Master certifications."
        elif i % 5 == 4:
            title = f"Homogeneous Data Analytics & WCAG Accessibility Portal"
            desc = f"Created a unified analytics dashboard integrating data from 8 heterogeneous databases. Provided real-time visualization of key performance indicators with full accessibility compliance matching WCAG 2.1 Level AA standards."
        else:
            title = f"Disaster Recovery and Resilient Backup System"
            desc = f"Designed and deployed a geo-redundant disaster recovery framework. Implemented real-time database replication, yielding a Recovery Point Objective (RPO) of under 5 minutes and a Recovery Time Objective (RTO) of under 1 hour."

        projects.append({
            "title": title,
            "client": client,
            "industry": industry,
            "contract_value": value_str,
            "year": year,
            "certifications": certs,
            "description": desc,
            "tech_stack": tech
        })

    # Define the 5 RFP Questions
    questions_def = [
        {
            "question_id": "REQ-01",
            "question_text": "Describe your experience in architecting and deploying highly scalable cloud applications that support at least 10,000 concurrent users with sub-second response times. How do you handle load balancing and database scaling?",
            "section": "Technical Architecture & Performance"
        },
        {
            "question_id": "REQ-02",
            "question_text": "Explain your organization's approach to cybersecurity, specifically how you ensure data encryption at rest and in transit, protection against OWASP Top 10 vulnerabilities, and compliance with SOC 2 Type II or ISO 27001 standards.",
            "section": "Security & Compliance"
        },
        {
            "question_id": "REQ-03",
            "question_text": "Detail your software development lifecycle. What agile methodologies do you use, how do you handle sprints, and what certifications (e.g. Scrum Master, SAFe) do your key personnel hold?",
            "section": "Development Methodology & Personnel"
        },
        {
            "question_id": "REQ-04",
            "question_text": "Outline your experience in developing analytics platforms or reporting dashboards. How do you integrate with heterogeneous data sources, and how do you ensure visual accessibility (WCAG 2.1 AA)?",
            "section": "Data Analytics & User Experience"
        },
        {
            "question_id": "REQ-05",
            "question_text": "Explain your disaster recovery plan for hosted systems. What are your target Recovery Point Objectives (RPO) and Recovery Time Objectives (RTO), and how do you conduct backup verification?",
            "section": "Disaster Recovery & Business Continuity"
        }
    ]

    # Map projects as relevant capabilities for each question (simulating retrieval matches)
    questions_data = []
    for q_idx, q in enumerate(questions_def):
        relevant_matches = []
        
        # Select specific projects that match the subject matter of the question
        matching_indices = []
        for p_idx, p in enumerate(projects):
            if q_idx == 0 and "Cloud Migration" in p["title"]:
                matching_indices.append((p, 0.92 - len(matching_indices)*0.03))
            elif q_idx == 1 and "Cybersecurity" in p["title"]:
                matching_indices.append((p, 0.94 - len(matching_indices)*0.03))
            elif q_idx == 2 and "Agile" in p["title"]:
                matching_indices.append((p, 0.90 - len(matching_indices)*0.03))
            elif q_idx == 3 and "Analytics" in p["title"]:
                matching_indices.append((p, 0.93 - len(matching_indices)*0.03))
            elif q_idx == 4 and "Disaster" in p["title"]:
                matching_indices.append((p, 0.91 - len(matching_indices)*0.03))
        
        # Fill in with general high scoring projects if not enough matched
        while len(matching_indices) < 4:
            p = random.choice(projects)
            if p not in [x[0] for x in matching_indices]:
                matching_indices.append((p, round(random.uniform(0.70, 0.85), 2)))
        
        for p, score in matching_indices[:4]:
            relevant_matches.append({
                "title": p["title"],
                "description": p["description"],
                "similarity_score": round(score, 2),
                "contract_value": p["contract_value"],
                "certifications": p["certifications"],
                "client": p["client"],
                "year": p["year"]
            })

        questions_data.append({
            "question_id": q["question_id"],
            "question_text": q["question_text"],
            "section": q["section"],
            "relevant_capabilities": relevant_matches
        })

    # Package everything
    sample_data = {
        "questions": questions_data,
        "capability_library": projects
    }

    # Write to file
    output_path = os.path.join(os.path.dirname(__file__), "sample_data.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(sample_data, f, indent=4)
    print(f"Successfully generated sample data at {output_path}")

if __name__ == "__main__":
    generate_data()
