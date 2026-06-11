import json
import logging
import asyncio
import httpx
from typing import List, Dict, Any, Callable, Optional
from models import (
    RFPQuestion, CapabilityMatch, ProposalAnswer,
    ComplianceItem, CompanyOverviewItem, ProposalDocument
)

logger = logging.getLogger(__name__)

class ProposalGenerator:
    def __init__(self, ollama_url: str = "http://localhost:11434", model_name: str = "llama3.2:3b"):
        self.ollama_url = ollama_url.rstrip("/")
        self.model_name = model_name

    async def _call_ollama(self, prompt: str, system_prompt: Optional[str] = None, temperature: float = 0.2) -> str:
        """Helper to invoke Ollama generate endpoint."""
        url = f"{self.ollama_url}/api/generate"
        payload = {
            "model": self.model_name,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": temperature,
                "num_predict": 1024
            }
        }
        if system_prompt:
            payload["system"] = system_prompt

        async with httpx.AsyncClient(timeout=120.0) as client:
            try:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                data = response.json()
                return data.get("response", "").strip()
            except httpx.RequestError as exc:
                logger.error(f"An error occurred while requesting {exc.request.url!r}.")
                raise RuntimeError(f"Ollama connection error: {exc}")
            except httpx.HTTPStatusError as exc:
                logger.error(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
                raise RuntimeError(f"Ollama HTTP error: {exc.response.status_code}")

    def _build_technical_prompt(self, question: RFPQuestion) -> str:
        """Constructs a structured prompt for a single RFP question and its matched capabilities."""
        evidence_text = ""
        for idx, cap in enumerate(question.relevant_capabilities):
            certs_str = ", ".join(cap.certifications) if cap.certifications else "None"
            evidence_text += (
                f"Evidence Project #{idx+1}: {cap.title}\n"
                f"- Client: {cap.client} (Year: {cap.year})\n"
                f"- Contract Value: {cap.contract_value}\n"
                f"- Relevant Certifications: {certs_str}\n"
                f"- Project Description: {cap.description}\n\n"
            )

        prompt = (
            f"RFP Section: {question.section}\n"
            f"RFP Question: {question.question_text}\n\n"
            f"Available Capability Evidence:\n"
            f"{evidence_text}"
            f"Instructions:\n"
            f"1. Write a professional, persuasive, and objective response to the RFP Question.\n"
            f"2. Incorporate and map the provided Evidence Projects directly to the requirements in the question. Do not invent any projects; only use the project details provided in the evidence above.\n"
            f"3. Highlight specific project values, clients, and relevant certifications (e.g., ISO, Scrum, etc.) to prove capability.\n"
            f"4. Maintain a formal, high-quality corporate bid response tone.\n"
            f"5. Keep the response strictly between 200 and 300 words. Do not include introductory conversational text (like 'Here is the response...'), go straight into the proposal text."
        )
        return prompt

    def _build_executive_summary_prompt(self, questions: List[RFPQuestion], top_capabilities: List[CompanyOverviewItem]) -> str:
        """Constructs a prompt to synthesize the Executive Summary."""
        questions_summary = "\n".join([f"- Section {q.section}: {q.question_text}" for q in questions])
        caps_summary = ""
        for idx, cap in enumerate(top_capabilities):
            caps_summary += f"- Project: {cap.title} for Client {cap.client} (Value: {cap.contract_value}), Certifications: {', '.join(cap.certifications)}\n"

        prompt = (
            f"We are submitting a proposal that addresses the following key RFP requirements:\n"
            f"{questions_summary}\n\n"
            f"Our key organization past projects include:\n"
            f"{caps_summary}\n"
            f"Instructions:\n"
            f"1. Write an Executive Summary representing a cohesive, persuasive corporate introduction.\n"
            f"2. Articulate our overall value proposition, highlighting how our experience, capabilities, and standards (e.g., certifications) directly satisfy the RFP needs.\n"
            f"3. Maintain an executive, authoritative, and confident tone.\n"
            f"4. Keep the summary between 300 and 400 words. Do not include any meta-commentary, start directly with the heading or introductory sentence."
        )
        return prompt

    async def generate_answer(self, question: RFPQuestion, temperature: float = 0.2) -> ProposalAnswer:
        """Generates the response text for a single RFP question."""
        system_prompt = "You are a professional proposal writer and bid manager. You excel at mapping past corporate performance evidence to technical proposal requirements to win government and enterprise contracts."
        prompt = self._build_technical_prompt(question)
        
        answer_text = await self._call_ollama(prompt, system_prompt=system_prompt, temperature=temperature)
        
        # Determine which capability titles were actually mentioned in the generated text (simple keyword mapping)
        matched_caps = []
        for cap in question.relevant_capabilities:
            if cap.title.lower() in answer_text.lower() or cap.client.lower() in answer_text.lower():
                matched_caps.append(cap.title)
        
        # If none matched textually (LLM paraphrased too much), default to the top score
        if not matched_caps and question.relevant_capabilities:
            matched_caps = [question.relevant_capabilities[0].title]

        return ProposalAnswer(
            question_id=question.question_id,
            question_text=question.question_text,
            section=question.section,
            answer_text=answer_text,
            matched_capabilities=matched_caps
        )

    async def generate_compliance_item(self, question: RFPQuestion, answer: ProposalAnswer) -> ComplianceItem:
        """Generates a compliance matrix entry for a question and its answer."""
        prompt = (
            f"RFP Question: {question.question_text}\n"
            f"Proposal Response: {answer.answer_text[:1200]}...\n\n"
            f"Identify if the Proposal Response is fully compliant with the RFP Question.\n"
            f"Respond in exactly this JSON format (no other text, no markdown block):\n"
            f"{{\n"
            f"  \"compliance_status\": \"Compliant\" or \"Exceeds\",\n"
            f"  \"evidence\": \"A concise 1-sentence summary of how the requirement is met, referencing specific certifications or projects.\"\n"
            f"}}"
        )
        
        # Try to call Ollama to extract compliance. Fallback to heuristic if JSON parsing fails.
        try:
            raw_response = await self._call_ollama(prompt, temperature=0.1)
            # Clean up response if LLM wrapped in ```json ... ```
            cleaned = raw_response.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1]
            if cleaned.endswith("```"):
                cleaned = cleaned.rsplit("\n", 1)[0]
            cleaned = cleaned.strip()
            
            data = json.loads(cleaned)
            return ComplianceItem(
                section=question.section,
                requirement=question.question_text[:100] + ("..." if len(question.question_text) > 100 else ""),
                compliance_status=data.get("compliance_status", "Compliant"),
                evidence=data.get("evidence", f"Addressed via projects: {', '.join(answer.matched_capabilities)}")
            )
        except Exception as e:
            logger.warning(f"Failed to parse LLM compliance item, using fallback: {e}")
            # Fallback
            proj_list = ", ".join(answer.matched_capabilities)
            return ComplianceItem(
                section=question.section,
                requirement=question.question_text[:100] + ("..." if len(question.question_text) > 100 else ""),
                compliance_status="Compliant",
                evidence=f"Addressed in response leveraging project evidence from: {proj_list}."
            )

    async def generate_proposal(
        self, 
        questions: List[RFPQuestion], 
        full_library: List[Dict[str, Any]], 
        progress_callback: Optional[Callable[[str, float], None]] = None,
        temperature: float = 0.2
    ) -> ProposalDocument:
        """Assembles and executes the entire Proposal Generation pipeline."""
        total_steps = len(questions) + 2  # Questions + Executive Summary + Compliance items
        current_step = 0

        def report_progress(msg: str):
            nonlocal current_step
            current_step += 1
            if progress_callback:
                progress_callback(msg, round(current_step / total_steps, 2))

        logger.info("Starting proposal generation pipeline...")
        
        # 1. Generate answers for each question
        technical_responses = []
        for i, q in enumerate(questions):
            msg = f"Generating response for question {i+1}/{len(questions)} ({q.question_id})"
            logger.info(msg)
            if progress_callback:
                progress_callback(msg, round(i / total_steps, 2))
                
            ans = await self.generate_answer(q, temperature=temperature)
            technical_responses.append(ans)
            current_step = i + 1

        # 2. Build Company Overview (top 5 relevant capabilities)
        # We select the top 5 unique projects from all relevant capabilities across all questions,
        # ordered by similarity score.
        seen_titles = set()
        unique_matches = []
        for q in questions:
            for cap in q.relevant_capabilities:
                if cap.title not in seen_titles:
                    seen_titles.add(cap.title)
                    unique_matches.append(cap)
        
        # Sort by similarity score descending and take top 5
        unique_matches.sort(key=lambda x: x.similarity_score, reverse=True)
        top_5 = unique_matches[:5]
        
        # Map to CompanyOverviewItem
        company_overview = [
            CompanyOverviewItem(
                title=item.title,
                client=item.client,
                contract_value=item.contract_value,
                certifications=item.certifications,
                description=item.description
            )
            for item in top_5
        ]
        
        # Fill with library projects if there aren't enough unique matches
        if len(company_overview) < 5:
            for lib_proj in full_library:
                if len(company_overview) >= 5:
                    break
                if lib_proj["title"] not in seen_titles:
                    seen_titles.add(lib_proj["title"])
                    company_overview.append(
                        CompanyOverviewItem(
                            title=lib_proj["title"],
                            client=lib_proj["client"],
                            contract_value=lib_proj["contract_value"],
                            certifications=lib_proj["certifications"],
                            description=lib_proj["description"]
                        )
                    )

        # 3. Generate Executive Summary
        msg = "Synthesizing Executive Summary..."
        logger.info(msg)
        if progress_callback:
            progress_callback(msg, round(current_step / total_steps, 2))
            
        exec_prompt = self._build_executive_summary_prompt(questions, company_overview)
        system_prompt = "You are a senior bid proposal director. You write compelling and persuasive executive summaries that highlight compliance, certifications, and high-impact past performances."
        executive_summary = await self._call_ollama(exec_prompt, system_prompt=system_prompt, temperature=temperature)
        current_step += 1

        # 4. Generate Compliance Matrix
        msg = "Creating Compliance Matrix..."
        logger.info(msg)
        if progress_callback:
            progress_callback(msg, round(current_step / total_steps, 2))
            
        compliance_tasks = [
            self.generate_compliance_item(q, ans) 
            for q, ans in zip(questions, technical_responses)
        ]
        compliance_matrix = await asyncio.gather(*compliance_tasks)
        
        if progress_callback:
            progress_callback("Proposal generation complete!", 1.0)

        return ProposalDocument(
            title="Proposal Bid Response - Layer 5 System",
            executive_summary=executive_summary,
            technical_responses=technical_responses,
            compliance_matrix=compliance_matrix,
            company_overview=company_overview
        )
