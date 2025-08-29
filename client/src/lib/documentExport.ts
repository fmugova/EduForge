import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import PptxGenJS from 'pptxgenjs';

export interface ExportResource {
  id: string;
  title: string;
  subject?: string;
  type: string;
  examBoard?: string;
  yearGroup?: string;
  description?: string;
  topic?: string;
  content?: any;
  createdAt: string;
}

export class DocumentExportService {
  
  // Export as PDF
  static async exportToPDF(resource: ExportResource): Promise<void> {
    const pdf = new jsPDF('p', 'mm', 'a4');
    let yPosition = 20;
    
    // Title
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(resource.title, 20, yPosition);
    yPosition += 15;
    
    // Metadata
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    if (resource.subject) {
      pdf.text(`Subject: ${resource.subject}`, 20, yPosition);
      yPosition += 8;
    }
    if (resource.examBoard) {
      pdf.text(`Exam Board: ${resource.examBoard}`, 20, yPosition);
      yPosition += 8;
    }
    if (resource.yearGroup) {
      pdf.text(`Year Group: ${resource.yearGroup}`, 20, yPosition);
      yPosition += 8;
    }
    
    pdf.text(`Type: ${resource.type.replace('_', ' ')}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Created: ${new Date(resource.createdAt).toLocaleDateString()}`, 20, yPosition);
    yPosition += 15;
    
    // Content
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any, index: number) => {
            // Check if we need a new page
            if (yPosition > 270) {
              pdf.addPage();
              yPosition = 20;
            }
            
            // Section title
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            const sectionTitle = section.title || section.name || `Section ${index + 1}`;
            pdf.text(sectionTitle, 20, yPosition);
            yPosition += 10;
            
            // Section content
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            if (section.content) {
              const lines = pdf.splitTextToSize(section.content, 170);
              pdf.text(lines, 20, yPosition);
              yPosition += lines.length * 5;
            }
            
            // Activities
            if (section.activities && section.activities.length > 0) {
              pdf.setFont('helvetica', 'bold');
              pdf.text('Activities:', 20, yPosition);
              yPosition += 7;
              pdf.setFont('helvetica', 'normal');
              
              section.activities.forEach((activity: any, actIndex: number) => {
                if (yPosition > 270) {
                  pdf.addPage();
                  yPosition = 20;
                }
                const activityText = `${actIndex + 1}. ${activity.title || activity.description || activity}`;
                const lines = pdf.splitTextToSize(activityText, 165);
                pdf.text(lines, 25, yPosition);
                yPosition += lines.length * 5 + 3;
              });
            }
            yPosition += 10;
          });
        } else if (parsedContent.questions) {
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Questions:', 20, yPosition);
          yPosition += 10;
          
          parsedContent.questions.forEach((q: any, index: number) => {
            if (yPosition > 260) {
              pdf.addPage();
              yPosition = 20;
            }
            
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'bold');
            const questionText = `${index + 1}. ${q.question || q.text}`;
            const questionLines = pdf.splitTextToSize(questionText, 170);
            pdf.text(questionLines, 20, yPosition);
            yPosition += questionLines.length * 5 + 3;
            
            // Options
            pdf.setFont('helvetica', 'normal');
            if (q.options) {
              q.options.forEach((opt: any, optIndex: number) => {
                const optionText = `   ${String.fromCharCode(97 + optIndex)}) ${opt}`;
                pdf.text(optionText, 20, yPosition);
                yPosition += 5;
              });
            }
            
            // Answer
            if (q.answer) {
              pdf.setFont('helvetica', 'italic');
              pdf.text(`   Answer: ${q.answer}`, 20, yPosition);
              yPosition += 7;
            }
            yPosition += 5;
          });
        }
      } catch (e) {
        // Fallback for unparseable content
        const lines = pdf.splitTextToSize(resource.content, 170);
        pdf.text(lines, 20, yPosition);
      }
    }
    
    // Download
    pdf.save(`${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
  }
  
  // Export as Word document
  static async exportToWord(resource: ExportResource): Promise<void> {
    const children: Paragraph[] = [];
    
    // Title
    children.push(new Paragraph({
      children: [new TextRun({ text: resource.title, bold: true, size: 32 })],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    }));
    
    children.push(new Paragraph({ text: '' })); // Empty line
    
    // Metadata
    const metadata: string[] = [];
    if (resource.subject) metadata.push(`Subject: ${resource.subject}`);
    if (resource.examBoard) metadata.push(`Exam Board: ${resource.examBoard}`);
    if (resource.yearGroup) metadata.push(`Year Group: ${resource.yearGroup}`);
    metadata.push(`Type: ${resource.type.replace('_', ' ')}`);
    metadata.push(`Created: ${new Date(resource.createdAt).toLocaleDateString()}`);
    
    metadata.forEach(item => {
      children.push(new Paragraph({
        children: [new TextRun({ text: item, size: 20 })],
      }));
    });
    
    children.push(new Paragraph({ text: '' })); // Empty line
    
    // Content
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any, index: number) => {
            // Section title
            const sectionTitle = section.title || section.name || `Section ${index + 1}`;
            children.push(new Paragraph({
              children: [new TextRun({ text: sectionTitle, bold: true, size: 24 })],
              heading: HeadingLevel.HEADING_1,
            }));
            
            // Section content
            if (section.content) {
              children.push(new Paragraph({
                children: [new TextRun({ text: section.content, size: 22 })],
              }));
            }
            
            // Activities
            if (section.activities && section.activities.length > 0) {
              children.push(new Paragraph({
                children: [new TextRun({ text: 'Activities:', bold: true, size: 22 })],
              }));
              
              section.activities.forEach((activity: any, actIndex: number) => {
                const activityText = `${actIndex + 1}. ${activity.title || activity.description || activity}`;
                children.push(new Paragraph({
                  children: [new TextRun({ text: activityText, size: 20 })],
                }));
              });
            }
            
            children.push(new Paragraph({ text: '' })); // Empty line
          });
        } else if (parsedContent.questions) {
          children.push(new Paragraph({
            children: [new TextRun({ text: 'Questions:', bold: true, size: 24 })],
            heading: HeadingLevel.HEADING_1,
          }));
          
          parsedContent.questions.forEach((q: any, index: number) => {
            // Question
            const questionText = `${index + 1}. ${q.question || q.text}`;
            children.push(new Paragraph({
              children: [new TextRun({ text: questionText, bold: true, size: 22 })],
            }));
            
            // Options
            if (q.options) {
              q.options.forEach((opt: any, optIndex: number) => {
                const optionText = `   ${String.fromCharCode(97 + optIndex)}) ${opt}`;
                children.push(new Paragraph({
                  children: [new TextRun({ text: optionText, size: 20 })],
                }));
              });
            }
            
            // Answer
            if (q.answer) {
              children.push(new Paragraph({
                children: [new TextRun({ text: `   Answer: ${q.answer}`, italics: true, size: 20 })],
              }));
            }
            
            children.push(new Paragraph({ text: '' })); // Empty line
          });
        }
      } catch (e) {
        // Fallback
        children.push(new Paragraph({
          children: [new TextRun({ text: resource.content, size: 22 })],
        }));
      }
    }
    
    const doc = new Document({
      sections: [{
        properties: {},
        children: children,
      }],
    });
    
    const buffer = await Packer.toBuffer(doc);
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  
  // Export as PowerPoint
  static async exportToPowerPoint(resource: ExportResource): Promise<void> {
    const pptx = new PptxGenJS();
    
    // Title slide
    const titleSlide = pptx.addSlide();
    titleSlide.addText(resource.title, {
      x: 0.5, y: 2, w: 9, h: 1.5,
      fontSize: 36, bold: true, align: 'center', color: '363636'
    });
    
    // Subtitle with metadata
    const subtitle = [];
    if (resource.subject) subtitle.push(resource.subject);
    if (resource.examBoard) subtitle.push(resource.examBoard);
    if (resource.yearGroup) subtitle.push(resource.yearGroup);
    subtitle.push(resource.type.replace('_', ' '));
    
    titleSlide.addText(subtitle.join(' • '), {
      x: 0.5, y: 4, w: 9, h: 0.75,
      fontSize: 18, align: 'center', color: '666666'
    });
    
    // Content slides
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any, index: number) => {
            const slide = pptx.addSlide();
            const sectionTitle = section.title || section.name || `Section ${index + 1}`;
            
            // Section title
            slide.addText(sectionTitle, {
              x: 0.5, y: 0.5, w: 9, h: 1,
              fontSize: 28, bold: true, color: '363636'
            });
            
            // Section content
            if (section.content) {
              slide.addText(section.content, {
                x: 0.5, y: 1.5, w: 9, h: 4,
                fontSize: 16, color: '444444', valign: 'top'
              });
            }
            
            // Activities
            if (section.activities && section.activities.length > 0) {
              const activitiesSlide = pptx.addSlide();
              activitiesSlide.addText(`${sectionTitle} - Activities`, {
                x: 0.5, y: 0.5, w: 9, h: 1,
                fontSize: 28, bold: true, color: '363636'
              });
              
              const activities = section.activities.map((activity: any, actIndex: number) => 
                `${actIndex + 1}. ${activity.title || activity.description || activity}`
              );
              
              activitiesSlide.addText(activities.join('\n\n'), {
                x: 0.5, y: 1.5, w: 9, h: 5,
                fontSize: 16, color: '444444', valign: 'top'
              });
            }
          });
        } else if (parsedContent.questions) {
          parsedContent.questions.forEach((q: any, index: number) => {
            const slide = pptx.addSlide();
            
            // Question title
            slide.addText(`Question ${index + 1}`, {
              x: 0.5, y: 0.5, w: 9, h: 0.8,
              fontSize: 24, bold: true, color: '363636'
            });
            
            // Question text
            slide.addText(q.question || q.text, {
              x: 0.5, y: 1.5, w: 9, h: 1.5,
              fontSize: 18, color: '444444', bold: true
            });
            
            // Options
            if (q.options) {
              const options = q.options.map((opt: any, optIndex: number) => 
                `${String.fromCharCode(97 + optIndex)}) ${opt}`
              );
              slide.addText(options.join('\n\n'), {
                x: 0.5, y: 3.2, w: 9, h: 3,
                fontSize: 16, color: '555555'
              });
            }
            
            // Answer (on a separate slide for teachers)
            if (q.answer) {
              const answerSlide = pptx.addSlide();
              answerSlide.addText(`Question ${index + 1} - Answer`, {
                x: 0.5, y: 0.5, w: 9, h: 0.8,
                fontSize: 24, bold: true, color: '363636'
              });
              answerSlide.addText(`Answer: ${q.answer}`, {
                x: 0.5, y: 2, w: 9, h: 2,
                fontSize: 20, color: '008000', bold: true, align: 'center'
              });
            }
          });
        }
      } catch (e) {
        // Fallback slide
        const slide = pptx.addSlide();
        slide.addText('Content', {
          x: 0.5, y: 0.5, w: 9, h: 1,
          fontSize: 28, bold: true, color: '363636'
        });
        slide.addText(resource.content, {
          x: 0.5, y: 1.5, w: 9, h: 5,
          fontSize: 16, color: '444444', valign: 'top'
        });
      }
    }
    
    // Download
    const fileName = `${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pptx`;
    await pptx.writeFile({ fileName });
  }
}