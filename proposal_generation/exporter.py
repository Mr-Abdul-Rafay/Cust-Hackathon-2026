import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from fpdf import FPDF
from fpdf.fonts import FontFace
from models import ProposalDocument

# Define Color Palette for Professional Styling
COLOR_PRIMARY = RGBColor(12, 35, 64)       # Deep Navy
COLOR_SECONDARY = RGBColor(0, 150, 136)    # Teal
COLOR_DARK_TEXT = RGBColor(51, 51, 51)     # Charcoal
COLOR_LIGHT_BG = "F4F6F8"                  # Warm Off-White
HEX_PRIMARY = "0C2340"
HEX_SECONDARY = "009688"
HEX_LIGHT_BG = "F4F6F8"

class MarkdownExporter:
    @staticmethod
    def export(doc: ProposalDocument) -> str:
        """Generates structured Markdown representation of the proposal."""
        md = []
        md.append(f"# {doc.title}\n")
        md.append("## Executive Summary\n")
        md.append(f"{doc.executive_summary}\n")
        md.append("---")
        
        md.append("## Technical Responses\n")
        for idx, tr in enumerate(doc.technical_responses):
            md.append(f"### {idx+1}. Section {tr.section}: {tr.question_id}")
            md.append(f"**RFP Requirement:** *{tr.question_text}*\n")
            md.append(f"{tr.answer_text}\n")
            md.append(f"*Evidence mapped: {', '.join(tr.matched_capabilities)}*\n")
            md.append("---")
            
        md.append("## Compliance Matrix\n")
        md.append("| Section | Requirement | Compliance Status | Evidence / Capability Reference |")
        md.append("| --- | --- | --- | --- |")
        for row in doc.compliance_matrix:
            md.append(f"| {row.section} | {row.requirement} | **{row.compliance_status}** | {row.evidence} |")
        md.append("\n---")
        
        md.append("## Company Overview & Key Capabilities\n")
        for idx, cap in enumerate(doc.company_overview):
            md.append(f"### {idx+1}. {cap.title}")
            md.append(f"- **Client:** {cap.client}")
            md.append(f"- **Contract Value:** {cap.contract_value}")
            md.append(f"- **Key Certifications:** {', '.join(cap.certifications) if cap.certifications else 'N/A'}")
            md.append(f"{cap.description}\n")
            
        return "\n".join(md)

