import { CurriculumPlan, CurriculumUnit } from '@shared/schema';
import { Response } from 'express';

interface ExportData {
  curriculumPlan: CurriculumPlan;
  units: CurriculumUnit[];
}

export class SimpleExportService {
  async exportToCSV(data: ExportData, res: Response): Promise<void> {
    const csvHeader = 'Term,Unit Title,Duration (Lessons),Learning Objectives,Key Vocabulary,Prior Knowledge,Assessment Type\n';
    
    const csvRows = data.units.map(unit => {
      const learningObjectives = unit.learningObjectives.join('; ');
      const keyVocabulary = (unit.keyVocabulary || []).join('; ');
      const priorKnowledge = (unit.priorKnowledge || []).join('; ');
      
      return [
        unit.term,
        unit.title,
        unit.estimatedLessons.toString(),
        `"${learningObjectives}"`,
        `"${keyVocabulary}"`,
        `"${priorKnowledge}"`,
        unit.assessmentType || 'Formative'
      ].join(',');
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.csv"`);
    res.send(csvContent);
  }

  async exportToHTML(data: ExportData, res: Response): Promise<void> {
    const units = data.units.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.curriculumPlan.title}</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 40px; 
            line-height: 1.6;
            color: #333;
        }
        .header { 
            background: linear-gradient(135deg, #366092 0%, #4a90a4 100%);
            color: white; 
            padding: 30px; 
            border-radius: 10px;
            margin-bottom: 30px;
            text-align: center;
        }
        .header h1 { 
            margin: 0 0 15px 0; 
            font-size: 2.5em;
            font-weight: 300;
        }
        .header .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
        }
        .overview { 
            background-color: #f8f9fa; 
            padding: 25px; 
            border-radius: 8px;
            border-left: 5px solid #366092; 
            margin: 30px 0;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
        }
        .overview-item {
            display: flex;
            flex-direction: column;
        }
        .overview-label {
            font-weight: bold;
            color: #366092;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
        }
        .overview-value {
            font-size: 1.1em;
        }
        .section { 
            margin: 40px 0; 
        }
        .section h2 { 
            color: #366092; 
            border-bottom: 2px solid #366092; 
            padding-bottom: 10px;
            font-size: 1.8em;
            margin-bottom: 25px;
        }
        .unit-card {
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            padding: 25px;
            margin: 20px 0;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .unit-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .unit-header {
            display: flex;
            justify-content: between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eee;
        }
        .unit-title { 
            color: #366092; 
            font-size: 1.4em;
            font-weight: bold;
            margin: 0;
        }
        .unit-meta {
            display: flex;
            gap: 15px;
            font-size: 0.9em;
            color: #666;
        }
        .meta-badge {
            background: #f0f4f8;
            padding: 4px 12px;
            border-radius: 15px;
            border: 1px solid #d1e3f0;
        }
        .unit-content {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        .content-section h4 { 
            color: #4a90a4; 
            margin: 0 0 10px 0;
            font-size: 1.1em;
            font-weight: 600;
        }
        .content-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }
        .content-list li {
            padding: 5px 0;
            padding-left: 20px;
            position: relative;
        }
        .content-list li:before {
            content: '•';
            color: #366092;
            font-weight: bold;
            position: absolute;
            left: 0;
        }
        .table-container {
            overflow-x: auto;
            margin: 20px 0;
        }
        table { 
            width: 100%; 
            border-collapse: collapse; 
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        th { 
            background: #366092; 
            color: white; 
            padding: 15px 12px;
            text-align: left; 
            font-weight: 600;
            font-size: 0.95em;
        }
        td { 
            border: 1px solid #e0e0e0; 
            padding: 12px; 
            vertical-align: top;
        }
        tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        .print-break {
            page-break-after: always;
        }
        @media print {
            body { margin: 20px; }
            .unit-card { 
                break-inside: avoid;
                box-shadow: none;
                border: 1px solid #ccc;
            }
        }
        @media (max-width: 768px) {
            body { margin: 20px; }
            .overview {
                grid-template-columns: 1fr;
            }
            .unit-content {
                grid-template-columns: 1fr;
            }
            .unit-meta {
                flex-direction: column;
                gap: 8px;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${data.curriculumPlan.title}</h1>
        <div class="subtitle">Comprehensive Curriculum Planning Document</div>
    </div>
    
    <div class="overview">
        <div class="overview-item">
            <div class="overview-label">Subject</div>
            <div class="overview-value">${data.curriculumPlan.subject}</div>
        </div>
        <div class="overview-item">
            <div class="overview-label">Exam Board</div>
            <div class="overview-value">${data.curriculumPlan.examBoard}</div>
        </div>
        <div class="overview-item">
            <div class="overview-label">Year Groups</div>
            <div class="overview-value">${data.curriculumPlan.yearGroups.join(', ')}</div>
        </div>
        <div class="overview-item">
            <div class="overview-label">Duration</div>
            <div class="overview-value">${data.curriculumPlan.curriculumDuration.replace('_', ' ').toUpperCase()}</div>
        </div>
        <div class="overview-item">
            <div class="overview-label">Lessons/Week</div>
            <div class="overview-value">${data.curriculumPlan.lessonsPerWeek}</div>
        </div>
        <div class="overview-item">
            <div class="overview-label">Academic Year</div>
            <div class="overview-value">${data.curriculumPlan.startDate} to ${data.curriculumPlan.endDate}</div>
        </div>
    </div>

    <div class="section">
        <h2>📋 Long-Term Plan Overview</h2>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Term</th>
                        <th>Unit Title</th>
                        <th>Duration</th>
                        <th>Learning Objectives</th>
                        <th>Assessment</th>
                    </tr>
                </thead>
                <tbody>
                    ${units.map(unit => `
                        <tr>
                            <td><strong>${unit.term}</strong></td>
                            <td>${unit.title}</td>
                            <td>${unit.estimatedLessons} lessons</td>
                            <td>
                                <ul class="content-list">
                                    ${unit.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
                                </ul>
                            </td>
                            <td>${unit.assessmentType || 'Formative'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>

    <div class="section">
        <h2>📝 Detailed Unit Plans</h2>
        ${units.map((unit, index) => `
            <div class="unit-card">
                <div class="unit-header">
                    <h3 class="unit-title">${unit.title}</h3>
                    <div class="unit-meta">
                        <span class="meta-badge">${unit.term}</span>
                        <span class="meta-badge">${unit.estimatedLessons} lessons</span>
                        <span class="meta-badge">${unit.yearGroup}</span>
                    </div>
                </div>
                
                <div class="unit-content">
                    <div class="content-section">
                        <h4>🎯 Learning Objectives</h4>
                        <ul class="content-list">
                            ${unit.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="content-section">
                        <h4>📚 Key Vocabulary</h4>
                        <p>${(unit.keyVocabulary || []).join(', ') || 'To be defined'}</p>
                    </div>
                    
                    <div class="content-section">
                        <h4>🔗 Prior Knowledge</h4>
                        <ul class="content-list">
                            ${(unit.priorKnowledge || []).map(pk => `<li>${pk}</li>`).join('') || '<li>To be identified</li>'}
                        </ul>
                    </div>
                    
                    <div class="content-section">
                        <h4>🔮 Future Connections</h4>
                        <ul class="content-list">
                            ${(unit.futureLinks || []).map(fl => `<li>${fl}</li>`).join('') || '<li>To be mapped</li>'}
                        </ul>
                    </div>
                </div>
            </div>
            ${index < units.length - 1 ? '<div class="print-break"></div>' : ''}
        `).join('')}
    </div>
    
    <div style="text-align: center; margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
        <p style="margin: 0; color: #666; font-size: 0.9em;">
            Generated by EduGen AI - Comprehensive Curriculum Planning Platform<br>
            <small>Document created on ${new Date().toLocaleDateString()}</small>
        </p>
    </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${data.curriculumPlan.title}_Curriculum_Plan.html"`);
    res.send(htmlContent);
  }
}

export const simpleExportService = new SimpleExportService();