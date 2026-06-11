from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class CapabilityMatch(BaseModel):
    title: str = Field(..., description="Name of the past project or capability")
    description: str = Field(..., description="Detailed description of the project")
    similarity_score: float = Field(..., description="Semantic similarity score (0.0 to 1.0)")
    contract_value: str = Field(..., description="Dollar value or scale of the contract")
    certifications: List[str] = Field(default_factory=list, description="Relevant certifications associated with this capability")
    client: str = Field(..., description="Name of the client for this past project")
    year: int = Field(..., description="Year of project completion or performance")

class RFPQuestion(BaseModel):
    question_id: str = Field(..., description="Unique identifier for the RFP question (e.g. Q-01)")
    question_text: str = Field(..., description="The actual text of the RFP question")
    section: str = Field(..., description="The RFP section (e.g., Technical, Security, Management)")
    relevant_capabilities: List[CapabilityMatch] = Field(default_factory=list, description="List of retrieved relevant capability matches")

class ProposalAnswer(BaseModel):
    question_id: str
    question_text: str
    section: str
    answer_text: str
    matched_capabilities: List[str] = Field(..., description="List of past project titles referenced in the answer")

class ComplianceItem(BaseModel):
    section: str = Field(..., description="RFP Section identifier")
    requirement: str = Field(..., description="The requirement or question description")
    compliance_status: str = Field(..., description="Compliance status: e.g. 'Compliant', 'Exceeds'")
    evidence: str = Field(..., description="Summary of how the capability meets the requirement")

class CompanyOverviewItem(BaseModel):
    title: str
    client: str
    contract_value: str
    certifications: List[str]
    description: str

class ProposalDocument(BaseModel):
    title: str = Field("AI-Generated Bid Proposal", description="Title of the overall proposal document")
    executive_summary: str = Field(..., description="High-level synthesized executive response")
    technical_responses: List[ProposalAnswer] = Field(default_factory=list, description="Detailed generated answers for each question")
    compliance_matrix: List[ComplianceItem] = Field(default_factory=list, description="Compliance tracking table")
    company_overview: List[CompanyOverviewItem] = Field(default_factory=list, description="Top relevant project summaries")