class DocxExporter:
    @staticmethod
    def set_cell_background(cell, fill_hex: str):
        """Sets the background color of a table cell."""
        tcPr = cell._tc.get_or_add_tcPr()
        shading_xml = f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'
        tcPr.append(parse_xml(shading_xml))

    @staticmethod
    def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
        """Sets the padding of a table cell in twentieths of a point (dxa)."""
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = OxmlElement('w:tcMar')
        for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
            node = OxmlElement(f'w:{m}')
            node.set(qn('w:w'), str(val))
            node.set(qn('w:type'), 'dxa')
            tcMar.append(node)
        tcPr.append(tcMar)

    @classmethod
    def export(cls, doc: ProposalDocument, file_path: str):
        """Generates a professionally styled DOCX document."""
        word_doc = Document()
        
        # Page Setup (Margins)
        for section in word_doc.sections:
            section.top_margin = Inches(1.0)
            section.bottom_margin = Inches(1.0)
            section.left_margin = Inches(1.0)
            section.right_margin = Inches(1.0)
            
            # Header and Footer Setup
            header = section.header
            header_p = header.paragraphs[0]
            header_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            header_run = header_p.add_run("AI Bid Response Engine | Proposal Submission")
            header_run.font.name = 'Calibri'
            header_run.font.size = Pt(8.5)
            header_run.font.color.rgb = RGBColor(128, 128, 128)
            
            footer = section.footer
            footer_p = footer.paragraphs[0]
            footer_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            footer_run = footer_p.add_run("CONFIDENTIAL & PROPRIETARY")
            footer_run.font.name = 'Calibri'
            footer_run.font.size = Pt(8.5)
            footer_run.font.bold = True
            footer_run.font.color.rgb = RGBColor(128, 128, 128)

        # Style configurations
        style_normal = word_doc.styles['Normal']
        style_normal.font.name = 'Calibri'
        style_normal.font.size = Pt(11)
        style_normal.font.color.rgb = COLOR_DARK_TEXT
        style_normal.paragraph_format.line_spacing = 1.15
        style_normal.paragraph_format.space_after = Pt(8)

        # Title Block
        title_p = word_doc.add_paragraph()
        title_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        title_run = title_p.add_run(doc.title)
        title_run.font.name = 'Calibri Light'
        title_run.font.size = Pt(28)
        title_run.font.bold = True
        title_run.font.color.rgb = COLOR_PRIMARY
        title_p.paragraph_format.space_after = Pt(24)

        # 1. Executive Summary
        h1 = word_doc.add_paragraph()
        h1_run = h1.add_run("Executive Summary")
        h1_run.font.size = Pt(20)
        h1_run.font.bold = True
        h1_run.font.color.rgb = COLOR_PRIMARY
        h1.paragraph_format.space_before = Pt(18)
        h1.paragraph_format.space_after = Pt(12)
        h1.paragraph_format.keep_with_next = True
        
        # Custom border style underneath heading (via XML manipulation for a nice accent line)
        pPr = h1._p.get_or_add_pPr()
        pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="18" w:space="4" w:color="{HEX_PRIMARY}"/></w:pBdr>')
        pPr.append(pBdr)

        word_doc.add_paragraph(doc.executive_summary)
        
        # Page Break
        word_doc.add_page_break()

        # 2. Technical Responses
        h2 = word_doc.add_paragraph()
        h2_run = h2.add_run("Technical Responses")
        h2_run.font.size = Pt(20)
        h2_run.font.bold = True
        h2_run.font.color.rgb = COLOR_PRIMARY
        h2.paragraph_format.space_before = Pt(18)
        h2.paragraph_format.space_after = Pt(12)
        h2.paragraph_format.keep_with_next = True
        pPr = h2._p.get_or_add_pPr()
        pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="18" w:space="4" w:color="{HEX_PRIMARY}"/></w:pBdr>')
        pPr.append(pBdr)

        for idx, tr in enumerate(doc.technical_responses):
            # Question Heading
            q_head = word_doc.add_paragraph()
            qh_run = q_head.add_run(f"Section {tr.section}: {tr.question_id}")
            qh_run.font.size = Pt(14)
            qh_run.font.bold = True
            qh_run.font.color.rgb = COLOR_SECONDARY
            q_head.paragraph_format.space_before = Pt(14)
            q_head.paragraph_format.space_after = Pt(6)
            q_head.paragraph_format.keep_with_next = True
            
            # Question text box (Callout style)
            callout = word_doc.add_table(rows=1, cols=1)
            callout.autofit = False
            callout.columns[0].width = Inches(6.5)
            cell = callout.cell(0, 0)
            cls.set_cell_background(cell, HEX_LIGHT_BG)
            cls.set_cell_margins(cell, top=140, bottom=140, left=180, right=180)
            
            # Left border accent on callout
            tcPr = cell._tc.get_or_add_tcPr()
            tcBorders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:left w:val="single" w:sz="24" w:space="0" w:color="{HEX_PRIMARY}"/><w:top w:val="none"/><w:right w:val="none"/><w:bottom w:val="none"/></w:tcBorders>')
            tcPr.append(tcBorders)
            
            cp = cell.paragraphs[0]
            cp_run = cp.add_run(f"Requirement: {tr.question_text}")
            cp_run.font.italic = True
            cp_run.font.size = Pt(10)
            cp.paragraph_format.space_after = Pt(0)
            
            word_doc.add_paragraph("")  # Spacing
            
            # Answer text
            word_doc.add_paragraph(tr.answer_text)
            
            # Evidence reference
            ev_p = word_doc.add_paragraph()
            ev_run = ev_p.add_run(f"Mapped Capabilities: {', '.join(tr.matched_capabilities)}")
            ev_run.font.size = Pt(9.5)
            ev_run.font.italic = True
            ev_run.font.color.rgb = RGBColor(120, 120, 120)
            ev_p.paragraph_format.space_after = Pt(18)
            
        # Page Break
        word_doc.add_page_break()

        # 3. Compliance Matrix
        h3 = word_doc.add_paragraph()
        h3_run = h3.add_run("Compliance Matrix")
        h3_run.font.size = Pt(20)
        h3_run.font.bold = True
        h3_run.font.color.rgb = COLOR_PRIMARY
        h3.paragraph_format.space_before = Pt(18)
        h3.paragraph_format.space_after = Pt(12)
        h3.paragraph_format.keep_with_next = True
        pPr = h3._p.get_or_add_pPr()
        pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="18" w:space="4" w:color="{HEX_PRIMARY}"/></w:pBdr>')
        pPr.append(pBdr)

        # Build table
        table = word_doc.add_table(rows=1, cols=4)
        table.style = 'Light Shading Accent 1'
        hdr_cells = table.rows[0].cells
        hdr_titles = ["Section", "RFP Requirement", "Status", "Compliance Evidence"]
        col_widths = [Inches(1.0), Inches(2.0), Inches(1.0), Inches(2.5)]
        
        for k, title in enumerate(hdr_titles):
            hdr_cells[k].text = title
            cls.set_cell_background(hdr_cells[k], HEX_PRIMARY)
            cls.set_cell_margins(hdr_cells[k], top=120, bottom=120, left=120, right=120)
            p = hdr_cells[k].paragraphs[0]
            run = p.runs[0]
            run.font.bold = True
            run.font.color.rgb = RGBColor(255, 255, 255)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if k == 2 else WD_ALIGN_PARAGRAPH.LEFT

        for item in doc.compliance_matrix:
            row_cells = table.add_row().cells
            row_cells[0].text = item.section
            row_cells[1].text = item.requirement
            row_cells[2].text = item.compliance_status
            row_cells[3].text = item.evidence
            
            # Text alignment and formatting
            for k in range(4):
                cls.set_cell_margins(row_cells[k], top=100, bottom=100, left=100, right=100)
                p = row_cells[k].paragraphs[0]
                p.style = word_doc.styles['Normal']
                if k == 2:
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    run = p.runs[0]
                    run.font.bold = True
                    if item.compliance_status.lower() == "exceeds":
                        run.font.color.rgb = COLOR_SECONDARY
                    else:
                        run.font.color.rgb = COLOR_PRIMARY
                elif k == 0:
                    p.runs[0].font.bold = True
                    
        # Apply explicit column widths
        for row in table.rows:
            for idx, width in enumerate(col_widths):
                row.cells[idx].width = width

        # Page Break
        word_doc.add_paragraph("")  # Spacing
        word_doc.add_page_break()

        # 4. Company Overview
        h4 = word_doc.add_paragraph()
        h4_run = h4.add_run("Company Overview & Past Experience")
        h4_run.font.size = Pt(20)
        h4_run.font.bold = True
        h4_run.font.color.rgb = COLOR_PRIMARY
        h4.paragraph_format.space_before = Pt(18)
        h4.paragraph_format.space_after = Pt(12)
        h4.paragraph_format.keep_with_next = True
        pPr = h4._p.get_or_add_pPr()
        pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="18" w:space="4" w:color="{HEX_PRIMARY}"/></w:pBdr>')
        pPr.append(pBdr)

        for cap in doc.company_overview:
            c_p = word_doc.add_paragraph()
            c_run = c_p.add_run(cap.title)
            c_run.font.size = Pt(13)
            c_run.font.bold = True
            c_run.font.color.rgb = COLOR_SECONDARY
            c_p.paragraph_format.space_before = Pt(10)
            c_p.paragraph_format.space_after = Pt(4)
            c_p.paragraph_format.keep_with_next = True
            
            # Project details metadata
            meta_p = word_doc.add_paragraph()
            meta_p.paragraph_format.space_after = Pt(4)
            r1 = meta_p.add_run("Client: ")
            r1.font.bold = True
            meta_p.add_run(f"{cap.client}  |  ")
            r2 = meta_p.add_run("Contract Value: ")
            r2.font.bold = True
            meta_p.add_run(f"{cap.contract_value}  |  ")
            r3 = meta_p.add_run("Certifications: ")
            r3.font.bold = True
            meta_p.add_run(", ".join(cap.certifications) if cap.certifications else "N/A")
            meta_p.runs[0].font.size = Pt(9.5)
            for run in meta_p.runs:
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(100, 100, 100)
            
            word_doc.add_paragraph(cap.description)

        # Save document
        word_doc.save(file_path)


