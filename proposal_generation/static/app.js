document.addEventListener("DOMContentLoaded", () => {
    // DOM Cache
    const tabButtons = document.querySelectorAll(".tabs-header .tab-btn");
    const questionsList = document.getElementById("questions-list");
    const libraryList = document.getElementById("library-list");
    const librarySearch = document.getElementById("library-search");
    const btnGenerate = document.getElementById("btn-generate");
    
    const statusLabel = document.getElementById("generator-status-label");
    const progressNum = document.getElementById("generator-progress-num");
    const progressBar = document.getElementById("generator-progress-bar");
    const progressMsg = document.getElementById("generator-msg");
    const logWindow = document.getElementById("log-window-content");
    const btnClearLogs = document.getElementById("btn-clear-logs");
    
    const previewContent = document.getElementById("preview-content");
    const complianceMatrixBody = document.getElementById("compliance-matrix-body");
    const overviewContent = document.getElementById("overview-content");
    const downloadBtns = document.querySelectorAll(".btn-download");
    const ollamaStatusText = document.getElementById("ollama-status-text");
    const statusDot = document.querySelector(".connection-status .status-dot");

    let rfpData = null;
    let pollInterval = null;

    // Initialize Tabs
    setupTabs();

    // Load initial sample data
    loadSampleData();

    // Check Ollama connection on start
    checkOllamaConnection();

    // Event listeners
    btnGenerate.addEventListener("click", triggerGeneration);
    btnClearLogs.addEventListener("click", () => {
        logWindow.innerHTML = '<div class="log-entry system">[System] Logs cleared.</div>';
    });

    downloadBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const format = btn.getAttribute("data-format");
            window.open(`/api/download/${format}`, "_blank");
        });
    });

    librarySearch.addEventListener("input", filterLibrary);

    // FUNCTIONS

    function setupTabs() {
        tabButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const parent = btn.parentElement;
                const container = btn.closest(".card");
                
                // Remove active from sibling tabs and contents
                parent.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                
                const tabId = btn.getAttribute("data-tab");
                container.querySelectorAll(".tab-content").forEach(content => {
                    if (content.id === tabId) {
                        content.classList.add("active");
                    } else {
                        content.classList.remove("active");
                    }
                });
            });
        });
    }

    async function loadSampleData() {
        try {
            const res = await fetch("/api/load-sample");
            if (!res.ok) throw new Error("Could not load sample data");
            rfpData = await res.json();
            
            renderQuestions(rfpData.questions);
            renderLibrary(rfpData.capability_library);
            addLog("System", "Sample data loaded successfully.");
        } catch (err) {
            console.error(err);
            questionsList.innerHTML = `<div class="error-msg text-center">Failed to load sample data: ${err.message}</div>`;
            libraryList.innerHTML = `<div class="error-msg text-center">Failed to load library data.</div>`;
            addLog("Error", `Failed to load sample data: ${err.message}`);
        }
    }

    async function checkOllamaConnection() {
        const ollamaUrl = document.getElementById("config-url").value;
        const modelName = document.getElementById("config-model").value;
        
        try {
            // Using backend or direct fetch with a timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);
            
            const res = await fetch(`${ollamaUrl}/api/tags`, { signal: controller.signal });
            clearTimeout(timeoutId);
            
            if (res.ok) {
                const data = await res.json();
                const models = data.models || [];
                const modelExists = models.some(m => m.name.startsWith(modelName));
                
                if (modelExists) {
                    ollamaStatusText.innerText = `Ollama: Ready (${modelName})`;
                    statusDot.className = "status-dot green";
                    addLog("System", `Ollama found. Model '${modelName}' is available.`);
                } else {
                    ollamaStatusText.innerText = `Ollama: Connected (Model '${modelName}' not loaded)`;
                    statusDot.className = "status-dot yellow";
                    addLog("Warning", `Ollama is running, but model '${modelName}' was not found. Please pull it using 'ollama pull ${modelName}'.`);
                }
            } else {
                throw new Error("HTTP error checking Ollama tags");
            }
        } catch (err) {
            console.warn("Direct Ollama fetch failed (possibly CORS or offline). Pinging via simple fetch target...");
            ollamaStatusText.innerText = "Ollama: Service not detected";
            statusDot.className = "status-dot red";
            addLog("Warning", `Could not connect to Ollama directly at ${ollamaUrl}. Make sure Ollama server is running.`);
        }
    }

    function renderQuestions(questions) {
        questionsList.innerHTML = "";
        questions.forEach(q => {
            const card = document.createElement("div");
            card.className = "question-item";
            
            let evidenceHtml = "";
            q.relevant_capabilities.forEach(ev => {
                evidenceHtml += `
                    <div class="q-ev-item">
                        <div class="ev-header-row">
                            <span class="ev-project-title">${ev.title}</span>
                            <span class="ev-score">Score: ${ev.similarity_score}</span>
                        </div>
                        <div class="ev-description">${ev.description}</div>
                        <div class="ev-meta-row">
                            <span>Client: ${ev.client} (${ev.year})</span>
                            <span>Value: ${ev.contract_value}</span>
                            ${ev.certifications.map(c => `<span class="ev-meta-cert">${c}</span>`).join("")}
                        </div>
                    </div>
                `;
            });

            card.innerHTML = `
                <div class="q-header">
                    <span class="q-id">${q.question_id}</span>
                    <span class="q-section">${q.section}</span>
                </div>
                <div class="q-text">${q.question_text}</div>
                <div class="q-evidence-box">
                    <div class="q-ev-title">Retrieved Capability Evidence:</div>
                    ${evidenceHtml}
                </div>
            `;
            questionsList.appendChild(card);
        });
    }

    function renderLibrary(library) {
        libraryList.innerHTML = "";
        library.forEach(p => {
            const item = document.createElement("div");
            item.className = "library-item";
            item.setAttribute("data-search", `${p.title} ${p.client} ${p.description} ${p.certifications.join(" ")}`.toLowerCase());
            
            const certTags = p.certifications.map(c => `<span class="lib-cert-tag">${c}</span>`).join("");

            item.innerHTML = `
                <div class="lib-header">
                    <span class="lib-title">${p.title}</span>
                    <span class="lib-value">${p.contract_value}</span>
                </div>
                <div class="lib-meta">
                    <span>Client: ${p.client} (${p.year})</span>
                </div>
                <div class="lib-desc">${p.description}</div>
                <div class="lib-certs">
                    ${certTags}
                </div>
            `;
            libraryList.appendChild(item);
        });
    }

    function filterLibrary() {
        const query = librarySearch.value.toLowerCase().strip();
        const items = libraryList.querySelectorAll(".library-item");
        
        items.forEach(item => {
            const text = item.getAttribute("data-search");
            if (text.includes(query)) {
                item.style.display = "block";
            } else {
                item.style.display = "none";
            }
        });
    }

    async function triggerGeneration() {
        const model = document.getElementById("config-model").value;
        const temp = parseFloat(document.getElementById("config-temp").value);
        const url = document.getElementById("config-url").value;

        // Reset UI
        btnGenerate.disabled = true;
        downloadBtns.forEach(btn => btn.disabled = true);
        addLog("System", `Starting proposal generation job targeting model ${model}...`);
        
        try {
            const res = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: model,
                    temperature: temp,
                    ollama_url: url
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Server error launching generation");
            }

            // Start polling status
            statusLabel.innerText = "Initializing generation pipeline...";
            progressNum.innerText = "0%";
            progressBar.style.width = "0%";
            progressMsg.innerText = "Running background worker...";
            
            startPolling();

        } catch (err) {
            console.error(err);
            btnGenerate.disabled = false;
            statusLabel.innerText = "Generation initiation failed";
            progressMsg.innerText = err.message;
            addLog("Error", `Generation failed to launch: ${err.message}`);
        }
    }

    function startPolling() {
        if (pollInterval) clearInterval(pollInterval);
        
        let lastMsg = "";
        
        pollInterval = setInterval(async () => {
            try {
                const res = await fetch("/api/status");
                if (!res.ok) throw new Error("Failed to check status");
                const data = await res.json();

                // Update Progress UI
                const pct = Math.round(data.progress * 100);
                progressNum.innerText = `${pct}%`;
                progressBar.style.width = `${pct}%`;
                progressMsg.innerText = data.message;

                // Log change of message
                if (data.message && data.message !== lastMsg) {
                    addLog("Info", data.message);
                    lastMsg = data.message;
                }

                if (data.status === "generating") {
                    statusLabel.innerText = "Generating proposal sections...";
                } else if (data.status === "completed") {
                    clearInterval(pollInterval);
                    statusLabel.innerText = "Proposal Generated Successfully!";
                    addLog("System", "Document generation completed successfully.");
                    btnGenerate.disabled = false;
                    
                    // Enable downloads
                    downloadBtns.forEach(btn => btn.disabled = false);
                    
                    // Load and render proposal preview
                    fetchAndRenderPreview();
                } else if (data.status === "error") {
                    clearInterval(pollInterval);
                    statusLabel.innerText = "Generation Pipeline Failed";
                    progressMsg.innerText = data.error_msg;
                    addLog("Error", `Pipeline encountered an error: ${data.error_msg}`);
                    btnGenerate.disabled = false;
                }
            } catch (err) {
                console.error(err);
                addLog("Error", `Status polling error: ${err.message}`);
            }
        }, 1200);
    }

    async function fetchAndRenderPreview() {
        try {
            const res = await fetch("/api/preview");
            if (!res.ok) throw new Error("Could not fetch preview document");
            const doc = await res.json();
            
            renderPreviewDocument(doc);
            renderComplianceMatrix(doc.compliance_matrix);
            renderCompanyOverview(doc.company_overview);
            
            // Auto switch to Preview Tab
            document.querySelector(".output-tabs button[data-tab='preview-tab']").click();
        } catch (err) {
            console.error(err);
            previewContent.innerHTML = `<div class="error-msg text-center">Failed to load generated preview: ${err.message}</div>`;
        }
    }

    function renderPreviewDocument(doc) {
        let techHtml = "";
        doc.technical_responses.forEach((tr, index) => {
            techHtml += `
                <div class="preview-section-item">
                    <h3>2.${index+1} Section ${tr.section}: ${tr.question_id}</h3>
                    <div class="question-quote"><strong>RFP Requirement:</strong> ${tr.question_text}</div>
                    <p>${formatParagraphs(tr.answer_text)}</p>
                    <div class="evidence-tag">Evidence Mapped: ${tr.matched_capabilities.join(", ")}</div>
                </div>
                <hr style="border: 0; border-top: 1px solid var(--border-light); margin: 24px 0;">
            `;
        });

        previewContent.innerHTML = `
            <div class="preview-document">
                <h1>${doc.title}</h1>
                
                <h2>1. Executive Summary</h2>
                <p>${formatParagraphs(doc.executive_summary)}</p>
                
                <hr style="border: 0; border-top: 1px solid var(--border-light); margin: 24px 0;">
                
                <h2>2. Technical Responses</h2>
                ${techHtml}
            </div>
        `;
    }

    function renderComplianceMatrix(matrix) {
        complianceMatrixBody.innerHTML = "";
        if (matrix.length === 0) {
            complianceMatrixBody.innerHTML = `<tr><td colspan="4" class="text-center">No compliance items.</td></tr>`;
            return;
        }

        matrix.forEach(row => {
            const tr = document.createElement("tr");
            const badgeClass = row.compliance_status.toLowerCase() === "exceeds" ? "status-badge exceeds" : "status-badge compliant";
            
            tr.innerHTML = `
                <td><strong>${row.section}</strong></td>
                <td>${row.requirement}</td>
                <td class="text-center"><span class="${badgeClass}">${row.compliance_status}</span></td>
                <td>${row.evidence}</td>
            `;
            complianceMatrixBody.appendChild(tr);
        });
    }

    function renderCompanyOverview(overview) {
        overviewContent.innerHTML = "";
        if (overview.length === 0) {
            overviewContent.innerHTML = `<div class="empty-state"><p>No company overview projects available.</p></div>`;
            return;
        }

        overview.forEach((proj, idx) => {
            const item = document.createElement("div");
            item.className = "overview-project";
            
            item.innerHTML = `
                <h3>${idx+1}. ${proj.title}</h3>
                <div class="overview-project-meta">
                    <span>Client: ${proj.client}</span>
                    <span>Contract Value: ${proj.contract_value}</span>
                    <span>Certifications: ${proj.certifications.join(", ") || "N/A"}</span>
                </div>
                <div class="overview-project-desc">${proj.description}</div>
            `;
            overviewContent.appendChild(item);
        });
    }

    // UTILITIES

    function addLog(type, text) {
        const time = new Date().toLocaleTimeString();
        const entry = document.createElement("div");
        entry.className = `log-entry ${type.toLowerCase()}`;
        entry.innerText = `[${time}] [${type}] ${text}`;
        logWindow.appendChild(entry);
        logWindow.scrollTop = logWindow.scrollHeight;
    }

    function formatParagraphs(text) {
        if (!text) return "";
        return text.split("\n\n").map(para => para.trim().replace(/\n/g, "<br>")).join("</p><p>");
    }
});

// Helper polyfill
if (!String.prototype.strip) {
    String.prototype.strip = function() {
        return this.trim();
    };
}
