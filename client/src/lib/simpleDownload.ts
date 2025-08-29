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
    
    // Content - Debug and display properly
    console.log('Resource content:', resource.content);
    console.log('Resource full object:', resource);
    
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        console.log('Parsed content:', parsedContent);
        
        // Handle different content structures
        if (parsedContent.sections && Array.isArray(parsedContent.sections)) {
          parsedContent.sections.forEach((section: any, sectionIndex: number) => {
            if (yPosition > pageHeight - 20) {
              pdf.addPage();
              yPosition = 20;
            }
            
            // Section title
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            const sectionTitle = section.title || section.name || `Section ${sectionIndex + 1}`;
            pdf.text(sectionTitle, 20, yPosition);
            yPosition += 12;
            
            // Section content
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            if (section.content) {
              const lines = pdf.splitTextToSize(section.content, 170);
              lines.forEach((line: string) => {
                if (yPosition > pageHeight - 10) {
                  pdf.addPage();
                  yPosition = 20;
                }
                pdf.text(line, 20, yPosition);
                yPosition += 5;
              });
            }
            
            // Activities within section
            if (section.activities && Array.isArray(section.activities)) {
              yPosition += 5;
              pdf.setFont('helvetica', 'bold');
              pdf.text('Activities:', 20, yPosition);
              yPosition += 7;
              pdf.setFont('helvetica', 'normal');
              section.activities.forEach((activity: any, actIndex: number) => {
                if (yPosition > pageHeight - 10) {
                  pdf.addPage();
                  yPosition = 20;
                }
                const activityText = `${actIndex + 1}. ${activity.title || activity.description || activity}`;
                const lines = pdf.splitTextToSize(activityText, 165);
                lines.forEach((line: string) => {
                  pdf.text(line, 25, yPosition);
                  yPosition += 5;
                });
              });
            }
            yPosition += 10;
          });
        } else if (parsedContent.questions && Array.isArray(parsedContent.questions)) {
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Questions:', 20, yPosition);
          yPosition += 15;
          
          parsedContent.questions.forEach((q: any, index: number) => {
            if (yPosition > pageHeight - 40) {
              pdf.addPage();
              yPosition = 20;
            }
            
            // Question number and text
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            const questionText = `${index + 1}. ${q.question || q.text || q}`;
            const questionLines = pdf.splitTextToSize(questionText, 170);
            questionLines.forEach((line: string) => {
              pdf.text(line, 20, yPosition);
              yPosition += 6;
            });
            
            // Options if multiple choice
            if (q.options && Array.isArray(q.options)) {
              pdf.setFont('helvetica', 'normal');
              q.options.forEach((opt: any, optIndex: number) => {
                if (yPosition > pageHeight - 10) {
                  pdf.addPage();
                  yPosition = 20;
                }
                const optionText = `   ${String.fromCharCode(97 + optIndex)}) ${opt}`;
                pdf.text(optionText, 20, yPosition);
                yPosition += 6;
              });
            }
            
            // Answer if provided
            if (q.answer) {
              pdf.setFont('helvetica', 'italic');
              const answerText = `   Answer: ${q.answer}`;
              const answerLines = pdf.splitTextToSize(answerText, 170);
              answerLines.forEach((line: string) => {
                if (yPosition > pageHeight - 10) {
                  pdf.addPage();
                  yPosition = 20;
                }
                pdf.text(line, 20, yPosition);
                yPosition += 6;
              });
            }
            yPosition += 8;
          });
        } else if (parsedContent.slides && Array.isArray(parsedContent.slides)) {
          // Handle presentation slides
          parsedContent.slides.forEach((slide: any, slideIndex: number) => {
            if (yPosition > pageHeight - 30) {
              pdf.addPage();
              yPosition = 20;
            }
            
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text(`Slide ${slideIndex + 1}: ${slide.title || ''}`, 20, yPosition);
            yPosition += 12;
            
            if (slide.content) {
              pdf.setFontSize(11);
              pdf.setFont('helvetica', 'normal');
              const lines = pdf.splitTextToSize(slide.content, 170);
              lines.forEach((line: string) => {
                if (yPosition > pageHeight - 10) {
                  pdf.addPage();
                  yPosition = 20;
                }
                pdf.text(line, 20, yPosition);
                yPosition += 5;
              });
            }
            yPosition += 10;
          });
        } else {
          // Fallback - try to display the content as is
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'normal');
          const contentStr = JSON.stringify(parsedContent, null, 2);
          const lines = pdf.splitTextToSize(contentStr, 170);
          lines.forEach((line: string) => {
            if (yPosition > pageHeight - 10) {
              pdf.addPage();
              yPosition = 20;
            }
            pdf.text(line, 20, yPosition);
            yPosition += 5;
          });
        }
      } catch (e) {
        console.warn('Could not parse JSON content, using raw content:', e);
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        const lines = pdf.splitTextToSize(resource.content.toString(), 170);
        lines.forEach((line: string) => {
          if (yPosition > pageHeight - 10) {
            pdf.addPage();
            yPosition = 20;
          }
          pdf.text(line, 20, yPosition);
          yPosition += 5;
        });
      }
    } else {
      // No content available
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'italic');
      pdf.text('No content available for this resource.', 20, yPosition);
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