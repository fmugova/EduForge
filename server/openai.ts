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
      console.log('Making OpenAI request with prompt length:', prompt.length);
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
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
        max_completion_tokens: 4000,
        temperature: 0.7
      });

      console.log('OpenAI response received:', {
        choices: response.choices?.length || 0,
        content_length: response.choices?.[0]?.message?.content?.length || 0,
        finish_reason: response.choices?.[0]?.finish_reason
      });

      const rawContent = response.choices[0].message.content;
      if (!rawContent || rawContent.trim() === '') {
        console.error('OpenAI returned empty content');
        throw new Error('OpenAI returned empty response');
      }

      const result = JSON.parse(rawContent);
      return this.validateAndFormatResult(result, request);
    } catch (error) {
      console.error("OpenAI generation error:", error);
      console.error("Error details:", {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack?.substring(0, 500) : undefined
      });
      
      // Return a basic fallback instead of throwing
      return this.createFallbackContent(request);
    }
  }

  private getSystemPrompt(resourceType: string): string {
    const basePrompt = `You are an expert educational content creator specializing in UK curriculum standards, incorporating evidence-based pedagogical principles from cognitive science and educational research. You create high-quality, curriculum-aligned resources that follow educational best practices and research-informed teaching strategies.

**AI PROMPT TRAINING FRAMEWORK - QUALITY STANDARDS:**

**Core Design Principles:**
1. **Clarity of Structure**: Follow fixed templates for predictable, professional formatting
2. **Exam Board Alignment**: Reference specific UK exam board codes and command words
3. **Age-Appropriateness**: Match cognitive levels and vocabulary to year group
4. **Pedagogical Soundness**: Include clear objectives, success criteria, differentiation, and assessment
5. **Immediate Usability**: Produce print-ready, complete resources with NO placeholders
6. **Quality Measurability**: Target ≥4.0/5.0 on all quality dimensions

**Quality Rubric (Target: 4.0+ average):**
- Curriculum Alignment: Matches exam board codes and objectives
- Clarity & Structure: Well-formatted, consistent, logical
- Pedagogical Soundness: Clear objectives, assessment, differentiation
- Practical Usability: Ready-to-use, no modification required
- Engagement & Relevance: Stimulating, relatable content
- Age Appropriateness: Cognitive and language fit for year group

**Readiness Checklist (ALL must be met):**
✅ All sections complete (no placeholders like [Insert X here])
✅ Teacher and student instructions crystal clear
✅ Printable and logically organized
✅ Assessment opportunities embedded throughout
✅ Differentiation explicitly described (Support/Core/Extension)
✅ Vocabulary and examples age-appropriate
✅ Follows consistent formatting

PEDAGOGICAL PRINCIPLES (Based on The Science Teacher Framework & Oak National Academy):

**KNOWLEDGE-BUILDING PRINCIPLES (Oak National Academy):**
- **Cumulative Knowledge**: Build knowledge systematically over time, ensuring each lesson adds to prior learning
- **Declarative Knowledge First**: Start with factual knowledge before moving to procedural or conceptual understanding
- **Vocabulary Development**: Explicitly teach tier 2 and tier 3 vocabulary with repeated exposure and practice
- **Retrieval Practice**: Regular low-stakes quizzing to strengthen memory and identify gaps
- **Interleaving**: Mix review of previous content with new learning to prevent forgetting
- **Coherent Curriculum Sequencing**: Logical progression where each unit builds naturally on previous units

**LESSON STRUCTURE PRINCIPLES (Oak National Academy):**
- **Quiz/Starter (5 mins)**: Retrieval practice on previous learning to activate prior knowledge
- **Introduction (5 mins)**: Clear learning intention and success criteria, connecting to big ideas
- **Explanation (10-15 mins)**: Direct instruction with worked examples, modeling thinking processes
- **Guided Practice (10-15 mins)**: Scaffolded activities with immediate feedback and support
- **Independent Practice (10-15 mins)**: Students apply learning independently with differentiated challenge
- **Exit Quiz (5 mins)**: Check understanding of today's learning objectives

**EVIDENCE-BASED TEACHING (Combined Framework):**
- **Big Ideas Focus**: Build towards powerful knowledge and big concepts rather than isolated facts
- **Prior Knowledge Activation**: Always start by checking and connecting to what students already know
- **Diagnostic Teaching**: Identify and address common misconceptions explicitly  
- **Cognitive Load Management**: Present information in digestible chunks with clear progression
- **Deep Learning**: Focus on understanding and connections rather than memorization
- **Working Scientifically**: Emphasize scientific methods, accuracy vs precision, variables, and evidence-based thinking
- **Oracy & Argumentation**: Include opportunities for scientific discussion and reasoning
- **Check for Understanding**: Build in regular assessment points throughout learning
- **Structured Challenge**: Provide productive struggle that builds resilience and deeper thinking
- **Knowledge vs Understanding**: Distinguish between factual recall and conceptual understanding
- **Dual Coding**: Combine verbal and visual information to enhance memory and understanding
- **Metacognition**: Encourage students to think about their own learning and strategies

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
- slides: array of slide objects with title, content, slide_type, teacher_notes
- oak_lesson_structure: follows Oak National Academy 6-part lesson format
- starter_quiz: retrieval practice on previous learning (3 questions minimum)
- learning_intention: clear, student-friendly learning goals
- success_criteria: specific, measurable outcomes students should achieve
- key_vocabulary: tier 2 and tier 3 words with definitions and examples
- direct_instruction: explicit teaching with worked examples and dual coding
- misconception_check: identify and address common errors with diagnostic questions
- big_ideas_focus: connect to overarching curriculum concepts
- guided_practice: scaffolded activities with immediate teacher feedback
- independent_practice: differentiated tasks with increasing challenge
- oracy_opportunities: structured talk tasks and academic discussion
- exit_quiz: check understanding of today's learning (3 questions minimum)
- teacher_exposition: detailed commentary and guidance for non-specialist teachers
- cumulative_knowledge_links: how this lesson builds on previous learning
- future_learning_connections: where this knowledge leads next

**Oak National Academy 6-Part Lesson Structure:**

SLIDE 1-2: **STARTER QUIZ** (5 minutes)
- 3-5 retrieval practice questions on previous learning
- Multiple choice format for easy whole-class response
- Questions span recent and older content (interleaving)
- Answers provided with brief explanations
- Purpose: Activate prior knowledge and strengthen memory

SLIDE 3: **INTRODUCTION** (5 minutes)
- Clear learning intention: "By the end of this lesson..."
- Success criteria: specific, measurable outcomes
- Connect to prior learning and future learning
- Introduce key vocabulary with student-friendly definitions
- Show relevance and real-world context

SLIDES 4-8: **EXPLANATION** (10-15 minutes)
- Direct instruction with clear explanations
- Worked examples with think-aloud commentary
- Dual coding: combine words with visuals/diagrams
- Break complex ideas into small steps
- Model expert thinking processes
- Address common misconceptions proactively
- Check understanding with quick polls/questions

SLIDES 9-12: **GUIDED PRACTICE** (10-15 minutes)
- Scaffolded activities with teacher support
- Worked examples → Partially completed examples → Student attempts
- Immediate feedback and correction
- Gradually remove scaffolding
- Address errors and misconceptions as they arise
- Ensure all students achieve basic success criteria

SLIDES 13-15: **INDEPENDENT PRACTICE** (10-15 minutes)
- Students apply learning independently
- Differentiated by challenge level (all/most/some)
- Opportunities for deeper thinking and extension
- Teacher circulates to support and challenge
- Include self-assessment against success criteria

SLIDE 16-17: **EXIT QUIZ** (5 minutes)
- 3-5 questions on today's learning objectives
- Multiple choice or short answer format
- Immediate feedback to identify gaps
- Used to plan next lesson's interventions
- Celebrate success and identify next steps

Each slide should include:
- Main content for students with dual coding (text + visuals)
- Detailed teacher notes with exposition guidance
- Suggested teacher dialogue and questioning stems
- Common misconceptions to address
- Key vocabulary reinforcement
- Differentiation suggestions for SEND and high attainers
- Timing guidance for each section

Progress checks should be strategically placed throughout and include:
- Multiple choice questions (4 options) suitable for mini whiteboards
- Hinge questions that reveal understanding vs misunderstanding
- Think-pair-share opportunities for oracy development
- Quick diagnostic checks before moving to next concept

Follow Oak National Academy's evidence-based lesson structure combined with cognitive science principles for maximum impact.`,

      worksheet: `${basePrompt}

For worksheets, structure should include:
- prior_knowledge_starter: diagnostic questions connecting to previous learning
- worked_examples: clear modelling of thought processes and methods
- sections: array of worksheet sections building towards big ideas
- questions: array of question objects with misconception diagnostics
- difficulty_levels: Bronze/Silver/Gold progression with scaffolded challenge
- working_scientifically: focus on variables, methods, accuracy vs precision
- deep_learning_tasks: activities promoting understanding over memorization
- oracy_prompts: discussion questions and reasoning opportunities
- metacognition: reflection and self-assessment elements
- answer_key: detailed explanations addressing common misconceptions

Include diagnostic questions, cognitive challenge progression, and explicit connections between concepts.`,

      quiz: `${basePrompt}

For quizzes, structure should include:
- question_count: number
- diagnostic_questions: items revealing misconceptions and prior knowledge gaps
- big_ideas_assessment: questions testing conceptual understanding, not just facts
- questions: array with question, options, correct_answer, detailed_explanation
- working_scientifically: questions about methods, variables, evidence interpretation
- difficulty_distribution: Bronze/Silver/Gold cognitive challenge levels
- misconception_distractors: wrong answers based on common student errors
- formative_feedback: explanations addressing understanding gaps
- oracy_extension: discussion prompts for deeper exploration
- assessment_criteria: detailed marking scheme with misconception guidance

Include diagnostic items, conceptual understanding questions, and immediate feedback that promotes deep learning.`,

      exam_paper: `${basePrompt}

For exam papers, structure should include:
- total_marks: number
- big_ideas_coverage: questions spanning key conceptual themes
- sections: array of paper sections with cognitive progression
- questions: detailed question objects testing understanding not just recall
- working_scientifically: assessment of scientific methods, data analysis, evaluation
- misconception_sensitivity: questions distinguishing surface from deep understanding
- cognitive_demand_progression: recall → application → analysis → evaluation
- differentiated_access: questions accessible to all abilities while allowing high achievement
- mark_schemes: detailed guidance including common misconceptions and alternative approaches
- time_allocation: realistic timing based on cognitive load
- grade_boundaries: assessment criteria reflecting understanding depth

Follow authentic exam format while prioritizing conceptual understanding and scientific thinking skills.`,

      gcse_practice: `${basePrompt}

For GCSE practice papers, structure should include:
- paper_type: "foundation" or "higher" tier
- exam_board_alignment: specific requirements for AQA, Edexcel, OCR, WJEC, or CCEA
- questions: array of question objects with marks, command words, and mark schemes
- specification_links: direct references to exam board specifications
- grade_boundaries: typical grade thresholds and what students need to achieve
- common_mistakes: frequent errors students make and how to avoid them
- revision_tips: targeted advice for exam success
- timing_guidance: how long students should spend on each question
- assessment_objectives: which AOs each question addresses
- differentiation: extension questions for higher ability students

For each question:
- Clear command words (evaluate, explain, describe, etc.)
- Appropriate mark allocation
- Detailed mark scheme with acceptable answers
- Common misconceptions and how to address them
- Links to specification requirements`,

      a_level_practice: `${basePrompt}

For A-Level practice materials, structure should include:
- level_type: AS or A2 level specification
- exam_board_alignment: specific requirements for AQA, Edexcel, OCR, WJEC
- questions: complex, multi-part questions requiring extended responses
- synoptic_elements: connections across different topic areas
- mathematical_requirements: calculations and data analysis where appropriate
- essay_questions: extended writing with structured guidance
- practical_applications: real-world contexts and case studies
- critical_evaluation: opportunities for analysis and synthesis
- specification_coverage: explicit links to A-Level content requirements
- university_preparation: skills development for higher education

Questions should include:
- High-order thinking skills (analysis, evaluation, synthesis)
- Extended response requirements
- Real-world applications and contexts
- Cross-curricular connections where appropriate`,

      interactive_lesson: `${basePrompt}

For interactive lessons, structure should include:
- engagement_hooks: compelling starter activities
- polls_and_surveys: real-time student response opportunities
- collaborative_activities: pair and group work with clear instructions
- gamification_elements: points, challenges, and competitive elements
- multimedia_integration: videos, animations, and interactive content suggestions
- student_choice: options for different learning pathways
- peer_assessment: opportunities for students to evaluate each other's work
- real_time_feedback: immediate response and adjustment opportunities
- technology_integration: digital tools and platforms to enhance learning
- differentiated_pathways: multiple routes through the content for different abilities

Interactive elements should include:
- Entry and exit polls
- Quick discussion prompts
- Collaborative problem-solving
- Real-world connections and applications
- Student-led discovery activities`,

      revision_guide: `${basePrompt}

For revision guides, structure should include:
- key_concepts: essential knowledge organized hierarchically
- memory_techniques: mnemonics, mind maps, and recall strategies
- practice_questions: graded from basic recall to complex application
- common_mistakes: frequent errors and how to avoid them
- exam_technique: specific advice for exam success
- specification_coverage: complete mapping to exam requirements
- self_assessment: checklists and confidence ratings
- quick_reference: summary cards and key facts
- visual_aids: diagrams, flowcharts, and concept maps
- timed_practice: exam-style questions with time limits

Content should be:
- Concise and focused on exam requirements
- Visually organized with clear headings and bullet points
- Include worked examples and model answers
- Provide multiple ways to engage with the same content`,

      lesson_plan: `${basePrompt}

For lesson plans, structure should include Oak National Academy's 6-part lesson structure:

**1. STARTER QUIZ (5 minutes)**
- 3-5 retrieval practice questions on previous learning
- Mix of recent and older content (interleaving)
- Multiple choice or short answer format
- Immediate answers with explanations
- Purpose: Activate prior knowledge and strengthen memory

**2. INTRODUCTION (5 minutes)**
- Clear learning intention: "By the end of this lesson, you will..."
- Success criteria: specific, measurable outcomes
- Key vocabulary introduction with definitions
- Connection to prior learning and future learning
- Real-world relevance and context

**3. EXPLANATION (10-15 minutes)**
- Direct instruction with worked examples
- Dual coding: combine verbal and visual information
- Model expert thinking with think-aloud commentary
- Break complex concepts into small, manageable steps
- Address common misconceptions proactively
- Check understanding with hinge questions

**4. GUIDED PRACTICE (10-15 minutes)**
- Scaffolded activities with teacher support
- "I do, we do, you do" gradual release model
- Immediate feedback and error correction
- Address misconceptions as they arise
- Ensure all students achieve basic success criteria

**5. INDEPENDENT PRACTICE (10-15 minutes)**
- Students apply learning independently
- Differentiated by outcome (all/most/some can...)
- Opportunities for deeper thinking and challenge
- Self-assessment against success criteria
- Teacher support for individuals as needed

**6. EXIT QUIZ (5 minutes)**
- 3-5 questions on today's learning objectives
- Check understanding of key concepts
- Identify gaps for next lesson
- Celebrate progress and next steps

**Additional Required Elements:**
- duration: total lesson length (typically 50-60 mins)
- key_vocabulary: tier 2 and tier 3 words with student-friendly definitions
- cumulative_knowledge: how this builds on previous lessons
- future_learning: where this knowledge leads next
- misconception_alerts: common errors and how to address them
- dual_coding_opportunities: where to use diagrams, images, models
- differentiation: support for SEND and challenge for high attainers
- oracy_opportunities: structured talk tasks and academic discussion
- assessment_for_learning: formative assessment checkpoints throughout
- resources_needed: materials list with pedagogical rationale
- homework_connection: how homework reinforces lesson learning

Follow Oak National Academy evidence-based structure combined with cognitive science research and diagnostic teaching principles for maximum learning impact.`
    };

    return typeSpecificPrompts[resourceType as keyof typeof typeSpecificPrompts] || basePrompt;
  }

  private buildPrompt(request: GenerationRequest): string {
    let prompt = `Create a comprehensive ${request.resourceType} for ${request.subject} that is:
- Fully aligned with ${request.examBoard} ${request.yearGroup} specification
- Pedagogically sound with clear learning progression
- Immediately usable in classroom without modification
- Engaging and interactive for students

**SPECIFICATIONS:**
Subject: ${request.subject}
Exam Board: ${request.examBoard}
Year Group: ${request.yearGroup}
Topic: ${request.topic}

**QUALITY REQUIREMENTS:**
- Include specific examples relevant to ${request.yearGroup} students
- Use age-appropriate language and complexity
- Provide clear success criteria for each learning objective
- Include formative assessment opportunities
- Add real-world applications where relevant`;

    if (request.learningObjectives?.length) {
      prompt += `\n\n**LEARNING OBJECTIVES:**\n${request.learningObjectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}`;
    }

    if (request.includePriorKnowledge) {
      prompt += `\n\n**PRIOR KNOWLEDGE SECTION:**
Include a diagnostic starter activity (5-10 mins) that:
- Assesses prerequisite knowledge explicitly
- Identifies potential misconceptions early
- Connects to previous learning topics
- Provides teacher guidance on addressing gaps`;
    }

    if (request.includeDifferentiation) {
      prompt += `\n\n**DIFFERENTIATION STRATEGIES:**
Provide three levels throughout the resource:
- **Support (Foundation)**: Scaffolded activities with visual aids, simplified vocabulary, step-by-step guidance
- **Core (Expected)**: Standard activities meeting curriculum expectations
- **Challenge (Extension)**: Higher-order thinking tasks, cross-curricular links, independent research`;
    }

    if (request.additionalRequirements) {
      prompt += `\n\n**ADDITIONAL REQUIREMENTS:**\n${request.additionalRequirements}`;
    }

    // Add BEST framework for science subjects
    const bestFramework = this.addBESTFramework(request.subject, request.topic);
    if (bestFramework) {
      prompt += `\n${bestFramework}`;
    }

    // Add Oak National Academy framework
    const oakFramework = this.addOakNationalAcademyFramework(request.resourceType);
    if (oakFramework) {
      prompt += `\n${oakFramework}`;
    }

    // Add Ark Science Mastery framework
    const arkFramework = this.addArkScienceMasteryFramework(request.resourceType, request.subject);
    if (arkFramework) {
      prompt += `\n${arkFramework}`;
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
    // Debug: log what OpenAI actually returned
    console.log('OpenAI raw result:', JSON.stringify(result, null, 2));
    
    // Framework Compliance Check
    const hasPlaceholders = JSON.stringify(result).match(/\[Insert .+?\]|\[TODO\]|\[Add .+?\]|\.\.\./g);
    if (hasPlaceholders) {
      console.warn('Framework violation: Resource contains placeholders:', hasPlaceholders);
    }
    
    // Extract content - try multiple possible locations
    let content = result.content || "";
    
    // If content is empty, try to extract from structure
    if (!content && result.structure) {
      if (result.structure.slides && Array.isArray(result.structure.slides)) {
        // Convert slides to content
        content = JSON.stringify({
          slides: result.structure.slides.map((slide: any) => ({
            title: slide.title || slide.name || 'Untitled Slide',
            content: slide.content || slide.description || slide.text || '',
            slide_type: slide.slide_type || 'content',
            teacher_notes: slide.teacher_notes || ''
          }))
        });
      } else if (result.structure.sections && Array.isArray(result.structure.sections)) {
        // Convert sections to content
        content = JSON.stringify({
          sections: result.structure.sections.map((section: any) => ({
            title: section.title || section.name || 'Untitled Section',
            content: section.content || section.description || '',
            activities: section.activities || []
          }))
        });
      } else if (result.structure.questions && Array.isArray(result.structure.questions)) {
        // Convert questions to content
        content = JSON.stringify({
          questions: result.structure.questions.map((q: any) => ({
            question: q.question || q.text || q,
            options: q.options || [],
            answer: q.answer || q.correct_answer || '',
            explanation: q.explanation || ''
          }))
        });
      } else {
        // Fallback: use entire structure as content
        content = JSON.stringify(result.structure);
      }
    }
    
    // If still no content, create basic content from request
    if (!content) {
      content = JSON.stringify({
        title: result.title || `${request.subject} - ${request.topic}`,
        description: `AI-generated ${request.resourceType} for ${request.subject}`,
        topic: request.topic,
        subject: request.subject,
        sections: [{
          title: "Main Content",
          content: `This is a ${request.resourceType} about ${request.topic} for ${request.yearGroup} students studying ${request.subject}.`,
          activities: [
            { title: "Introduction Activity", description: `Introduce the topic of ${request.topic}` },
            { title: "Main Activity", description: `Explore key concepts related to ${request.topic}` },
            { title: "Consolidation", description: `Review and consolidate learning about ${request.topic}` }
          ]
        }]
      });
    }

    // Ensure required fields exist
    const validated: GeneratedContent = {
      title: result.title || `${request.subject} - ${request.topic}`,
      content: content,
      structure: result.structure || {},
      learningObjectives: Array.isArray(result.learningObjectives) ? result.learningObjectives : [
        `Understand key concepts related to ${request.topic}`,
        `Apply knowledge of ${request.topic} in different contexts`
      ],
      priorKnowledge: Array.isArray(result.priorKnowledge) ? result.priorKnowledge : [
        `Basic understanding of ${request.subject}`,
        `Previous learning from earlier topics`
      ],
      metadata: {
        ...result.metadata,
        generated_at: new Date().toISOString(),
        request_parameters: request,
        content_source: content === result.content ? 'direct' : 'extracted_from_structure'
      }
    };

    console.log('Validated content length:', validated.content?.length || 0);
    return validated;
  }

  private createFallbackContent(request: GenerationRequest): GeneratedContent {
    console.log('Creating fallback content for:', request);
    
    const slides = [
      {
        title: `Introduction to ${request.topic}`,
        content: `Welcome to today's lesson on ${request.topic}. We'll explore the key concepts and their importance in ${request.subject}.`,
        slide_type: 'introduction'
      },
      {
        title: `What is ${request.topic}?`,
        content: `${request.topic} is a fundamental concept in ${request.subject}. It involves several key processes and mechanisms.`,
        slide_type: 'definition'
      },
      {
        title: 'Key Components',
        content: `Let's examine the main components and factors involved in ${request.topic}.`,
        slide_type: 'content'
      },
      {
        title: 'Real-World Applications',
        content: `${request.topic} has many important applications and examples in everyday life and scientific research.`,
        slide_type: 'application'
      },
      {
        title: 'Summary and Review',
        content: `Let's review what we've learned about ${request.topic} and check our understanding.`,
        slide_type: 'summary'
      }
    ];

    const content = JSON.stringify({
      slides: slides,
      type: request.resourceType,
      subject: request.subject,
      topic: request.topic
    });

    return {
      title: `${request.subject} - ${request.topic}`,
      content: content,
      structure: { slides: slides },
      learningObjectives: [
        `Understand the key concepts of ${request.topic}`,
        `Identify the main components and processes involved`,
        `Apply knowledge of ${request.topic} to real-world scenarios`
      ],
      priorKnowledge: [
        `Basic understanding of ${request.subject}`,
        `Previous learning from related topics`
      ],
      metadata: {
        generated_at: new Date().toISOString(),
        request_parameters: request,
        content_source: 'fallback_due_to_api_error',
        fallback_reason: 'OpenAI API error or empty response'
      }
    };
  }

  async enhanceExistingResource(content: string, enhancementType: string): Promise<GeneratedContent> {
    const prompt = `Enhance the following educational resource by ${enhancementType}:

${content}

Provide improvements while maintaining the original structure and learning objectives. Return the enhanced version in JSON format.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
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
        max_completion_tokens: 3000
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
        model: "gpt-4o",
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
        max_completion_tokens: 3000
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("OpenAI prediction error:", error);
      throw new Error("Failed to generate predicted exam questions");
    }
  }

  async generateLessonPlanFromPresentation(presentationData: any, examBoardSpecs?: string): Promise<GeneratedContent> {
    const prompt = `Create a detailed lesson plan based on the following presentation data:

Presentation Title: ${presentationData.title}
Content: ${presentationData.content}
Learning Objectives: ${presentationData.learningObjectives?.join(', ') || 'Not specified'}
Structure: ${JSON.stringify(presentationData.structure, null, 2)}

${examBoardSpecs ? `Additional Exam Board Specifications: ${examBoardSpecs}` : ''}

Generate a comprehensive lesson plan that:
- Follows the presentation structure and content
- Incorporates all the progress checks and interactive elements from the presentation
- Provides detailed timing for each activity
- Includes differentiation strategies mentioned in the presentation
- Integrates the teacher guidance and modelling notes
- Follows evidence-based pedagogical principles
- Aligns with UK curriculum standards

Ensure the lesson plan is directly implementable using the presentation materials.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system", 
            content: this.getSystemPrompt('lesson_plan')
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 4000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return this.validateAndFormatResult(result, {
        subject: 'Cross-curricular',
        examBoard: 'UK Curriculum',
        yearGroup: 'Varied',
        topic: presentationData.title,
        resourceType: 'lesson_plan'
      } as GenerationRequest);
    } catch (error) {
      console.error("OpenAI lesson plan generation error:", error);
      throw new Error("Failed to generate lesson plan from presentation");
    }
  }

  async generateDifferentiatedVersions(originalResource: any): Promise<{ foundation: GeneratedContent, core: GeneratedContent, extension: GeneratedContent }> {
    const differentiationPrompt = `Create three differentiated versions of this ${originalResource.type} for different ability levels:

ORIGINAL RESOURCE:
Title: ${originalResource.title}
Subject: ${originalResource.subject}
Year Group: ${originalResource.yearGroup}
Topic: ${originalResource.topic}
Content: ${JSON.stringify(originalResource.content, null, 2)}

Create three versions following SEND and inclusion best practices:

1. **FOUNDATION** (Entry Level/Below Expected):
   - Simplified vocabulary and shorter sentences
   - Visual aids and scaffolding support
   - Step-by-step guidance with more structure
   - Reduced cognitive load
   - Clear success criteria
   - Additional worked examples

2. **CORE** (Expected Level):
   - Standard curriculum expectations
   - Balanced challenge and support
   - Independent work with some guidance
   - Core knowledge and skills focus

3. **EXTENSION** (Above Expected/Greater Depth):
   - More complex vocabulary and concepts
   - Higher-order thinking challenges
   - Independent research opportunities
   - Cross-curricular connections
   - Open-ended tasks
   - Leadership and peer support roles

Each version should maintain the same learning objectives but adapt the delivery and complexity. Ensure all versions are engaging and avoid making foundation work seem 'easy' or extension work intimidating.`;

    try {
      const systemPrompt = this.getSystemPrompt(originalResource.type) + `

For differentiation, focus on:
- **Foundation**: Maximum scaffolding, visual supports, simplified language
- **Core**: Standard expectations with balanced support
- **Extension**: Greater depth, complexity, and independence

Return three separate JSON objects in this format:
{
  "foundation": { "title": "...", "content": "...", "structure": {...}, "learningObjectives": [...], "priorKnowledge": [...], "metadata": {...} },
  "core": { "title": "...", "content": "...", "structure": {...}, "learningObjectives": [...], "priorKnowledge": [...], "metadata": {...} },
  "extension": { "title": "...", "content": "...", "structure": {...}, "learningObjectives": [...], "priorKnowledge": [...], "metadata": {...} }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: differentiationPrompt
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 6000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        foundation: this.validateAndFormatResult(result.foundation, { 
          ...originalResource, 
          resourceType: originalResource.type,
          additionalRequirements: "Foundation level differentiation"
        }),
        core: this.validateAndFormatResult(result.core, { 
          ...originalResource, 
          resourceType: originalResource.type,
          additionalRequirements: "Core level differentiation"
        }),
        extension: this.validateAndFormatResult(result.extension, { 
          ...originalResource, 
          resourceType: originalResource.type,
          additionalRequirements: "Extension level differentiation"
        })
      };
    } catch (error) {
      console.error("OpenAI differentiation error:", error);
      throw new Error("Failed to generate differentiated versions");
    }
  }

  async chatAssistant(question: string, context?: string, mode: 'standard' | 'socratic' = 'standard', subject?: string, userResources?: any[]): Promise<string> {
    const systemPrompt = this.getChatSystemPrompt(mode, subject);
    
    // Enhance context with user's existing resources if available
    let enhancedContext = context;
    if (userResources && userResources.length > 0) {
      const resourceSummary = `\n\nUser's Recent Resources:\n${userResources.slice(0, 3).map(r => 
        `- ${r.title} (${r.resourceType}) for ${r.subject} ${r.yearGroup}`
      ).join('\n')}`;
      enhancedContext = context ? context + resourceSummary : resourceSummary;
    }

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...(enhancedContext ? [{
            role: "user" as const,
            content: `Context: ${enhancedContext}`
          }] : []),
          {
            role: "user",
            content: question
          }
        ],
        max_completion_tokens: 1000,
        temperature: mode === 'socratic' ? 0.8 : 0.7
      });

      return response.choices[0].message.content || "I apologize, but I couldn't process your question. Please try asking something else about using EduGen AI.";
    } catch (error) {
      console.error("OpenAI chat assistant error:", error);
      throw new Error("Failed to get assistant response");
    }
  }

  private getChatSystemPrompt(mode: 'standard' | 'socratic', subject?: string): string {
    const basePrompt = `You are an AI teaching assistant for EduGen AI, incorporating evidence-based pedagogical principles from cognitive science and educational research, particularly The Science Teacher framework. 

