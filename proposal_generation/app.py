import os
import json
import logging
import asyncio
from fastapi import FastAPI, BackgroundTasks, HTTPException, Body
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from models import RFPQuestion, CapabilityMatch, ProposalDocument
from generator import ProposalGenerator
from exporter import MarkdownExporter, DocxExporter, PdfExporter

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Bid Response Proposal Generator Dashboard")

# Global generation state
class GenerationState:
    def __init__(self):
        self.status = "idle"  # idle, generating, completed, error
        self.message = ""
        self.progress = 0.0
        self.document: Optional[ProposalDocument] = None
        self.error_msg = ""
        self.output_dir = "output"
        
        # Paths to exported files
        self.docx_path = ""
        self.pdf_path = ""
        self.md_path = ""

state = GenerationState()

# Ensure output directory exists
os.makedirs(state.output_dir, exist_ok=True)

class GenerateRequest(BaseModel):
    model: str = "llama3.2:3b"
    temperature: float = 0.2
    ollama_url: str = "http://localhost:11434"
    custom_system_prompt: Optional[str] = None

@app.get("/")
def read_root():
    return RedirectResponse(url="/static/index.html")

@app.get("/api/load-sample")
def load_sample():
    """Loads and returns the sample data."""
    sample_path = os.path.join(os.path.dirname(__file__), "sample_data.json")
    if not os.path.exists(sample_path):
        raise HTTPException(status_code=404, detail="sample_data.json not found")
    try:
        with open(sample_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse sample data: {e}")

@app.get("/api/status")
def get_status():
    """Returns the current background generation status."""
    return {
        "status": state.status,
        "message": state.message,
        "progress": state.progress,
        "error_msg": state.error_msg,
        "has_document": state.document is not None
    }

async def run_generation_task(req: GenerateRequest, questions_data: List[Dict[str, Any]], lib_data: List[Dict[str, Any]]):
    """Async background task that runs the proposal generator and exports files."""
    try:
        state.status = "generating"
        state.progress = 0.0
        state.message = "Initializing generator..."
        state.document = None
        state.error_msg = ""
        
        # Convert raw questions data to models
        questions = []
        for q in questions_data:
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

        # Initialize Generator
        generator = ProposalGenerator(ollama_url=req.ollama_url, model_name=req.model)
        
        def progress_callback(msg: str, pct: float):
            state.message = msg
            state.progress = pct

        # Run pipeline
        doc = await generator.generate_proposal(
            questions=questions,
            full_library=lib_data,
            progress_callback=progress_callback,
            temperature=req.temperature
        )

        state.document = doc
        
        # Export files
        state.message = "Exporting files to disk..."
        
        # MD
        state.md_path = os.path.join(state.output_dir, "proposal.md")
        md_content = MarkdownExporter.export(doc)
        with open(state.md_path, "w", encoding="utf-8") as f:
            f.write(md_content)
            
        # DOCX
        state.docx_path = os.path.join(state.output_dir, "proposal.docx")
        DocxExporter.export(doc, state.docx_path)
        
        # PDF
        state.pdf_path = os.path.join(state.output_dir, "proposal.pdf")
        PdfExporter.export(doc, state.pdf_path)

        state.progress = 1.0
        state.message = "Generation & Export completed successfully!"
        state.status = "completed"

    except Exception as e:
        logger.exception("Error during background generation")
        state.status = "error"
        state.error_msg = str(e)
        state.message = f"Failed: {state.error_msg}"

@app.post("/api/generate")
def generate_proposal_endpoint(background_tasks: BackgroundTasks, req: GenerateRequest = Body(...)):
    """Triggers the proposal generation process."""
    if state.status == "generating":
        raise HTTPException(status_code=400, detail="Generation already in progress")
        
    # Load raw data to generate from
    sample_path = os.path.join(os.path.dirname(__file__), "sample_data.json")
    if not os.path.exists(sample_path):
        raise HTTPException(status_code=500, detail="sample_data.json is missing. Please run the CLI or generate mock data script first.")
        
    with open(sample_path, "r", encoding="utf-8") as f:
        raw_data = json.load(f)
        
    background_tasks.add_task(
        run_generation_task, 
        req, 
        raw_data["questions"], 
        raw_data["capability_library"]
    )
    return {"status": "started"}

@app.get("/api/preview")
def get_preview():
    """Returns the generated document object for rendering preview in dashboard."""
    if not state.document:
        raise HTTPException(status_code=404, detail="No generated document available")
    return state.document

@app.get("/api/download/{file_format}")
def download_file(file_format: str):
    """Downloads the generated files (docx, pdf, markdown)."""
    if not state.document:
        raise HTTPException(status_code=404, detail="No generated document available. Generate first.")
        
    if file_format == "docx":
        if os.path.exists(state.docx_path):
            return FileResponse(state.docx_path, filename="proposal.docx", media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    elif file_format == "pdf":
        if os.path.exists(state.pdf_path):
            return FileResponse(state.pdf_path, filename="proposal.pdf", media_type="application/pdf")
    elif file_format == "markdown":
        if os.path.exists(state.md_path):
            return FileResponse(state.md_path, filename="proposal.md", media_type="text/markdown")
            
    raise HTTPException(status_code=404, detail=f"File not found on disk for format '{file_format}'")

# Mount static files folder
static_dir = os.path.join(os.path.dirname(__file__), "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")
