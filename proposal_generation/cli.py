import os
import sys
import json
import asyncio
import argparse
import logging
from models import RFPQuestion, CapabilityMatch
from generator import ProposalGenerator
from exporter import MarkdownExporter, DocxExporter, PdfExporter

# Setup logging to stdout
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

async def run_cli(args):
    # Ensure output directory exists
    os.makedirs(args.output_dir, exist_ok=True)
    
    # 1. Load Input Data
    if not os.path.exists(args.input):
        logger.error(f"Input file not found: {args.input}")
        sys.exit(1)
        
    logger.info(f"Loading RFP input data from {args.input}...")
    try:
        with open(args.input, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        logger.error(f"Failed to parse JSON file {args.input}: {e}")
        sys.exit(1)

    # Validate keys
    if "questions" not in data or "capability_library" not in data:
        logger.error("Invalid input JSON structure. Must contain 'questions' and 'capability_library' arrays.")
        sys.exit(1)

    # Map raw questions to Pydantic objects
    questions = []
    for q in data["questions"]:
        capabilities = []
        for c in q.get("relevant_capabilities", []):
            capabilities.append(
                CapabilityMatch(
                    title=c["title"],
                    description=c["description"],
                    similarity_score=c["similarity_score"],
                    contract_value=c["contract_value"],
                    certifications=c.get("certifications", []),
                    client=c["client"],
                    year=c["year"]
                )
            )
        questions.append(
            RFPQuestion(
                question_id=q["question_id"],
                question_text=q["question_text"],
                section=q["section"],
                relevant_capabilities=capabilities
            )
        )

    # 2. Run Generation
    generator = ProposalGenerator(ollama_url=args.ollama_url, model_name=args.model)
    
    def log_progress(message: str, pct: float):
        logger.info(f"[Progress {int(pct*100)}%] {message}")

    logger.info("Initializing proposal document generation with Ollama...")
    try:
        doc = await generator.generate_proposal(
            questions=questions,
            full_library=data["capability_library"],
            progress_callback=log_progress,
            temperature=args.temperature
        )
    except Exception as e:
        logger.error(f"Generation pipeline failed: {e}")
        logger.error("Ensure Ollama is running (`ollama list`) and model is downloaded.")
        sys.exit(1)

    # 3. Export Documents
    logger.info("Generation complete. Exporting documents...")
    
    # Markdown
    md_path = os.path.join(args.output_dir, "proposal.md")
    logger.info(f"Exporting Markdown to: {md_path}")
    md_content = MarkdownExporter.export(doc)
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(md_content)

    # DOCX
    docx_path = os.path.join(args.output_dir, "proposal.docx")
    logger.info(f"Exporting DOCX to: {docx_path}")
    try:
        DocxExporter.export(doc, docx_path)
    except Exception as e:
        logger.error(f"Failed to export DOCX: {e}")

    # PDF
    pdf_path = os.path.join(args.output_dir, "proposal.pdf")
    logger.info(f"Exporting PDF to: {pdf_path}")
    try:
        PdfExporter.export(doc, pdf_path)
    except Exception as e:
        logger.error(f"Failed to export PDF: {e}")

    logger.info("All files successfully exported!")
    print(f"\nSaved Files:\n1. {md_path}\n2. {docx_path}\n3. {pdf_path}")

def main():
    parser = argparse.ArgumentParser(description="Layer 5: Proposal Generation Engine CLI")
    parser.add_argument(
        "--input", 
        type=str, 
        default=os.path.join(os.path.dirname(__file__), "sample_data.json"),
        help="Path to the input JSON file containing RFP questions and evidence."
    )
    parser.add_argument(
        "--output-dir", 
        type=str, 
        default="output",
        help="Directory where output documents should be saved."
    )
    parser.add_argument(
        "--model", 
        type=str, 
        default="llama3.2:3b",
        help="Ollama model to use for generation."
    )
    parser.add_argument(
        "--ollama-url", 
        type=str, 
        default="http://localhost:11434",
        help="Ollama connection endpoint URL."
    )
    parser.add_argument(
        "--temperature", 
        type=float, 
        default=0.2,
        help="LLM sampling temperature."
    )
    args = parser.parse_args()
    
    # Run async loop
    asyncio.run(run_cli(args))

if __name__ == "__main__":
    main()