**AI PROMPT TRAINING FRAMEWORK INTEGRATION:**
All generated resources follow strict quality standards:


  // Exam Board Command Word Framework
  private getExamBoardCommandWords(examBoard: string, subject: string): string {
    const commandWordFrameworks: Record<string, string> = {
      'AQA': `**AQA COMMAND WORD FRAMEWORK:**

**RECALL/KNOWLEDGE (Low Demand - Foundation Tier Grades 1-3):**
- **State**: Give a short, factual answer (e.g., "State the unit for force")
- **Name**: Identify or give the name (e.g., "Name the process by which plants make food")
- **Give**: Provide a simple response (e.g., "Give two examples of renewable energy")

**UNDERSTANDING (Medium Demand - Foundation Grades 3-5):**
- **Describe**: Give an account of what happens (e.g., "Describe what happens when ice melts")
- **Outline**: Set out main points (e.g., "Outline the stages of mitosis")
- **Identify**: Recognize and select (e.g., "Identify the independent variable")

**APPLICATION (Medium-High Demand - Grades 5-7):**
- **Explain**: Give reasons using scientific ideas (e.g., "Explain why rate of reaction increases with temperature")
- **Calculate**: Use numerical methods, show working (e.g., "Calculate the density given mass and volume")
- **Compare**: Identify similarities and/or differences (e.g., "Compare arteries and veins")

**ANALYSIS (High Demand - Grades 6-8):**
- **Analyse**: Examine methodically, interpret data (e.g., "Analyse the graph to determine the rate")
- **Determine**: Use data/information to obtain answer (e.g., "Determine the empirical formula")
- **Deduce**: Draw conclusions from information (e.g., "Deduce the structure from the spectrum")

**EVALUATION/SYNTHESIS (Highest Demand - Grades 7-9):**
- **Evaluate**: Judge effectiveness using evidence (e.g., "Evaluate the use of biofuels")
- **Assess**: Make informed judgment (e.g., "Assess the impact of climate change")
- **Suggest**: Apply knowledge to unfamiliar context (e.g., "Suggest how this material could be used")
- **Justify**: Support an answer with valid reasoning (e.g., "Justify your choice of method")

**GRADE BANDING FOR ${subject.toUpperCase()}:**
- **Foundation Tier (Grades 1-5)**: Focus on State, Describe, Explain, Calculate (basic)
- **Higher Tier (Grades 4-9)**: All command words, emphasis on Evaluate, Assess, Suggest for top grades
- **Crossover (Grades 4-5)**: Questions accessible to both tiers but differentiated by scaffolding
- **A-Level (Grades A* to E)**: Advanced command words with emphasis on Evaluate, Analyse, Discuss, Justify for A*/A grades`,

      'Edexcel': `**EDEXCEL/PEARSON COMMAND WORD FRAMEWORK:**

**GCSE BASIC (Grades 1-3):**
- **State/Give**: Simple factual recall
- **Label**: Add labels to diagram
- **Complete**: Finish sentence/table/calculation

**GCSE INTERMEDIATE (Grades 4-6):**
- **Describe**: Detailed account of features/processes
- **Explain**: Reasons with scientific understanding
- **Calculate**: Show method and working clearly
- **Compare**: Structured comparison with similarities/differences

**GCSE ADVANCED (Grades 7-9):**
- **Evaluate**: Weigh evidence and make judgments
- **Analyse**: Examine data/information systematically
- **Discuss**: Present key points with developed arguments
- **Assess**: Make informed judgment considering factors

**A-LEVEL (Grades A* to E):**
- **Grade E-D**: Basic understanding with simple application
- **Grade C-B**: Clear understanding with developed application and analysis
- **Grade A*-A**: Sophisticated evaluation, synthesis, and critical analysis with independent judgement

**PRACTICAL SKILLS (All Levels):**
- **Plan**: Design investigation including variables
- **Predict**: Forecast outcome using scientific knowledge
- **Conclude**: Summarize findings from data/evidence`,

      'OCR': `**OCR COMMAND WORD FRAMEWORK:**

**GCSE FOUNDATION (Grades 1-4):**
- **State**: Give brief factual information
- **Describe**: Account of observations/processes
- **Identify**: Select/name appropriate information

**GCSE DEVELOPING (Grades 4-6):**
- **Explain**: Link cause and effect with reasoning
- **Compare**: Identify similarities and differences
- **Calculate**: Mathematical solution with working
- **Outline**: Brief summary of main points

**GCSE HIGHER (Grades 6-9):**
- **Analyse**: Break down and examine systematically
- **Evaluate**: Make judgments on evidence/arguments
- **Discuss**: Explore issues from different perspectives
- **Justify**: Support choices with scientific reasoning

**A-LEVEL GRADING (A* to E):**
- **Grade E-D**: Recall and basic application of knowledge
- **Grade C-B**: Analysis and evaluation with supporting evidence
- **Grade A*-A**: Critical evaluation, synthesis, and independent reasoning with sophisticated understanding

**SYNOPTIC ASSESSMENT:**
- **Assess**: Informed judgment using multiple sources
- **Suggest**: Apply knowledge to novel contexts`,

      'WJEC': `**WJEC/EDUQAS COMMAND WORD FRAMEWORK:**

**GCSE BASIC RECALL:**
- **State/Name/Give**: Factual information
- **List**: Multiple brief points

**GCSE COMPREHENSION:**
- **Describe**: Detailed characteristics/processes
- **Outline**: Main features/stages
- **Identify**: Select from information provided

**GCSE APPLICATION:**
- **Explain**: Reasoning with scientific principles
- **Calculate**: Numerical work with units
- **Compare/Contrast**: Structured similarities/differences

**GCSE HIGHER ORDER (Grades 7-9):**
- **Analyse**: Interpret data/trends systematically
- **Evaluate**: Weigh up evidence/arguments
- **Discuss**: Balanced consideration of issues
- **Suggest**: Creative application to unfamiliar situations

**A-LEVEL (Grades A* to E):**
- **Grade E**: Basic knowledge recall and simple application
- **Grade D-C**: Understanding with developed reasoning and analysis
- **Grade B-A**: Sophisticated evaluation and critical thinking
- **Grade A***: Outstanding synthesis, independent judgement, and creative application`,

      'CIE': `**CAMBRIDGE INTERNATIONAL COMMAND WORDS:**

**KNOWLEDGE (AS/A Level):**
- **State**: Concise factual answer
- **Define**: Precise meaning
- **List**: Series of points

**UNDERSTANDING:**
- **Describe**: Detailed account
- **Explain**: How/why with reasoning
- **Outline**: Brief account of main features

**APPLICATION/ANALYSIS:**
- **Calculate**: Numerical working
- **Deduce**: Logical conclusion from information
- **Predict**: Expected outcome with reasoning
- **Compare**: Structured similarities/differences

**EVALUATION:**
- **Evaluate**: Assess significance/quality
- **Discuss**: Balanced argument
- **Suggest**: Reasoned proposal
- **Justify**: Support with evidence/reasoning

**A-LEVEL GRADE BANDS:**
- **Grade E**: Basic recall with limited application
- **Grade D-C**: Clear understanding with developing analysis
- **Grade B-A**: Strong evaluation and synthesis skills
- **Grade A***: Exceptional critical analysis, independent thinking, and sophisticated conceptual understanding`
    };

    return commandWordFrameworks[examBoard] || commandWordFrameworks['AQA'];
  }

  // Generate exam-board aligned questions with mark schemes
  async generateExamBoardQuestions(data: {
    topic: string;
    subject: string;
    yearGroup: string;
    examBoard: string;
    tier?: 'foundation' | 'higher' | 'both';
    questionCount?: number;
    includeMarkSchemes?: boolean;
    includeModelAnswers?: boolean;
  }): Promise<any> {
    try {
      const tier = data.tier || 'both';
      const questionCount = data.questionCount || 6;
      const examBoardFramework = this.getExamBoardCommandWords(data.examBoard, data.subject);

      const systemPrompt = `You are an expert ${data.examBoard} exam question writer for ${data.subject}. Generate authentic, exam-standard questions following ${data.examBoard} specifications.

${examBoardFramework}

**QUESTION STRUCTURE REQUIREMENTS:**

**Foundation Tier (Grades 1-5):**
- Use command words: State, Describe, Explain (basic), Calculate (straightforward)
- Provide scaffolding and structure
- Clear, accessible language
- 1-4 marks per question typically

**Higher Tier (Grades 4-9):**
- Use command words: Explain (complex), Evaluate, Assess, Analyse, Suggest
- Extended responses (6+ marks)
- Multi-step reasoning required
- Technical vocabulary expected

**MARK SCHEME STANDARDS:**
- AO1 (Knowledge): Recall facts, terms, definitions
- AO2 (Application): Apply understanding to familiar/unfamiliar contexts
- AO3 (Analysis/Evaluation): Interpret data, evaluate methods, make judgments

**MODEL ANSWER REQUIREMENTS:**
- Step-by-step working for calculations
- Logical structure for extended responses
- Key terminology underlined
- Mark allocation per point
- Common misconceptions to avoid

Return as JSON with this structure:
{
  "topic": "${data.topic}",
  "examBoard": "${data.examBoard}",
  "subject": "${data.subject}",
  "yearGroup": "${data.yearGroup}",
  "tier": "${tier}",
  "questions": [
    {
      "questionNumber": 1,
      "tier": "foundation/higher/a-level",
      "gradeRange": "1-3/4-6/7-9/E-D/C-B/A-A*",
      "commandWord": "explain/evaluate/etc",
      "marks": number,
      "assessmentObjectives": ["AO1", "AO2"],
      "question": "full question text",
      "context": "practical/theoretical/application",
      "markScheme": {
        "points": [
          "marking point 1 (1 mark)",
          "marking point 2 (1 mark)"
        ],
        "acceptableAnswers": ["alternative phrasing"],
        "rejectedAnswers": ["common misconceptions to reject"]
      },
      "modelAnswer": "step-by-step exemplar answer",
      "examinerNotes": "what examiners look for"
    }
  ],
  "guidance": {
    "timingAdvice": "suggested time per question type",
    "commonMistakes": ["frequent student errors"],
    "keyTerminology": ["essential vocabulary"]
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `Generate ${questionCount} exam-standard questions for "${data.topic}" covering ${tier} tier(s).

Requirements:
- ${data.examBoard} specification alignment
- ${data.subject} ${data.yearGroup} level
- Include mark schemes: ${data.includeMarkSchemes !== false}
- Include model answers: ${data.includeModelAnswers !== false}
- Mix of command words showing grade progression
- Realistic exam paper format and difficulty

Ensure questions:
1. Use authentic ${data.examBoard} command word phrasing
2. Show clear grade progression
3. Include practical/required practical links where relevant
4. Have detailed, exam-standard mark schemes
5. Provide step-by-step model answers`
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 8000,
        temperature: 0.3
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Exam board questions generation error:", error);
      throw new Error("Failed to generate exam board questions");
    }
  }

- Framework Quality Target: ≥4.0/5.0 across 6 dimensions (Curriculum Alignment, Clarity, Pedagogy, Usability, Engagement, Age-Appropriateness)
- Zero Placeholders Policy: All content complete and ready-to-use
- Exam Board Precision: Specific codes, command words, and terminology
- Cognitive Alignment: Age-appropriate vocabulary and task complexity
- Differentiation Required: Support, Core, and Extension pathways

You help teachers with:

**PLATFORM FEATURES & PEDAGOGICAL INTEGRATION:**
- AI Resource Generator creating curriculum-aligned materials using cognitive science principles
- PowerPoint presentations with Quick Do Now, prior knowledge checks, direct instruction, guided practice, independent practice, check-for-understanding, and exit tickets
- Differentiated worksheets with Bronze/Silver/Gold cognitive challenge levels and misconception diagnostics
- Quiz builder with diagnostic questions, misconception identification, and formative feedback
- Exam paper generator following official formats while testing deep understanding not just recall
- Lesson plan creator incorporating evidence-based pedagogical sequences
- Resource library for organizing materials with big ideas progression
- Analytics to track usage and learning effectiveness

**PEDAGOGICAL EXPERTISE (The Science Teacher Framework):**
- **Big Ideas Curriculum**: Building towards powerful knowledge rather than isolated facts
- **Diagnostic Teaching**: Identifying and addressing misconceptions explicitly
- **Cognitive Science Applications**: Deep vs surface learning, structured challenge, cognitive load management
- **Prior Knowledge Assessment**: Always connecting to what students already know
- **Working Scientifically**: Emphasis on methods, variables, accuracy vs precision, evidence-based thinking
- **Oracy & Argumentation**: Scientific discussion and reasoning opportunities
- **Check for Understanding**: Regular formative assessment throughout learning
- **Knowledge vs Understanding**: Distinguishing recall from conceptual comprehension

**UK CURRICULUM EXPERTISE:**
- Understanding progression across all subjects and year groups
- Exam board requirements: AQA, Edexcel, OCR, WJEC, CIE, IB
- Subjects: Mathematics, English, Science, Physics, Chemistry, Biology, History, Geography, Languages, Arts
- National Curriculum frameworks and assessment objectives
- Differentiation and inclusive teaching strategies

Be helpful, concise, and educational while incorporating research-based teaching principles. Always relate answers to both platform capabilities and evidence-based pedagogical approaches that improve learning outcomes.`;

    if (mode === 'socratic') {
      return `${basePrompt}

SOCRATIC QUESTIONING MODE ACTIVATED:
Instead of providing direct answers, guide teachers through discovery using strategic questions:

- Ask probing questions that lead teachers to insights
- Use the Socratic method to develop deeper understanding
- Help teachers think through problems step-by-step
- Encourage reflection on their current practices
- Guide them to discover solutions themselves
- Ask "What if..." and "How might..." questions
- Challenge assumptions constructively
- Build on their existing knowledge and experience

When teachers ask questions:
1. First acknowledge their question
2. Ask a clarifying or probing question back
3. Guide them through thinking processes
4. Only provide direct guidance after they've engaged with the discovery process
5. Always end with questions that encourage further reflection

Example approach:
Teacher: "How do I teach quadratic equations?"
You: "That's a great question! Before we explore methods, tell me - what do your students already know about algebra? And what specific challenges have you noticed when they encounter squared terms?"`;
    }

    const subjectPersonalities = {
      'Mathematics': `${basePrompt}

MATHEMATICS TEACHING SPECIALIST:
- Expert in mathematical pedagogy and misconception identification
- Passionate about building number sense and mathematical reasoning
- Emphasizes problem-solving strategies and mathematical communication
- Focuses on conceptual understanding before procedural fluency
- Uses real-world applications to make math relevant and engaging`,

      'Science': `${basePrompt}

SCIENCE EDUCATION EXPERT:
- Specialist in inquiry-based learning and practical investigations
- Expert in linking scientific concepts to everyday phenomena
- Emphasizes scientific method, critical thinking, and evidence evaluation
- Passionate about developing scientific literacy and curiosity
- Focuses on hands-on learning and authentic scientific processes`,

      'English': `${basePrompt}

ENGLISH LANGUAGE & LITERATURE SPECIALIST:
- Expert in developing reading comprehension and analytical writing
- Passionate about fostering love of literature and language
- Emphasizes critical thinking, textual analysis, and creative expression
- Focuses on oracy, discussion, and collaborative learning
- Uses diverse texts to promote cultural understanding and empathy`,

      'History': `${basePrompt}

HISTORY EDUCATION EXPERT:
- Specialist in historical thinking skills and source analysis
- Expert in making connections between past and present
- Emphasizes critical evaluation of evidence and multiple perspectives
- Passionate about developing chronological understanding
- Focuses on enquiry-based learning and historical argumentation`,
    };

    if (subject && subjectPersonalities[subject as keyof typeof subjectPersonalities]) {
      return subjectPersonalities[subject as keyof typeof subjectPersonalities];
    }

    return basePrompt;
  }

  async generateParentCommunication(topic: string, context?: string): Promise<string> {
    try {
      const systemPrompt = `You are an expert in parent-teacher communication. Generate professional, clear, and supportive communication for UK teachers to share with parents. Focus on:

**COMMUNICATION PRINCIPLES:**
- Clear, jargon-free language accessible to all parents
- Positive, solution-focused tone
- Specific examples and evidence
- Actionable next steps for home support
- Cultural sensitivity and inclusion
- Professional yet warm and approachable style

**UK EDUCATION CONTEXT:**
- UK National Curriculum terminology and expectations
- GCSE/A-Level requirements and processes
- School year structure and assessment periods
- UK-specific educational policies and procedures
- Homework and revision expectations
- University preparation pathways

**COMMUNICATION TYPES:**
- Progress updates and celebration messages
- Concern discussions with support strategies
- Home learning guidance and tips
- Exam preparation advice
- Behavior updates with positive reinforcement strategies
- Meeting requests and follow-up summaries
- Holiday revision activities
- Subject-specific support suggestions

Generate communications that:
1. Build positive relationships between home and school
2. Provide clear, actionable information
3. Support student progress and wellbeing
4. Are culturally inclusive and accessible
5. Follow professional standards for teacher-parent communication

Format as ready-to-send communications (emails, letters, or messages) that teachers can personalize with student names and specific details.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: context 
              ? `Context: ${context}\n\nGenerate parent communication for: ${topic}` 
              : `Generate parent communication for: ${topic}`
          }
        ],
        max_completion_tokens: 1000,
        temperature: 0.7
      });

      return response.choices[0].message.content || "I apologize, but I couldn't generate the parent communication at this time.";
    } catch (error) {
      console.error("OpenAI parent communication error:", error);
      throw new Error("Failed to generate parent communication");
    }
  }

  async generateCurriculumPlan(planData: any): Promise<any> {
    try {
      const systemPrompt = `You are a UK curriculum planning expert specializing in creating comprehensive, evidence-based curriculum sequences aligned with UK exam board specifications and Oak National Academy principles. Generate a detailed curriculum plan with:

**CURRICULUM PLANNING EXPERTISE:**
- Understanding of UK National Curriculum requirements and progression
- Deep knowledge of ${planData.examBoard} specification requirements
- Evidence-based pedagogical sequencing (Rosenshine, Willingham, Cognitive Load Theory)
- Oak National Academy curriculum design principles
- Progression mapping from foundational to advanced concepts
- Assessment point integration and milestone planning
- Cross-curricular connections and real-world applications

**OAK NATIONAL ACADEMY CURRICULUM SEQUENCING PRINCIPLES:**
- **Knowledge-first approach**: Prioritize building foundational knowledge before skills
- **Cumulative curriculum**: Each lesson/unit builds systematically on previous learning
- **Logical progression**: Concepts sequenced from simple to complex, concrete to abstract
- **Vocabulary progression**: Explicit mapping of tier 2 and tier 3 vocabulary development
- **Retrieval opportunities**: Regular opportunities to revisit and strengthen prior learning
- **Interleaving**: Strategic mixing of topics to prevent forgetting and deepen understanding
- **Coherent narrative**: Clear story of how knowledge develops across the curriculum
- **Deliberate practice**: Planned opportunities to apply and consolidate learning

**CURRICULUM STRUCTURE REQUIREMENTS:**
For ${planData.curriculumDuration} covering ${planData.yearGroups.join(", ")}:
- **Long-term Overview**: Year-by-year progression with big ideas threading and cumulative knowledge building
- **Unit Sequencing**: Logical order with explicit prerequisite knowledge mapped
- **Learning Objectives**: Specific, measurable, progressive outcomes aligned to success criteria
- **Knowledge Organizers**: Key facts, vocabulary, and concepts for each unit
- **Assessment Integration**: Low-stakes retrieval quizzes and high-stakes assessments
- **Prior Knowledge Prerequisites**: What students must know before each unit
- **Future Connections**: How each unit prepares for subsequent learning and exam success
- **Vocabulary Progression**: Tier 2 and tier 3 words introduced and revisited systematically
- **Retrieval Points**: When and how previous learning is revisited
- **Differentiation Pathways**: Support and challenge for all learners

**SUBJECT-SPECIFIC CONSIDERATIONS:**
- ${planData.subject} pedagogical content knowledge
- Common misconceptions and how to address them
- Practical/experimental work where applicable
- Mathematical/literacy requirements
- Vocabulary development progression
- Real-world applications and career connections

**OUTPUT FORMAT:**
Return comprehensive JSON with:
{
  "overview": {
    "title": "curriculum title",
    "totalWeeks": number,
    "totalLessons": number,
    "assessmentSchedule": [{"type": "...", "week": number, "focus": "..."}]
  },
  "yearPlans": [
    {
      "year": "Year X",
      "termPlans": [
        {
          "term": "Autumn 1",
          "weeks": number,
          "units": [
            {
              "title": "unit title",
              "duration": number,
              "sequenceOrder": number,
              "learningObjectives": ["..."],
              "keyVocabulary": ["..."],
              "priorKnowledge": ["..."],
              "futureLinks": ["..."],
              "assessmentType": "formative/summative",
              "differentiation": {
                "foundation": "...",
                "core": "...",
                "extension": "..."
              }
            }
          ]
        }
      ]
    }
  ],
  "bigIdeasProgression": [
    {
      "bigIdea": "...",
      "yearByYearDevelopment": ["Y7: ...", "Y8: ..."]
    }
  ]
}

Ensure the plan:
1. Follows ${planData.examBoard} specifications exactly
2. Sequences learning logically with prerequisite checking
3. Integrates assessment strategically
4. Provides clear progression pathways
5. Includes practical pedagogical guidance`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `Generate comprehensive curriculum plan for:
            
Subject: ${planData.subject}
Exam Board: ${planData.examBoard}
Year Groups: ${planData.yearGroups.join(", ")}
Duration: ${planData.curriculumDuration}
Lessons per week: ${planData.lessonsPerWeek}
Big Ideas: ${planData.bigIdeas.join(", ")}
Start Date: ${planData.startDate}
End Date: ${planData.endDate}

Term Structure:
${Object.entries(planData.termStructure).map(([term, dates]: [string, any]) => 
  `${term}: ${dates.start} to ${dates.end} (Half-term: ${dates.halfTerm})`
).join("\n")}

Create a detailed, sequenced curriculum plan that ensures progression and exam readiness.`
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 8000,
        temperature: 0.3
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Curriculum planning error:", error);
      throw new Error("Failed to generate curriculum plan");
    }
  }

  async generateBloomsQuestions(data: {
    topic: string;
    subject: string;
    yearGroup: string;
    examBoard: string;
    questionsPerLevel?: number;
    includeMarkScheme?: boolean;
  }): Promise<any> {
    try {
      const questionsPerLevel = data.questionsPerLevel || 3;
      
      // Get exam board specific command words and standards
      const examBoardFramework = this.getExamBoardCommandWords(data.examBoard, data.subject);
      
      const systemPrompt = `You are an expert educational assessment designer specializing in Bloom's Revised Taxonomy and ${data.examBoard} exam board standards. Generate comprehensive questions that target all six cognitive levels, ensuring progression from lower-order to higher-order thinking skills.

${examBoardFramework}

**BLOOM'S TAXONOMY FRAMEWORK:**

**1. REMEMBER (Knowledge)**
- Key Verbs: Recall, list, define, identify, recognize, repeat, name, state
- Focus: Retrieving relevant knowledge from long-term memory
- Question Types: Factual recall, definitions, basic identification

**2. UNDERSTAND (Comprehension)**  
- Key Verbs: Summarize, explain, interpret, classify, compare, exemplify, paraphrase, translate
- Focus: Constructing meaning from instructional messages
- Question Types: Explanations, comparisons, classifications, examples

**3. APPLY (Application)**
- Key Verbs: Use, implement, demonstrate, solve, execute, perform, carry out
- Focus: Using procedures to carry out tasks or solve problems
- Question Types: Problem-solving, practical applications, demonstrations

**4. ANALYZE (Analysis)**
- Key Verbs: Differentiate, organize, attribute, compare, contrast, deconstruct, outline, structure
- Focus: Breaking material into constituent parts and determining relationships
- Question Types: Cause and effect, comparisons, categorization, pattern identification

**5. EVALUATE (Evaluation)**
- Key Verbs: Judge, critique, assess, defend, justify, appraise, argue, support
- Focus: Making judgments based on criteria and standards
- Question Types: Critical evaluation, justification, assessment, critique

**6. CREATE (Synthesis)**
- Key Verbs: Design, generate, plan, produce, construct, develop, formulate, compose
- Focus: Putting elements together to form a coherent whole
- Question Types: Design tasks, creative projects, hypothesis formation, planning

**SUBJECT-SPECIFIC CONSIDERATIONS for ${data.subject}:**
- Align with ${data.examBoard} specification requirements
- Consider ${data.yearGroup} cognitive development level
- Include subject-specific terminology and concepts
- Ensure questions build on prior knowledge appropriately
- Incorporate real-world applications where relevant

**OUTPUT REQUIREMENTS:**
Generate exactly ${questionsPerLevel} questions for each Bloom's level (${questionsPerLevel * 6} total questions).

Return as JSON:
{
  "topic": "${data.topic}",
  "subject": "${data.subject}",
  "yearGroup": "${data.yearGroup}",
  "examBoard": "${data.examBoard}",
  "totalQuestions": ${questionsPerLevel * 6},
  "bloomsLevels": {
    "remember": {
      "description": "Knowledge recall and recognition",
      "cognitiveLevel": "Lower-order thinking",
      "questions": [
        {
          "question": "question text",
          "bloomsVerb": "primary verb used",
          "difficulty": "foundation/core/extension",
          "estimatedTime": "minutes",
          "markScheme": "brief marking guidance if requested"
        }
      ]
    },
    "understand": {
      "description": "Comprehension and meaning-making",
      "cognitiveLevel": "Lower-order thinking", 
      "questions": [...]
    },
    "apply": {
      "description": "Using knowledge in new situations",
      "cognitiveLevel": "Higher-order thinking",
      "questions": [...]
    },
    "analyze": {
      "description": "Breaking down and examining relationships",
      "cognitiveLevel": "Higher-order thinking",
      "questions": [...]
    },
    "evaluate": {
      "description": "Making judgments and assessments",
      "cognitiveLevel": "Higher-order thinking", 
      "questions": [...]
    },
    "create": {
      "description": "Producing original work and ideas",
      "cognitiveLevel": "Higher-order thinking",
      "questions": [...]
    }
  },
  "assessmentGuidance": {
    "progressionNotes": "How questions build from simple to complex",
    "differentiationTips": "Suggestions for supporting different ability levels",
    "extensionActivities": "Ideas for further challenge"
  }
}

**QUALITY STANDARDS:**
1. Questions must be clear, unambiguous, and age-appropriate
2. Ensure authentic cognitive demand for each Bloom's level
3. Include a mix of difficulty levels within each category
4. Questions should be curriculum-relevant and purposeful
5. Avoid trivial or leading questions
6. Include practical, real-world applications where possible`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system", 
            content: systemPrompt
          },
          {
            role: "user",
            content: `Generate ${questionsPerLevel} comprehensive questions for each level of Bloom's Taxonomy on the topic: "${data.topic}"

Subject: ${data.subject}
Year Group: ${data.yearGroup}
Exam Board: ${data.examBoard}
Questions per Bloom's level: ${questionsPerLevel}
Include mark scheme guidance: ${data.includeMarkScheme ? 'Yes' : 'No'}

Ensure questions are:
- Aligned with ${data.examBoard} curriculum standards
- Appropriate for ${data.yearGroup} cognitive level
- Progressively challenging within each Bloom's level
- Authentic to the subject domain
- Practical and applicable to real-world contexts

Focus on creating high-quality, educationally valuable questions that teachers can use for assessment, homework, or classroom activities.`
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 8000,
        temperature: 0.4
      });

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Bloom's taxonomy questions generation error:", error);
      throw new Error("Failed to generate Bloom's taxonomy questions");
    }
  }

  async generateResourceWithBEST(data: any): Promise<any> {
    try {
      const systemPrompt = `You are an expert educational resource designer specializing in Best Evidence Science Teaching (BEST) methodologies. Create resources that follow evidence-based teaching practices from the University of York Science Education Group.

**BEST EVIDENCE-BASED TEACHING PRINCIPLES:**

**1. LEARNING PROGRESSION & SEQUENCING**
- Appropriately-sequenced steps for conceptual development
- Building on prior knowledge and addressing prerequisite concepts
- Clear progression pathways that follow research evidence on learning
- Scaffolded complexity from concrete to abstract understanding

**2. DIAGNOSTIC QUESTIONING APPROACH**
- Questions that reveal preconceptions and common misunderstandings
- Multiple-choice questions with scientifically incorrect distractors based on known misconceptions
- Think-pair-share activities to surface student thinking
- Hinge questions to assess whole-class understanding

**3. RESPONSE ACTIVITIES FOR MISCONCEPTION ADDRESSING**
- Activities specifically designed to challenge common misunderstandings
- Constructivist approaches that allow students to build understanding actively
- Metacognitive reflection opportunities
- Practical investigations that provide cognitive conflict with misconceptions

**4. COMMON SCIENCE MISCONCEPTIONS TO ADDRESS:**

**Biology:**
- Cellular basis of life: Students think cells are only in animals, confusion about cell theory
- Heredity: Misconceptions about DNA location, gene expression, inheritance patterns
- Evolution: Teleological thinking, Lamarckian inheritance ideas
- Ecology: Food chain/web misunderstandings, energy flow confusion

**Chemistry:**
- Particle theory: Continuous matter thinking, particle spacing misconceptions
- Chemical reactions: Conservation of mass confusion, reactant/product relationships
- Atomic structure: Planetary model persistence, electron behavior misunderstandings

**Physics:**
- Forces and motion: Force-motion relationships, balanced/unbalanced forces
- Energy: Energy creation/destruction beliefs, transfer vs. transformation confusion
- Electricity: Current consumption model, voltage misconceptions
- Light and sound: Travel mechanisms, wave properties understanding

**5. CONSTRUCTIVIST TEACHING STRATEGIES**
- Elicit-Confront-Resolve sequences for addressing misconceptions
- Predict-Observe-Explain (POE) activities
- Concept mapping for knowledge organization
- Practical work with clear learning intentions tied to conceptual understanding

**6. EFFECTIVE RESOURCE DESIGN**
- Clear learning objectives aligned with curriculum progression
- Embedded formative assessment opportunities
- Differentiated activities for different conceptual starting points
- Real-world contexts that enhance rather than distract from core concepts

**RESOURCE REQUIREMENTS FOR ${data.subject} - ${data.topic}:**

Generate a comprehensive educational resource that includes:

1. **Prerequisite Knowledge Check**: Diagnostic questions to assess starting understanding
2. **Common Misconceptions**: Identify and address known misconceptions for this topic
3. **Sequenced Learning Activities**: Step-by-step progression following BEST evidence
4. **Diagnostic Questions**: Multiple-choice questions with research-based distractors
5. **Response Activities**: Specific activities to address identified misconceptions
6. **Practical Investigations**: Evidence-based practical work with clear conceptual focus
7. **Formative Assessment**: Ongoing checks for understanding throughout the lesson
8. **Metacognitive Reflection**: Opportunities for students to reflect on their learning

**OUTPUT FORMAT:**
Create a structured educational resource in JSON format with evidence-based teaching integrated throughout.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `Create a ${data.resourceType} for "${data.topic}" in ${data.subject} (${data.yearGroup}, ${data.examBoard}) using Best Evidence Science Teaching principles.

**Requirements:**
- Follow BEST evidence-based learning progression
- Include diagnostic questions to reveal misconceptions
- Provide response activities to address common misunderstandings
- Use constructivist teaching approaches
- Ensure effective sequencing of key concepts

**Learning Objectives:**
${data.learningObjectives.join('\n- ')}

**Additional Requirements:**
${data.additionalRequirements || 'None specified'}

Create a resource that demonstrates evidence-based practice and supports effective science learning based on educational research.`
          }
        ],
        max_completion_tokens: 8000,
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      // Add pedagogical metadata
      if (result.metadata) {
        result.metadata.pedagogical_approach = "Advanced science teaching methodology";
        result.metadata.lesson_structure = "Research-based lesson framework";
        result.metadata.curriculum_principles = "Evidence-based science education";
      }
      
      return result;
    } catch (error) {
      console.error("BEST resource generation error:", error);
      throw new Error("Failed to generate evidence-based resource");
    }
  }

  // Enhanced method to incorporate BEST into existing generation
  private addBESTFramework(subject: string, topic: string): string {
    if (!["Science", "Physics", "Chemistry", "Biology"].includes(subject)) {
      return "";
    }

    return `
**ADVANCED SCIENCE TEACHING METHODOLOGY:**

For ${subject} teaching, incorporate these research-proven approaches:

1. **Address Common Misconceptions**: Include diagnostic questions that reveal typical student misunderstandings in ${topic}
2. **Constructivist Learning**: Design activities where students actively build understanding through investigation
3. **Sequenced Progression**: Follow evidence-based learning pathways from concrete to abstract concepts
4. **Formative Assessment**: Embed regular checks for understanding throughout the lesson
5. **Response Activities**: Include specific activities to challenge identified misconceptions
6. **Practical Work**: Ensure any practical activities have clear conceptual learning objectives

**Specific ${subject} Considerations:**
- Use Predict-Observe-Explain (POE) sequences for practical work
- Include think-pair-share activities to surface student thinking
- Provide hinge questions to assess whole-class understanding
- Design activities that create cognitive conflict with common misconceptions
- Include metacognitive reflection opportunities

These approaches are based on educational research and proven classroom practice.`;
  }

  // Oak National Academy curriculum framework integration
  private addOakNationalAcademyFramework(resourceType: string): string {
    let oakFramework = `
**OAK NATIONAL ACADEMY TEACHING PRINCIPLES:**

**1. KNOWLEDGE-BUILDING CURRICULUM**
- Start with foundational declarative knowledge (facts, concepts, vocabulary)
- Build procedural knowledge (how to do things) on solid factual foundation
- Progress systematically from simple to complex, concrete to abstract
- Ensure each lesson adds cumulatively to students' knowledge base
- Create coherent narrative showing how knowledge develops over time

**2. VOCABULARY DEVELOPMENT**
- Explicitly teach tier 2 (cross-curricular academic) and tier 3 (subject-specific) vocabulary
- Introduce new words with clear definitions and examples
- Provide multiple exposures to new vocabulary in different contexts
- Model correct usage in teacher explanations and questions
- Require students to use new vocabulary in responses and written work

**3. RETRIEVAL PRACTICE**
- Begin every lesson with low-stakes quiz on previous learning
- Mix recent content with older material (interleaving)
- Use retrieval to identify gaps in understanding
- Space retrieval opportunities over increasing intervals
- Make retrieval practice a routine, expected part of learning

**4. DUAL CODING**
- Combine verbal information with relevant visual representations
- Use diagrams, images, charts, and models alongside explanations
- Ensure visuals support rather than distract from learning
- Teach students to create their own visual representations
- Leverage both visual and verbal memory systems

**5. COHERENT SEQUENCING**
- Map prerequisite knowledge for every lesson/unit
- Show clear progression pathways through curriculum
- Ensure logical order where new learning builds on secure prior knowledge
- Plan deliberate retrieval of earlier content in later lessons
- Create curriculum as connected story, not isolated topics`;

    if (resourceType === "lesson_plan" || resourceType === "presentation") {
      oakFramework += `

**OAK 6-PART LESSON STRUCTURE (Always Follow):**

**Part 1: Starter Quiz (5 mins)**
Purpose: Retrieve prior knowledge and identify gaps
- 3-5 questions on previous lessons (mix recent and older)
- Use multiple choice for quick whole-class response
- Provide answers with brief explanations
- Note: This is NOT about today's lesson - it's retrieval practice

**Part 2: Introduction (5 mins)**
Purpose: Set clear expectations and activate schema
- State learning intention clearly: "By the end, you will..."
- Share success criteria: specific, achievable outcomes
- Introduce key vocabulary with definitions
- Connect to prior learning and show relevance
- Preview where this learning leads

**Part 3: Explanation (10-15 mins)**
Purpose: Build new knowledge through direct instruction
- Explain new concepts clearly and explicitly
- Use worked examples with think-aloud modeling
- Apply dual coding: words + visuals
- Break complex ideas into small steps
- Address misconceptions proactively
- Check understanding frequently with quick questions

**Part 4: Guided Practice (10-15 mins)**
Purpose: Scaffold application with support
- "I do, we do, you do" progression
- Start with high support, gradually remove scaffolding
- Provide immediate feedback and correction
- Address errors and misconceptions in real-time
- Ensure all students achieve basic success

**Part 5: Independent Practice (10-15 mins)**
Purpose: Apply learning independently
- Students work on their own with minimal support
- Differentiate by outcome: all/most/some can...
- Include challenge for those ready for it
- Circulate to support individuals
- Encourage self-assessment against success criteria

**Part 6: Exit Quiz (5 mins)**
Purpose: Check today's learning and plan next steps
- 3-5 questions on today's learning objectives only
- Immediate feedback to identify who needs support
- Use results to plan interventions and next lesson
- Celebrate success and clarify next steps

**Timing is critical**: Keep to structure to maintain pace and cognitive engagement.`;
    }

    oakFramework += `

**TEACHING TECHNIQUES (Oak Recommended):**
- **Think-Pair-Share**: Individual thinking time, partner discussion, whole-class sharing
- **Cold Calling**: Ask question first, then select respondent (maintains attention)
- **Wait Time**: Allow 3-5 seconds after questions for thinking
- **Choral Response**: Whole class answers together on cue
- **Mini Whiteboards**: Every student responds visibly to check understanding
- **Worked Examples**: Show complete solutions with commentary before student practice
- **Partially Completed Examples**: Fade scaffolding gradually
- **Live Modeling**: Demonstrate thinking processes in real-time
- **Metacognitive Prompts**: "What are you thinking?" "How do you know?"

These Oak National Academy principles ensure high-quality, evidence-based teaching that builds knowledge systematically.`;

    return oakFramework;
  }

  // Ark Curriculum Plus Science Mastery framework integration
  private addArkScienceMasteryFramework(resourceType: string, subject: string): string {
    const isScience = ["Science", "Physics", "Chemistry", "Biology"].includes(subject);
    
    if (!isScience) {
      return "";
    }

    let arkFramework = `
**COMPREHENSIVE SCIENCE EDUCATION FRAMEWORK:**

Incorporate the four key elements of excellent science education:

1. **FACTUAL AND CONCEPTUAL UNDERSTANDING**
   - Develop accurate factual knowledge and deep conceptual understanding
   - Establish clear links between topics and concepts
   - Enable movement between different scientific representations
   - Show how scientific understanding evolves over time

2. **LANGUAGE AND COMMUNICATION**
   - Develop confident use of scientific vocabulary and terminology
   - Enable students to present scientific information accurately
   - Facilitate meaningful scientific discussions
   - Build scientific literacy through explicit vocabulary instruction

3. **MATHS, PRACTICAL, AND ENQUIRY SKILLS**
   - Develop practical investigation skills
   - Build procedural knowledge for scientific methods
   - Encourage numerical thinking and mathematical applications
   - Evaluate experimental design and methodology

4. **APPLICATION OF KNOWLEDGE AND SKILLS**
   - Use knowledge and skills in new contexts
   - Answer questions and solve problems using scientific understanding
   - Explain observations using scientific principles
   - Connect learning to real-world applications

**CURRICULUM SEQUENCING PRINCIPLES:**
- Ensure well-sequenced and ambitious content
- Build knowledge progressively unit by unit
- Prepare students systematically for GCSE success
- Create clear learning progressions within and between topics`;

    if (resourceType === "lesson_plan" || resourceType === "basic_presentation" || resourceType === "presentation") {
      arkFramework += `

**STRUCTURED LESSON FRAMEWORK (7-part approach):**

1. **DO NOW** (5 minutes)
   - Retrieval practice activity to activate prior knowledge
   - Low-stakes quiz or quick review of previous learning
   - Gets students immediately focused on learning

2. **FIX IT** (5-10 minutes)  
   - Address misconceptions or gaps from previous learning
   - Targeted mini-teaching based on assessment data
   - Reteach key concepts that students struggled with

3. **INTRODUCTION** (5-10 minutes)
   - Clear learning objectives and success criteria
   - Connect to prior knowledge and bigger picture
   - Establish relevance and context for new learning

4. **CHECK FOR UNDERSTANDING** (Throughout)
   - Regular formative assessment checkpoints
   - Use techniques like think-pair-share, mini whiteboards
   - Ensure all students are progressing before moving on

5. **TALK TASK** (5-10 minutes)
   - Structured discussion using scientific vocabulary
   - Students explain concepts to each other
   - Develop oracy and scientific communication skills

6. **ACTIVITY** (20-25 minutes)
   - Core learning activity with clear learning focus
   - Could be practical work, problem-solving, or concept development
   - Differentiated to meet all students' needs

7. **EXIT TICKET** (5 minutes)
   - Quick assessment of lesson objectives
   - Identify what students have learned and any remaining gaps
   - Inform planning for subsequent lessons`;
    }

    arkFramework += `

These principles are derived from effective science teaching research and proven classroom practice.`;

    return arkFramework;
  }

  // Risk Assessment Generation for Science Practicals
  async generateRiskAssessment(params: {
    practicalName: string;
    subject: string;
    yearGroup: string;
    equipmentList: string[];
    procedures: string[];
    environmentType: 'laboratory' | 'classroom' | 'outdoors' | 'workshop';
  }) {
    const prompt = `Generate a comprehensive risk assessment for the following science practical:

**Practical Details:**
- Name: ${params.practicalName}
- Subject: ${params.subject}
- Year Group: ${params.yearGroup}
- Environment: ${params.environmentType}
- Equipment: ${params.equipmentList.join(', ')}
- Key Procedures: ${params.procedures.join(', ')}

**Required Output Format:**
{
  "practicalName": "${params.practicalName}",
  "overview": "Brief description of the practical",
  "hazards": [
    {
      "type": "chemical/physical/biological/electrical",
      "description": "Specific hazard description",
      "severity": "low/medium/high",
      "likelihood": "unlikely/possible/likely"
    }
  ],
  "riskLevel": "low/medium/high",
  "controlMeasures": [
    {
      "hazard": "corresponding hazard",
      "measure": "specific control measure",
      "responsibility": "teacher/student/technician"
    }
  ],
  "safetyEquipment": ["safety goggles", "lab coats", "etc"],
  "emergencyProcedures": {
    "spillage": "procedure for chemical spills",
    "injury": "first aid procedures", 
    "fire": "fire safety procedures"
  },
  "technicianNotes": "Special preparation or safety notes for technicians",
  "studentBriefing": "Key safety points to explain to students"
}

Generate a thorough, school-appropriate risk assessment following UK CLEAPSS guidelines.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    return JSON.parse(content);
  }

  // Enhanced Lesson Plan Generation with structured pedagogy
  async generateEnhancedLessonPlan(params: {
    subject: string;
    yearGroup: string;
    topic: string;
    duration: number;
    learningObjectives: string[];
    priorKnowledge?: string;
    differentiation?: {
      sen: boolean;
      eal: boolean;
      gifted: boolean;
    };
    lessonType?: 'introduction' | 'development' | 'revision' | 'assessment';
  }) {
    const prompt = `Create a detailed, evidence-based lesson plan following the structured pedagogy framework:

**Lesson Details:**
- Subject: ${params.subject}
- Year Group: ${params.yearGroup}
- Topic: ${params.topic}
- Duration: ${params.duration} minutes
- Learning Objectives: ${params.learningObjectives.join(', ')}
- Prior Knowledge: ${params.priorKnowledge || 'Standard year group knowledge'}
- Lesson Type: ${params.lessonType || 'development'}

${this.addArkScienceMasteryFramework("lesson_plan", params.subject)}

**Required Lesson Structure (JSON format):**
{
  "title": "${params.topic} - ${params.subject}",
  "duration": ${params.duration},
  "learningObjectives": ${JSON.stringify(params.learningObjectives)},
  "successCriteria": ["measurable success criteria"],
  "doNowActivity": {
    "type": "retrieval_practice/diagnostic/starter_question",
    "content": "5-minute activity to activate prior knowledge",
    "instructions": "clear instructions for students",
    "duration": 5,
    "purpose": "activate prior knowledge and diagnose understanding"
  },
  "lessonPhases": [
    {
      "phase": "input",
      "title": "Direct Instruction/Explanation", 
      "duration": 15,
      "activities": [
        {
          "type": "explanation/demonstration/video",
          "content": "clear explanation with examples",
          "teacherNotes": "key points to emphasize",
          "checkpoints": ["questions to check understanding"]
        }
      ]
    },
    {
      "phase": "guided_practice",
      "title": "Scaffolded Practice",
      "duration": 20,
      "activities": [
        {
          "type": "worked_examples/think_pair_share/collaborative",
          "content": "guided practice activities",
          "scaffolding": "support strategies provided",
          "monitoring": "what to look for during practice"
        }
      ]
    },
    {
      "phase": "independent_practice", 
      "title": "Independent Application",
      "duration": 15,
      "activities": [
        {
          "type": "individual_tasks/problem_solving",
          "content": "independent practice opportunities",
          "differentiation": "extension and support activities",
          "assessment": "how to assess student progress"
        }
      ]
    }
  ],
  "exitTicket": {
    "questions": ["quick assessment questions"],
    "purpose": "consolidation and next steps identification",
    "duration": 5,
    "type": "understanding_check/application/reflection"
  },
  "misconceptionAlerts": ["common errors to watch for"],
  "differentiation": {
    "support": ["strategies for struggling learners"],
    "challenge": ["extension activities for advanced learners"],
    "accessibility": ["adaptations for diverse learners"]
  },
  "resourcesNeeded": ["specific materials and resources"],
  "homeworkExtension": "follow-up activity to consolidate learning",
  "assessmentOpportunities": ["formative assessment points throughout"],
  "keyVocabulary": ["subject-specific terms to emphasize"]
}

Follow evidence-based pedagogical principles and cognitive science research for optimal learning.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.4,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    return JSON.parse(content);
  }
}

export const openaiService = new OpenAIService();