class CustomPDF(FPDF):
    def header(self):
        # Select Arial bold 8
        self.set_font('Helvetica', 'B', 8)
        # Gray color
        self.set_text_color(128, 128, 128)
        # Title
        self.cell(0, 10, 'AI Bid Response Engine | Proposal Submission', border=0, align='R')
        self.ln(10)
        # Accent rule
        self.set_draw_color(12, 35, 64)
        self.set_line_width(0.5)
        self.line(10, 18, 200, 18)

    def footer(self):
        # Position at 1.5 cm from bottom
        self.set_y(-15)
        # Select Arial italic 8
        self.set_font('Helvetica', 'I', 8)
        # Gray color
        self.set_text_color(128, 128, 128)
        # Confidential tag
        self.cell(0, 10, 'CONFIDENTIAL & PROPRIETARY', border=0, align='L')
        # Page number
        self.set_x(-30)
        self.cell(0, 10, f'Page {self.page_no()}', border=0, align='R')


class PdfExporter:
    @classmethod
    def export(cls, doc: ProposalDocument, file_path: str):
        """Generates a professionally styled PDF document using fpdf2."""
        pdf = CustomPDF()
        pdf.set_auto_page_break(auto=True, margin=20)
        
        # Cover Page or Main Page Title
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 24)
        pdf.set_text_color(12, 35, 64)  # COLOR_PRIMARY (Navy)
        pdf.ln(15)
        pdf.multi_cell(0, 12, doc.title)
        pdf.ln(10)
        
        # Section 1. Executive Summary
        pdf.set_font('Helvetica', 'B', 16)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(0, 10, '1. Executive Summary', ln=True)
        pdf.ln(3)
        
        pdf.set_font('Helvetica', '', 10)
        pdf.set_text_color(51, 51, 51)  # Charcoal
        pdf.multi_cell(0, 6, doc.executive_summary)
        pdf.ln(10)
        
        # Section 2. Technical Responses
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 16)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(0, 10, '2. Technical Responses', ln=True)
        pdf.ln(5)
        
        for idx, tr in enumerate(doc.technical_responses):
            pdf.set_font('Helvetica', 'B', 12)
            pdf.set_text_color(0, 150, 136)  # COLOR_SECONDARY (Teal)
            pdf.cell(0, 8, f'2.{idx+1} Section {tr.section}: {tr.question_id}', ln=True)
            pdf.ln(2)
            
            # Question box (shaded)
            pdf.set_font('Helvetica', 'I', 9.5)
            pdf.set_text_color(80, 80, 80)
            pdf.set_fill_color(244, 246, 248)  # Light BG
            pdf.set_draw_color(12, 35, 64)
            pdf.set_line_width(0.5)
            
            req_text = f"Requirement: {tr.question_text}"
            pdf.multi_cell(0, 5, req_text, border='L', fill=True)
            pdf.ln(3)
            
            # Answer text
            pdf.set_font('Helvetica', '', 10)
            pdf.set_text_color(51, 51, 51)
            pdf.multi_cell(0, 6, tr.answer_text)
            pdf.ln(2)
            
            # Evidence
            pdf.set_font('Helvetica', 'I', 8.5)
            pdf.set_text_color(120, 120, 120)
            pdf.cell(0, 5, f"Mapped Evidence: {', '.join(tr.matched_capabilities)}", ln=True)
            pdf.ln(8)
            
        # Section 3. Compliance Matrix
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 16)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(0, 10, '3. Compliance Matrix', ln=True)
        pdf.ln(5)
        
        # Build compliance table using the built-in fpdf2 table class
        pdf.set_font('Helvetica', '', 9)
        
        headers = ["Section", "Requirement", "Status", "Compliance Evidence"]
        table_data = [headers]
        for item in doc.compliance_matrix:
            table_data.append([
                item.section,
                item.requirement,
                item.compliance_status,
                item.evidence
            ])
            
        # Define table cell styling using FontFace
        header_style = FontFace(color=(255, 255, 255), fill_color=(12, 35, 64), emphasis="B")
        normal_style = FontFace(color=(51, 51, 51))
        compliant_style = FontFace(color=(12, 35, 64), emphasis="B")
        exceeds_style = FontFace(color=(0, 150, 136), emphasis="B")

        with pdf.table(
            col_widths=(20, 40, 20, 70), 
            text_align=("LEFT", "LEFT", "CENTER", "LEFT"),
            line_height=5,
            padding=3
        ) as table:
            for i, row in enumerate(table_data):
                row_cells = table.row()
                for j, text in enumerate(row):
                    if i == 0:
                        row_cells.cell(text, style=header_style)
                    else:
                        if j == 2:
                            cell_style = exceeds_style if text.lower() == "exceeds" else compliant_style
                            row_cells.cell(text, style=cell_style)
                        else:
                            row_cells.cell(text, style=normal_style)
                        
        pdf.ln(10)
        
        # Section 4. Company Overview
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 16)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(0, 10, '4. Company Overview & Past Experience', ln=True)
        pdf.ln(5)
        
        for cap in doc.company_overview:
            pdf.set_font('Helvetica', 'B', 12)
            pdf.set_text_color(0, 150, 136)
            pdf.cell(0, 8, cap.title, ln=True)
            
            # Metadata row
            pdf.set_font('Helvetica', 'B', 8.5)
            pdf.set_text_color(100, 100, 100)
            meta_str = f"Client: {cap.client}  |  Value: {cap.contract_value}  |  Certifications: {', '.join(cap.certifications) if cap.certifications else 'N/A'}"
            pdf.cell(0, 5, meta_str, ln=True)
            pdf.ln(1.5)
            
            # Description
            pdf.set_font('Helvetica', '', 10)
            pdf.set_text_color(51, 51, 51)
            pdf.multi_cell(0, 5.5, cap.description)
            pdf.ln(6)
            
        # Write PDF to file
        pdf.output(file_path)
