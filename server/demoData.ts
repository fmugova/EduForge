import { type Resource } from "@shared/schema";

export const DEMO_RESOURCES: Omit<Resource, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>[] = [
  // Presentations
  {
    title: "Quadratic Equations - Complete Lesson",
    description: "Comprehensive presentation covering quadratic equations with Do Now starter, guided examples, and exit ticket",
    content: `# Quadratic Equations Lesson

## Do Now (5 mins)
- Solve: x² - 4 = 0
- Factor: x² + 5x + 6
- Review: What is a quadratic expression?

## Learning Objectives
Students will be able to:
- Solve quadratic equations using factoring
- Apply the quadratic formula
- Identify real-world applications

## Prior Knowledge Review
- Linear equations and solving
- Basic factoring techniques
- Square roots and powers

## Guided Practice (20 mins)
### Example 1: Factoring Method
x² + 7x + 12 = 0
Step 1: Find factors of 12 that add to 7
Step 2: (x + 3)(x + 4) = 0
Step 3: x = -3 or x = -4

### Example 2: Quadratic Formula
2x² - 5x - 3 = 0
Using: x = (-b ± √(b²-4ac)) / 2a

## Independent Practice
Worksheet with differentiated questions:
- Bronze: Basic factoring
- Silver: Quadratic formula
- Gold: Real-world problems

## Exit Ticket
Quick check: Solve x² - 9 = 0 and explain your method`,
    type: "presentation",
    subject: "Mathematics",
    examBoard: "AQA",
    yearGroup: "Year 10",
    topic: "Quadratic Equations",
    learningObjectives: [
      "Solve quadratic equations by factoring",
      "Apply the quadratic formula",
      "Solve real-world quadratic problems"
    ],
    priorKnowledge: [
      "Linear equation solving",
      "Basic factoring",
      "Square roots"
    ],
    isPublic: true,
    fileUrl: null,
    metadata: {
      slideCount: 24,
      duration: 60,
      difficulty: "intermediate",
      includes: ["doNow", "guidedPractice", "independentWork", "exitTicket"]
    }
  },
  
  // Worksheets
  {
    title: "Photosynthesis Practice Worksheet",
    description: "Differentiated worksheet covering photosynthesis process, equations, and factors affecting rate",
    content: `# Photosynthesis Worksheet

## Section A: Basic Understanding (Bronze Level)
1. Complete the word equation for photosynthesis:
   Carbon dioxide + ______ → ______ + Oxygen

2. Where does photosynthesis take place in plant cells?
   a) Nucleus  b) Chloroplasts  c) Mitochondria  d) Cell wall

3. Name the green pigment that absorbs light energy: ______

## Section B: Chemical Equations (Silver Level)
4. Write the balanced chemical equation for photosynthesis:
   6CO₂ + ______ → ______ + 6O₂

5. Explain why photosynthesis is important for life on Earth (3 marks)

## Section C: Factors Affecting Photosynthesis (Gold Level)
6. A student investigates how light intensity affects photosynthesis rate.
   a) Name TWO other factors that could affect the rate
   b) Suggest how the student could measure the rate of photosynthesis
   c) Predict and explain what happens to the rate as light intensity increases

## Extension Task
Research how farmers use their knowledge of photosynthesis to increase crop yields.

## Answer Key Included
[Complete solutions with marking scheme]`,
    type: "worksheet",
    subject: "Biology",
    examBoard: "Edexcel",
    yearGroup: "Year 9",
    topic: "Photosynthesis",
    learningObjectives: [
      "Recall the word and chemical equations for photosynthesis",
      "Explain factors affecting photosynthesis rate",
      "Apply knowledge to practical investigations"
    ],
    priorKnowledge: [
      "Basic plant structure",
      "Simple chemical equations",
      "Light and energy concepts"
    ],
    isPublic: true,
    fileUrl: null,
    metadata: {
      questionCount: 8,
      difficulty: "mixed",
      timeEstimate: 30,
      differentiation: ["bronze", "silver", "gold"],
      answerKey: true
    }
  },

  // Quiz
  {
    title: "Shakespeare's Macbeth - Act 1 Quiz",
    description: "Interactive quiz testing comprehension of Macbeth Act 1 with multiple choice and short answer questions",
    content: `# Macbeth Act 1 Comprehension Quiz

## Multiple Choice Questions (2 marks each)

1. Who does Macbeth defeat in battle at the start of the play?
   a) Macduff
   b) Macdonwald
   c) Malcolm
   d) Banquo

2. What title does King Duncan give to Macbeth?
   a) Thane of Cawdor
   b) Thane of Glamis
   c) Prince of Cumberland
   d) Earl of Fife

3. How many witches appear to Macbeth and Banquo?
   a) Two
   b) Three
   c) Four
   d) Five

## Short Answer Questions (5 marks each)

4. What do the witches prophesy about Macbeth? Give THREE predictions.

5. Explain Lady Macbeth's reaction when she reads Macbeth's letter. What does this reveal about her character?

6. What is Macbeth's internal conflict about killing Duncan? Quote from the text to support your answer.

## Extended Response (10 marks)
7. How does Shakespeare present the theme of ambition in Act 1? Consider both Macbeth and Lady Macbeth's attitudes.

## Mark Scheme
- Multiple Choice: 1-3 correct = basic understanding
- Short Answer: Look for specific quotes and analysis
- Extended Response: Assess argument structure and textual evidence`,
    type: "quiz",
    subject: "English",
    examBoard: "OCR",
    yearGroup: "Year 11",
    topic: "Macbeth Act 1",
    learningObjectives: [
      "Demonstrate understanding of plot and characters",
      "Analyze Shakespeare's presentation of themes",
      "Use textual evidence to support arguments"
    ],
    priorKnowledge: [
      "Basic knowledge of Shakespeare's context",
      "Understanding of dramatic techniques",
      "Ability to analyze character motivation"
    ],
    isPublic: false,
    fileUrl: null,
    metadata: {
      questionCount: 7,
      timeLimit: 45,
      totalMarks: 31,
      questionTypes: ["multiple choice", "short answer", "extended response"],
      autoGraded: false
    }
  },

  // Exam Paper
  {
    title: "GCSE Physics - Forces and Motion Mock Paper",
    description: "Complete mock exam paper covering forces, motion, and energy with detailed mark scheme",
    content: `# GCSE Physics Mock Exam
## Paper 1: Forces and Motion
Time: 1 hour 30 minutes
Total Marks: 80

### Section A: Multiple Choice (20 marks)
Answer ALL questions. Choose the best answer for each question.

1. An object has a mass of 5 kg. What is its weight on Earth? (g = 10 m/s²)
   a) 5 N    b) 50 N    c) 0.5 N    d) 500 N

2. A car travels 120 m in 8 seconds. What is its average speed?
   a) 15 m/s    b) 112 m/s    c) 128 m/s    d) 960 m/s

[Questions 3-20 continue...]

### Section B: Structured Questions (40 marks)

21. A student investigates friction. (8 marks)
    a) State what is meant by friction. (1 mark)
    b) The student pulls a wooden block across different surfaces.
       Describe how friction affects the force needed. (2 marks)
    c) Suggest TWO ways to reduce friction. (2 marks)
    d) Calculate the friction force if the pulling force is 12 N
       and the block moves at constant speed. (3 marks)

22. Energy transformations. (12 marks)
    A rollercoaster car of mass 800 kg starts from rest at the top of a 25 m high hill.
    a) Calculate the gravitational potential energy at the top. (3 marks)
    b) State the principle of conservation of energy. (2 marks)
    c) Assuming no energy losses, calculate the speed at the bottom. (4 marks)
    d) In reality, some energy is lost. Explain where this energy goes. (3 marks)

### Section C: Extended Writing (20 marks)

23. Describe and explain how airbags in cars reduce injury during crashes.
    In your answer, you should:
    • Explain the physics principles involved
    • Describe how airbags work
    • Evaluate their effectiveness
    Quality of written communication will be assessed.

## Mark Scheme
[Detailed marking criteria for each question with common misconceptions and grade boundaries]`,
    type: "exam_paper",
    subject: "Physics",
    examBoard: "AQA",
    yearGroup: "Year 11",
    topic: "Forces and Motion",
    learningObjectives: [
      "Apply knowledge of forces and motion",
      "Perform calculations involving energy",
      "Evaluate safety applications of physics"
    ],
    priorKnowledge: [
      "Basic force concepts",
      "Energy types and conservation",
      "Mathematical skills for physics"
    ],
    isPublic: true,
    fileUrl: null,
    metadata: {
      examDuration: 90,
      totalMarks: 80,
      gradeA: 72,
      gradeB: 64,
      gradeC: 56,
      sections: ["multiple choice", "structured", "extended writing"],
      pastPaperAnalysis: true
    }
  },

  // Lesson Plan
  {
    title: "World War 1 Causes - Complete Lesson Plan",
    description: "Detailed lesson plan exploring the causes of WWI with activities, resources, and assessment",
    content: `# Lesson Plan: Causes of World War 1
**Subject:** History  
**Year Group:** Year 9  
**Duration:** 60 minutes  
**Exam Board:** WJEC

## Learning Objectives
By the end of this lesson, students will be able to:
1. Identify and explain the long-term causes of WWI (MAIN)
2. Analyze the immediate trigger (assassination of Archduke Franz Ferdinand)  
3. Evaluate which cause was most significant

## Prior Knowledge Review (5 minutes)
- European map and major powers in 1914
- Basic understanding of alliances
- Concept of nationalism and imperialism

## Lesson Structure

### Starter Activity: Mystery Object (10 minutes)
Show image of a 1914 European map with alliance systems
- What do you notice about the countries?
- Why might this create tensions?
- Link to previous learning about European rivalries

### Main Teaching (25 minutes)

#### Part 1: Long-term Causes - MAIN (15 minutes)
**Militarism**
- Arms race between Britain and Germany (naval)
- Conscription and military spending data
- Student activity: Graph analysis of military expenditure

**Alliance System** 
- Triple Alliance vs Triple Entente
- How alliances created a 'domino effect'
- Interactive map work showing alliance networks

**Imperialism**
- Scramble for Africa
- Competition for colonies and resources
- Case study: Morocco Crisis 1905/1911

**Nationalism**
- Pan-Slavism in Balkans
- Ethnic tensions in Austria-Hungary
- Video clip: Nationalism in Europe (3 mins)

#### Part 2: The Spark - Assassination (10 minutes)
- Timeline of events in Sarajevo, June 28, 1914
- Role of Gavrilo Princip and Black Hand
- How a local incident became global conflict

### Group Activity (15 minutes)
**Cause Analysis Carousel**
Groups rotate between stations examining:
1. Primary sources from 1914
2. Political cartoons about tensions
3. Maps showing alliance systems  
4. Data on military spending

Each group records evidence and prepares mini-presentation

### Plenary (5 minutes)
**Diamond 9 Ranking Activity**
Students rank the causes from most to least significant
- Whole class discussion on different viewpoints
- Preview next lesson: How war broke out

## Assessment
**Formative:** 
- Questioning during lesson
- Group activity observations
- Exit ticket ranking activity

**Summative:**
- Next lesson: Essay question "Which was the most important cause of WWI?"

## Resources Needed
- PowerPoint presentation (28 slides)
- Primary source document pack
- European maps 1914
- Video: "Nationalism in Europe" (BBC)
- Graph data sheets
- Diamond 9 template

## Differentiation
**Support:** 
- Key vocabulary sheet
- Cause/effect template
- Paired work for group activity

**Challenge:**
- Extension reading on historiography
- Additional primary sources
- Independent research task

## Homework
Read textbook pages 45-48 and complete comprehension questions 1-5
Research task: Find one additional primary source about WWI causes

## Success Criteria
Students can:
- Name and explain MAIN causes ⭐
- Describe the assassination trigger ⭐⭐  
- Evaluate relative importance of causes ⭐⭐⭐`,
    type: "lesson_plan",
    subject: "History", 
    examBoard: "WJEC",
    yearGroup: "Year 9",
    topic: "World War 1 Causes",
    learningObjectives: [
      "Identify long-term causes of WWI using MAIN",
      "Analyze immediate trigger events", 
      "Evaluate significance of different causes"
    ],
    priorKnowledge: [
      "European geography and major powers",
      "Basic alliance concepts",
      "Understanding of nationalism"
    ],
    isPublic: true,
    fileUrl: null,
    metadata: {
      duration: 60,
      activities: ["starter", "group work", "plenary"],
      resources: ["PowerPoint", "primary sources", "maps", "video"],
      differentiation: ["support", "challenge"],
      assessment: ["formative", "summative"]
    }
  }
];

export function getDemoResourcesByUser(userId: string): Resource[] {
  const now = new Date();
  return DEMO_RESOURCES.map((resource, index) => ({
    id: `demo-${index + 1}`,
    ...resource,
    createdBy: userId,
    createdAt: new Date(now.getTime() - (index * 24 * 60 * 60 * 1000)), // Stagger creation dates
    updatedAt: new Date(now.getTime() - (index * 24 * 60 * 60 * 1000))
  }));
}

export function getDemoAnalytics() {
  return {
    resourcesCreated: 12,
    generationsUsed: 15,
    resourcesShared: 5,
    resourcesByType: {
      presentation: 4,
      worksheet: 3,
      quiz: 2,
      exam_paper: 2,
      lesson_plan: 1
    }
  };
}