# Layer 5: Proposal Generation Module

This module forms the **Proposal Generation** tier of an AI Bid Response Engine. It takes RFP questions and retrieved capability evidence (mapped to past corporate projects), queries a local Ollama model to generate customized bid responses, synthesizes an Executive Summary, constructs a Compliance Matrix, compiles a Company Overview of top projects, and exports everything to Markdown, Microsoft Word (DOCX), and PDF formats.

---

## Key Features

1. **Structured Bid Writing**: Generates professional, compliant bid answers (200-300 words each) using custom prompt templates that map capability evidence to RFP requirements.
2. **Executive Synthesis**: Builds a comprehensive Executive Summary overview representing the complete proposal response.
3. **Compliance Matrix**: Automatically evaluates compliance status and constructs a tabular compliance alignment mapping.
4. **Professional Multi-Format Exporters**:
   - **Markdown**: Formatted with clear hierarchies for quick preview.
   - **Microsoft Word (DOCX)**: Styled according to corporate design standards, featuring professional font hierarchies, headers/footers, padded custom-shaded callouts for questions, and structured tables with custom headers.
   - **PDF**: Pure-Python layout generation (no external binaries required) with custom headers, footer pagination, and cell grids.
5. **Interactive Web Dashboard**: A modern, glassmorphic dark-theme UI to visually review inputs, customize generation parameters (temperature, model, URL), inspect logs in real-time, view live rendered previews, and download outputs.

---

## Setup & Installation

### 1. Prerequisites
- **Python 3.12**
- **Ollama** installed and running on your system with the **llama3.2:3b** model downloaded:
  ```bash
  ollama run llama3.2:3b
  ```

### 2. Install Dependencies
Install the required packages using pip:
```bash
py -3.12 -m pip install -r proposal_generation/requirements.txt
```

### 3. Generate Sample Data
Generate the sample data library containing 50 mock projects and 5 RFP questions matched with relevant evidence:
```bash
py -3.12 proposal_generation/generate_sample_data.py
```

---

## Usage Guide

### Option A: Command Line Interface (CLI)

To run the proposal generation pipeline from the command line:

```bash
py -3.12 -m proposal_generation.cli --input proposal_generation/sample_data.json --output-dir output --model llama3.2:3b
```

#### CLI Parameters:
* `--input`: Path to input RFP JSON data (defaults to `proposal_generation/sample_data.json`).
* `--output-dir`: Folder to write output files (defaults to `output/`).
* `--model`: Ollama model identifier (defaults to `llama3.2:3b`).
* `--ollama-url`: Endpoint address of local Ollama server (defaults to `http://localhost:11434`).
* `--temperature`: Sampling temperature (defaults to `0.2`).

The CLI outputs three files in the output folder:
1. `output/proposal.md`
2. `output/proposal.docx`
3. `output/proposal.pdf`

---

### Option B: Interactive Web Dashboard

To run the interactive web interface:

1. **Launch the FastAPI Server**:
   ```bash
   py -3.12 -m uvicorn proposal_generation.app:app --host 127.0.0.1 --port 8000
   ```
2. **Open Dashboard**:
   Open your browser and navigate to: [http://localhost:8000](http://localhost:8000)

3. **How to Use**:
   * **Configure**: Update model names, temperature, and endpoints from the left config panel.
   * **Inspect**: Review the RFP questions and see what capability evidence was retrieved. Click on the "Capability Library" tab to browse all 50 projects.
   * **Generate**: Click **Generate Proposal**. The logs panel will show real-time progress as it calls Ollama.
   * **Preview**: Once complete, the generated response will render under the preview tabs. You can view the full text, check the Compliance Matrix table, and read the top 5 Company Overview.
   * **Download**: Click on the **DOCX**, **PDF**, or **Markdown** buttons in the preview pane to download the generated files.

---

## Module File Structure

* `requirements.txt`: Specifies Python library dependencies.
* `models.py`: Pydantic models mapping RFP questions, capability matches, and proposal documents.
* `generator.py`: Ollama API client connector and prompt template compilers.
* `exporter.py`: Exporters for Markdown, styled DOCX (Microsoft Word), and PDF.
* `generate_sample_data.py` & `sample_data.json`: Creates mock capabilities library and questions evidence.
* `cli.py`: Terminal execution entry point.
* `app.py`: FastAPI server configuration.
* `static/`: Contains dashboard web assets (`index.html`, `style.css`, `app.js`).
