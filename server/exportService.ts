import * as ExcelJS from 'exceljs';
import { CurriculumPlan, CurriculumUnit } from '@shared/schema';
import { Response } from 'express';

interface ExportData {
  curriculumPlan: CurriculumPlan;
  units: CurriculumUnit[];
  generatedContent?: any;
}

export class ExportService {
  async exportToExcel(data: ExportData, res: Response): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    
    // Long-term plan overview
    const overviewSheet = workbook.addWorksheet('Long-Term Plan');
    
    // Header styling
    const headerStyle = {
      font: { bold: true, size: 14, color: { argb: 'FFFFFF' } },
      fill: { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: '366092' } },
      alignment: { horizontal: 'center' as const }
    };
    
    const subHeaderStyle = {
      font: { bold: true, size: 12 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E7F3FF' } },
      alignment: { horizontal: 'center' }
    };
    
    // Title and basic info
    overviewSheet.mergeCells('A1:G1');
    overviewSheet.getCell('A1').value = data.curriculumPlan.title;
    overviewSheet.getCell('A1').style = headerStyle;
    
    overviewSheet.mergeCells('A2:G2');
    overviewSheet.getCell('A2').value = `${data.curriculumPlan.subject} | ${data.curriculumPlan.examBoard} | ${data.curriculumPlan.yearGroups.join(', ')}`;
    overviewSheet.getCell('A2').style = { font: { size: 12 }, alignment: { horizontal: 'center' } };
    
    // Long-term plan headers
    const headers = ['Term', 'Unit Title', 'Lessons', 'Learning Objectives', 'Prior Knowledge', 'Assessment', 'Cross-Curricular'];
    headers.forEach((header, index) => {
      const cell = overviewSheet.getCell(4, index + 1);
      cell.value = header;
      cell.style = subHeaderStyle;
    });
    
    // Add unit data
    let rowIndex = 5;
    data.units.forEach((unit) => {
      overviewSheet.getCell(rowIndex, 1).value = unit.term;
      overviewSheet.getCell(rowIndex, 2).value = unit.title;
      overviewSheet.getCell(rowIndex, 3).value = unit.estimatedLessons;
      overviewSheet.getCell(rowIndex, 4).value = unit.learningObjectives.join('\n• ');
      overviewSheet.getCell(rowIndex, 5).value = unit.priorKnowledge.join('\n• ');
      overviewSheet.getCell(rowIndex, 6).value = unit.assessmentType || 'Formative';
      overviewSheet.getCell(rowIndex, 7).value = unit.futureLinks.join('\n• ');
      
      // Row styling
      for (let col = 1; col <= 7; col++) {
        const cell = overviewSheet.getCell(rowIndex, col);
        cell.style = {
          alignment: { wrapText: true, vertical: 'top' },
          border: {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        };
      }
      
      rowIndex++;
    });
    
    // Auto-fit columns
    overviewSheet.columns.forEach((column) => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell) => {
        const cellLength = cell.value ? cell.value.toString().length : 10;
        maxLength = Math.max(maxLength, cellLength);
      });
      column.width = Math.min(Math.max(maxLength + 2, 15), 50);
    });
    
    // Medium-term plans by term
    const termGroups = data.units.reduce((acc, unit) => {
      if (!acc[unit.term]) acc[unit.term] = [];
      acc[unit.term].push(unit);
      return acc;
    }, {} as Record<string, CurriculumUnit[]>);
    
    Object.entries(termGroups).forEach(([term, units]) => {
      const termSheet = workbook.addWorksheet(`${term} - Medium Term Plan`);
      
      // Term header
      termSheet.mergeCells('A1:F1');
      termSheet.getCell('A1').value = `${term} - Medium Term Plan`;
      termSheet.getCell('A1').style = headerStyle;
      
      termSheet.mergeCells('A2:F2');
      termSheet.getCell('A2').value = `${data.curriculumPlan.subject} | ${data.curriculumPlan.examBoard}`;
      termSheet.getCell('A2').style = { font: { size: 11 }, alignment: { horizontal: 'center' } };
      
      // Medium-term plan headers
      const mtpHeaders = ['Week', 'Unit/Topic', 'Learning Objectives', 'Key Vocabulary', 'Activities', 'Assessment'];
      mtpHeaders.forEach((header, index) => {
        const cell = termSheet.getCell(4, index + 1);
        cell.value = header;
        cell.style = subHeaderStyle;
      });
      
      // Add detailed unit breakdown
      let mtpRowIndex = 5;
      units.forEach((unit, unitIndex) => {
        const weeksPerUnit = Math.ceil(unit.estimatedLessons / data.curriculumPlan.lessonsPerWeek);
        
        for (let week = 1; week <= weeksPerUnit; week++) {
          termSheet.getCell(mtpRowIndex, 1).value = `Week ${mtpRowIndex - 4}`;
          termSheet.getCell(mtpRowIndex, 2).value = week === 1 ? unit.title : `${unit.title} (continued)`;
          termSheet.getCell(mtpRowIndex, 3).value = week === 1 ? unit.learningObjectives.slice(0, 3).join('\n• ') : unit.learningObjectives.slice(3, 6).join('\n• ');
          termSheet.getCell(mtpRowIndex, 4).value = unit.keyVocabulary.slice(0, 5).join(', ');
          termSheet.getCell(mtpRowIndex, 5).value = week === 1 ? 'Introduction & core concepts' : 'Practice & application';
          termSheet.getCell(mtpRowIndex, 6).value = week === weeksPerUnit ? (unit.assessmentType || 'Formative assessment') : 'Ongoing observation';
          
          // Row styling
          for (let col = 1; col <= 6; col++) {
            const cell = termSheet.getCell(mtpRowIndex, col);
            cell.style = {
              alignment: { wrapText: true, vertical: 'top' },
              border: {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
              }
            };
          }
          
          mtpRowIndex++;
        }
      });
      
      // Auto-fit columns for medium-term plan
      termSheet.columns.forEach((column) => {
        let maxLength = 0;
        column.eachCell({ includeEmpty: true }, (cell) => {
          const cellLength = cell.value ? cell.value.toString().length : 10;
          maxLength = Math.max(maxLength, cellLength);
        });
        column.width = Math.min(Math.max(maxLength + 2, 15), 40);
      });
    });
    
    // Set response headers for Excel download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.xlsx"`);
    
    // Write to response
    await workbook.xlsx.write(res);
  }

  async exportToWord(data: ExportData, res: Response): Promise<void> {
    // Create Word document content
    const wordContent = this.generateWordContent(data);
    
    // Set response headers for Word download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.docx"`);
    
    // For now, return as HTML that can be opened in Word
    res.setHeader('Content-Type', 'application/msword');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.doc"`);
    res.send(wordContent);
  }

  async exportToPDF(data: ExportData, res: Response): Promise<void> {
    // Create PDF content using HTML template
    const htmlContent = this.generatePDFContent(data);
    
    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.pdf"`);
    
    // For now, return as HTML (would need puppeteer or similar for true PDF generation)
    res.setHeader('Content-Type', 'text/html');
    res.send(htmlContent);
  }

  private generateWordContent(data: ExportData): string {
    const units = data.units.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
    
    return `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #366092; border-bottom: 3px solid #366092; padding-bottom: 10px; }
            h2 { color: #4a90a4; margin-top: 30px; }
            h3 { color: #5a9bd4; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ccc; padding: 12px; text-align: left; vertical-align: top; }
            th { background-color: #366092; color: white; font-weight: bold; }
            .overview { background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-left: 4px solid #366092; }
            ul { padding-left: 20px; }
            li { margin: 5px 0; }
          </style>
        </head>
        <body>
          <h1>${data.curriculumPlan.title}</h1>
          
          <div class="overview">
            <h3>Curriculum Overview</h3>
            <p><strong>Subject:</strong> ${data.curriculumPlan.subject}</p>
            <p><strong>Exam Board:</strong> ${data.curriculumPlan.examBoard}</p>
            <p><strong>Year Groups:</strong> ${data.curriculumPlan.yearGroups.join(', ')}</p>
            <p><strong>Duration:</strong> ${data.curriculumPlan.curriculumDuration.replace('_', ' ').toUpperCase()}</p>
            <p><strong>Lessons per Week:</strong> ${data.curriculumPlan.lessonsPerWeek}</p>
            <p><strong>Academic Year:</strong> ${data.curriculumPlan.startDate} to ${data.curriculumPlan.endDate}</p>
          </div>

          <h2>Long-Term Plan Overview</h2>
          <table>
            <thead>
              <tr>
                <th>Term</th>
                <th>Unit Title</th>
                <th>Duration (Lessons)</th>
                <th>Learning Objectives</th>
                <th>Assessment Type</th>
              </tr>
            </thead>
            <tbody>
              ${units.map(unit => `
                <tr>
                  <td>${unit.term}</td>
                  <td><strong>${unit.title}</strong></td>
                  <td>${unit.estimatedLessons}</td>
                  <td>
                    <ul>
                      ${unit.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
                    </ul>
                  </td>
                  <td>${unit.assessmentType || 'Formative'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${units.map(unit => `
            <h2>${unit.title} - Medium Term Plan</h2>
            <div class="overview">
              <p><strong>Term:</strong> ${unit.term}</p>
              <p><strong>Estimated Duration:</strong> ${unit.estimatedLessons} lessons</p>
              <p><strong>Year Group:</strong> ${unit.yearGroup}</p>
            </div>
            
            <h3>Learning Objectives</h3>
            <ul>
              ${unit.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
            </ul>
            
            <h3>Key Vocabulary</h3>
            <p>${unit.keyVocabulary.join(', ')}</p>
            
            <h3>Prior Knowledge Required</h3>
            <ul>
              ${unit.priorKnowledge.map(pk => `<li>${pk}</li>`).join('')}
            </ul>
            
            <h3>Future Learning Connections</h3>
            <ul>
              ${unit.futureLinks.map(fl => `<li>${fl}</li>`).join('')}
            </ul>
            
            <div style="page-break-after: always;"></div>
          `).join('')}
        </body>
      </html>
    `;
  }

  private generatePDFContent(data: ExportData): string {
    // Similar to Word content but optimized for PDF styling
    return this.generateWordContent(data).replace(
      '<style>',
      '<style>@media print { .page-break { page-break-after: always; } }'
    );
  }
}

export const exportService = new ExportService();