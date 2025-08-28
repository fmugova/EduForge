import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export interface GenerationRequest {
  subject: string;
  examBoard: string;
  yearGroup: string;
  topic: string;
  learningObjectives?: string[];
  resourceType: "presentation" | "worksheet" | "quiz" | "exam_paper" | "lesson_plan";
  includePriorKnowledge?: boolean;
  includeDifferentiation?: boolean;
  additionalRequirements?: string;
}

export interface GeneratedContent {
  title: string;
  content: string;
  structure: any;
  learningObjectives: string[];
  priorKnowledge: string[];
  metadata: any;
}

export class OpenAIService {
  async generateEducationalResource(request: GenerationRequest): Promise<GeneratedContent> {
    const prompt = this.buildPrompt(request);
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: this.getSystemPrompt(request.resourceType)
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 4000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return this.validateAndFormatResult(result, request);
    } catch (error) {
      console.error("OpenAI generation error:", error);
      throw new Error("Failed to generate educational content");
    }
  }

  private getSystemPrompt(resourceType: string): string {
    const basePrompt = `You are an expert educational content creator specializing in UK curriculum standards. You create high-quality, curriculum-aligned resources that follow educational best practices.

Always respond with valid JSON in this format:
{
  "title": "Resource title",
  "content": "Main content",
  "structure": {},
  "learningObjectives": ["objective1", "objective2"],
  "priorKnowledge": ["knowledge1", "knowledge2"],
  "metadata": {}
}`;

    const typeSpecificPrompts = {
      presentation: `${basePrompt}

For presentations, structure should include:
- slide_count: number
- slides: array of slide objects with title, content, slide_type
- do_now_activity: starter activity
- guided_practice: structured practice activities
- independent_practice: solo activities
- exit_ticket: assessment activity

Follow the Do Now → Content → Guided Practice → Independent Practice → Exit Ticket format.`,

      worksheet: `${basePrompt}

For worksheets, structure should include:
- sections: array of worksheet sections
- questions: array of question objects
- difficulty_levels: progression from basic to advanced
- answer_key: separate answers section

Include varied question types and progressive difficulty.`,

      quiz: `${basePrompt}

For quizzes, structure should include:
- question_count: number
- questions: array with question, options, correct_answer, explanation
- difficulty_distribution: mix of easy, medium, hard questions
- assessment_criteria: marking scheme

Include multiple choice, short answer, and extended response questions.`,

      exam_paper: `${basePrompt}

For exam papers, structure should include:
- total_marks: number
- sections: array of paper sections
- questions: detailed question objects with mark schemes
- time_allocation: suggested timing
- grade_boundaries: assessment criteria

Follow official exam board format and mark allocation.`,

      lesson_plan: `${basePrompt}

For lesson plans, structure should include:
- duration: lesson length
- learning_phases: starter, main, plenary
- activities: detailed activity descriptions
- differentiation: support and stretch activities
- assessment: formative and summative opportunities
- resources_needed: materials list

Follow the UK lesson planning framework.`
    };

    return typeSpecificPrompts[resourceType as keyof typeof typeSpecificPrompts] || basePrompt;
  }

  private buildPrompt(request: GenerationRequest): string {
    let prompt = `Create a ${request.resourceType} for ${request.subject} based on the following specifications:

Subject: ${request.subject}
Exam Board: ${request.examBoard}
Year Group: ${request.yearGroup}
Topic: ${request.topic}`;

    if (request.learningObjectives?.length) {
      prompt += `\nLearning Objectives: ${request.learningObjectives.join(", ")}`;
    }

    if (request.includePriorKnowledge) {
      prompt += `\nInclude a prior knowledge review section that covers prerequisite concepts students need before starting this topic.`;
    }

    if (request.includeDifferentiation) {
      prompt += `\nInclude differentiation strategies with support activities for struggling students and extension activities for advanced students.`;
    }

    if (request.additionalRequirements) {
      prompt += `\nAdditional Requirements: ${request.additionalRequirements}`;
    }

    prompt += `\n\nEnsure the content:
- Aligns with ${request.examBoard} specifications
- Is appropriate for ${request.yearGroup} students
- Follows UK educational best practices
- Includes clear progression and scaffolding
- Contains engaging, real-world applications where appropriate
- Provides opportunities for assessment and feedback`;

    return prompt;
  }

  private validateAndFormatResult(result: any, request: GenerationRequest): GeneratedContent {
    // Ensure required fields exist
    const validated: GeneratedContent = {
      title: result.title || `${request.subject} - ${request.topic}`,
      content: result.content || "",
      structure: result.structure || {},
      learningObjectives: Array.isArray(result.learningObjectives) ? result.learningObjectives : [],
      priorKnowledge: Array.isArray(result.priorKnowledge) ? result.priorKnowledge : [],
      metadata: {
        ...result.metadata,
        generated_at: new Date().toISOString(),
        request_parameters: request
      }
    };

    return validated;
  }

  async enhanceExistingResource(content: string, enhancementType: string): Promise<GeneratedContent> {
    const prompt = `Enhance the following educational resource by ${enhancementType}:

${content}

Provide improvements while maintaining the original structure and learning objectives. Return the enhanced version in JSON format.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an expert educational content enhancer. Improve existing resources while maintaining their core purpose and structure. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.5,
        max_tokens: 3000
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("OpenAI enhancement error:", error);
      throw new Error("Failed to enhance educational content");
    }
  }

  async generatePredictedExamQuestions(subject: string, examBoard: string, yearGroup: string, pastPaperTrends: string): Promise<any> {
    const prompt = `Based on past paper analysis and trends, generate predicted exam questions for:

Subject: ${subject}
Exam Board: ${examBoard}
Year Group: ${yearGroup}
Past Paper Trends: ${pastPaperTrends}

Create questions that follow the exam board format and reflect current trends in question styles and topics.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an expert in exam question prediction based on past paper analysis. Create realistic exam questions that follow official marking schemes and question formats. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.6,
        max_tokens: 3000
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("OpenAI prediction error:", error);
      throw new Error("Failed to generate predicted exam questions");
    }
  }

  async chatAssistant(question: string, context?: string): Promise<string> {
    const systemPrompt = `You are an AI teaching assistant for EduGen AI, a comprehensive educational resource platform. You help teachers with:

- Using the platform features (presentations, worksheets, quizzes, exam papers, lesson plans)
- Understanding UK curriculum standards and exam board requirements
- Educational best practices and pedagogy
- Resource creation and customization tips
- Platform navigation and functionality

Be helpful, concise, and educational. Always relate your answers to teaching and the platform's capabilities.

Platform features include:
- AI Resource Generator for creating curriculum-aligned materials
- PowerPoint presentations with Do Now activities, guided practice, independent practice, and exit tickets
- Differentiated worksheets with Bronze/Silver/Gold levels
- Quiz builder with multiple question types
- Exam paper generator following official formats
- Lesson plan creator with UK framework
- Resource library for organizing materials
- Analytics to track usage and performance

Exam boards supported: AQA, Edexcel, OCR, WJEC, CIE, IB
Subjects: Mathematics, English, Science, Physics, Chemistry, Biology, History, Geography, Languages, Arts`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...(context ? [{
            role: "user" as const,
            content: `Context: ${context}`
          }] : []),
          {
            role: "user",
            content: question
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      return response.choices[0].message.content || "I apologize, but I couldn't process your question. Please try asking something else about using EduGen AI.";
    } catch (error) {
      console.error("OpenAI chat assistant error:", error);
      throw new Error("Failed to get assistant response");
    }
  }
}

export const openaiService = new OpenAIService();
