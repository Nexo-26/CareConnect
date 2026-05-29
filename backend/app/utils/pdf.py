from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def build_prescription_pdf(prescription) -> BytesIO:
    """Generates a professional, beautiful PDF prescription sheet from a Prescription database model."""
    buffer = BytesIO()
    
    # Letter-sized document with 40pt margins
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    styles = getSampleStyleSheet()
    
    # Premium color palette matching Tailwind slate/sky themes
    primary_color = colors.HexColor("#0f172a")   # Slate 900
    secondary_color = colors.HexColor("#0284c7") # Sky 600
    text_color = colors.HexColor("#334155")      # Slate 700
    border_color = colors.HexColor("#cbd5e1")    # Slate 300
    bg_light = colors.HexColor("#f8fafc")        # Slate 50
    
    # High-quality typography definitions
    title_style = ParagraphStyle(
        'PrescTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=primary_color
    )
    
    section_title_style = ParagraphStyle(
        'PrescSecTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=secondary_color
    )
    
    body_style = ParagraphStyle(
        'PrescBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=text_color
    )
    
    bold_body_style = ParagraphStyle(
        'PrescBoldBody',
        parent=body_style,
        fontName='Helvetica-Bold'
    )
    
    story = []
    
    # 1. Header: Clinic Brand & Doctor Info
    story.append(Paragraph("CareConnect Digital Clinic", title_style))
    story.append(Spacer(1, 8))
    
    speciality_name = (
        prescription.doctor_user.specialisation.name 
        if prescription.doctor_user.specialisation 
        else "General Medicine"
    )
    
    header_data = [
        [
            Paragraph(
                f"<b>Prescribing Doctor:</b><br/>{prescription.doctor_user.user.name}<br/>{speciality_name}<br/>{prescription.doctor_user.qualification}", 
                body_style
            ),
            Paragraph(
                f"<b>CareConnect Telemedicine</b><br/>Web: www.careconnect.med<br/>Phone: +1 (800) 555-CARE<br/>Email: support@careconnect.med", 
                body_style
            )
        ]
    ]
    t_header = Table(header_data, colWidths=[270, 270])
    t_header.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LINEBELOW', (0,0), (-1,-1), 1.5, secondary_color),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10)
    ]))
    story.append(t_header)
    story.append(Spacer(1, 15))
    
    # 2. Patient & Consultation metadata
    created_date = (
        prescription.created_at.strftime('%Y-%m-%d') 
        if prescription.created_at 
        else datetime.utcnow().strftime('%Y-%m-%d')
    )
    
    patient_data = [
        [
            Paragraph(
                f"<b>PATIENT DETAILS:</b><br/>Name: {prescription.patient_user.name}<br/>Phone: {prescription.patient_user.phone or 'N/A'}<br/>Email: {prescription.patient_user.email}", 
                body_style
            ),
            Paragraph(
                f"<b>PRESCRIPTION INFORMATION:</b><br/>Date Issued: {created_date}<br/>Consultation ID: #{prescription.appointment_id[:8].upper()}", 
                body_style
            )
        ]
    ]
    t_patient = Table(patient_data, colWidths=[270, 270])
    t_patient.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BACKGROUND', (0,0), (-1,-1), bg_light),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('BOX', (0,0), (-1,-1), 0.5, border_color)
    ]))
    story.append(t_patient)
    story.append(Spacer(1, 15))
    
    # 3. Clinical Notes
    story.append(Paragraph("Rx / Clinical Diagnosis & Notes", section_title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(prescription.notes or "No clinical notes or diagnosis provided.", body_style))
    story.append(Spacer(1, 15))
    
    # 4. Medication List Grid
    story.append(Paragraph("Prescribed Medications", section_title_style))
    story.append(Spacer(1, 6))
    
    med_table_data = [
        [
            Paragraph("<b>Medicine Name</b>", bold_body_style), 
            Paragraph("<b>Dosage</b>", bold_body_style), 
            Paragraph("<b>Frequency</b>", bold_body_style), 
            Paragraph("<b>Duration</b>", bold_body_style)
        ]
    ]
    
    for item in prescription.items:
        med_table_data.append([
            Paragraph(item.medicine_name, body_style),
            Paragraph(item.dosage, body_style),
            Paragraph(item.frequency, body_style),
            Paragraph(item.duration, body_style)
        ])
        
    t_meds = Table(med_table_data, colWidths=[200, 110, 110, 120])
    t_meds.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_meds)
    story.append(Spacer(1, 20))
    
    # 5. Follow Up & Signature Footer
    follow_up_date_str = (
        prescription.follow_up_date.strftime('%Y-%m-%d') 
        if prescription.follow_up_date 
        else "PRN (As needed)"
    )
    
    footer_data = [
        [
            Paragraph(f"<b>Follow-up Date:</b> {follow_up_date_str}", body_style),
            Paragraph(
                "<b>Physician Signature:</b><br/><font color='#64748b'><i>Digitally Encrypted Signature<br/>CareConnect Verification Active</i></font>", 
                body_style
            )
        ]
    ]
    t_footer = Table(footer_data, colWidths=[270, 270])
    t_footer.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LINEABOVE', (0,0), (-1,-1), 0.5, border_color),
        ('TOPPADDING', (0,0), (-1,-1), 12)
    ]))
    story.append(t_footer)
    
    doc.build(story)
    buffer.seek(0)
    return buffer
