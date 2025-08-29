// Simple download function to test basic functionality first
export function downloadAsText(resource: any) {
  try {
    let content = `${resource.title}\n`;
    content += `${'='.repeat(resource.title.length)}\n\n`;
    content += `Subject: ${resource.subject || 'Not specified'}\n`;
    content += `Type: ${resource.type.replace('_', ' ')}\n`;
    content += `Created: ${new Date(resource.createdAt).toLocaleDateString()}\n`;
    if (resource.examBoard) content += `Exam Board: ${resource.examBoard}\n`;
    if (resource.yearGroup) content += `Year Group: ${resource.yearGroup}\n`;
    content += `\n${'-'.repeat(50)}\n\n`;
    
    // Add content if available
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any, index: number) => {
            content += `Section ${index + 1}: ${section.title || section.name || `Section ${index + 1}`}\n`;
            content += `${'-'.repeat(30)}\n`;
            if (section.content) content += `${section.content}\n\n`;
            if (section.activities && section.activities.length > 0) {
              content += `Activities:\n`;
              section.activities.forEach((activity: any, actIndex: number) => {
                content += `${actIndex + 1}. ${activity.title || activity.description || activity}\n`;
              });
              content += `\n`;
            }
          });
        } else if (parsedContent.questions) {
          content += `Questions:\n\n`;
          parsedContent.questions.forEach((q: any, index: number) => {
            content += `${index + 1}. ${q.question || q.text}\n`;
            if (q.options) {
              q.options.forEach((opt: any, optIndex: number) => {
                content += `   ${String.fromCharCode(97 + optIndex)}) ${opt}\n`;
              });
            }
            if (q.answer) content += `   Answer: ${q.answer}\n`;
            content += `\n`;
          });
        } else {
          content += JSON.stringify(parsedContent, null, 2);
        }
      } catch (e) {
        content += resource.content;
      }
    }
    
    // Create and download file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Download initiated for:', resource.title);
    return true;
  } catch (error) {
    console.error('Download failed:', error);
    return false;
  }
}

// Simple PDF download using jsPDF only
export async function downloadAsPDF(resource: any) {
  try {
    // Dynamic import to reduce bundle size and avoid potential issues
    const jsPDF = (await import('jspdf')).default;
    
    const pdf = new jsPDF('p', 'mm', 'a4');
    let yPosition = 20;
    const pageHeight = 280;
    
    // Title
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(resource.title, 20, yPosition);
    yPosition += 15;
    
    // Metadata
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    const metadata = [];
    if (resource.subject) metadata.push(`Subject: ${resource.subject}`);
    if (resource.examBoard) metadata.push(`Exam Board: ${resource.examBoard}`);  
    if (resource.yearGroup) metadata.push(`Year Group: ${resource.yearGroup}`);
    metadata.push(`Type: ${resource.type.replace('_', ' ')}`);
    metadata.push(`Created: ${new Date(resource.createdAt).toLocaleDateString()}`);
    
    metadata.forEach(item => {
      if (yPosition > pageHeight) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(item, 20, yPosition);
      yPosition += 8;
    });
    
    yPosition += 10;
    
    // Content
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any) => {
            if (yPosition > pageHeight - 20) {
              pdf.addPage();
              yPosition = 20;
            }
            
            // Section title
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            const sectionTitle = section.title || section.name || 'Section';
            pdf.text(sectionTitle, 20, yPosition);
            yPosition += 10;
            
            // Section content
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            if (section.content) {
              const lines = pdf.splitTextToSize(section.content, 170);
              const maxLinesPerPage = Math.floor((pageHeight - yPosition) / 5);
              
              for (let i = 0; i < lines.length; i += maxLinesPerPage) {
                if (i > 0) {
                  pdf.addPage();
                  yPosition = 20;
                }
                const pageLines = lines.slice(i, i + maxLinesPerPage);
                pdf.text(pageLines, 20, yPosition);
                yPosition += pageLines.length * 5;
              }
            }
            yPosition += 10;
          });
        } else if (parsedContent.questions) {
          parsedContent.questions.forEach((q: any, index: number) => {
            if (yPosition > pageHeight - 30) {
              pdf.addPage();
              yPosition = 20;
            }
            
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            const questionText = `${index + 1}. ${q.question || q.text}`;
            const questionLines = pdf.splitTextToSize(questionText, 170);
            pdf.text(questionLines, 20, yPosition);
            yPosition += questionLines.length * 6;
            
            pdf.setFont('helvetica', 'normal');
            if (q.options) {
              q.options.forEach((opt: any, optIndex: number) => {
                const optionText = `   ${String.fromCharCode(97 + optIndex)}) ${opt}`;
                pdf.text(optionText, 20, yPosition);
                yPosition += 6;
              });
            }
            
            if (q.answer) {
              pdf.setFont('helvetica', 'italic');
              pdf.text(`   Answer: ${q.answer}`, 20, yPosition);
              yPosition += 8;
            }
            yPosition += 5;
          });
        }
      } catch (e) {
        console.warn('Could not parse content, using raw content');
        const lines = pdf.splitTextToSize(resource.content, 170);
        pdf.text(lines, 20, yPosition);
      }
    }
    
    // Download
    const filename = `${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
    pdf.save(filename);
    console.log('PDF download initiated for:', resource.title);
    return true;
  } catch (error) {
    console.error('PDF download failed:', error);
    return false;
  }
}