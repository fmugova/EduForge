# EduGen AI Design Guidelines

## Design Approach

**Selected Framework**: Material Design with Notion-inspired productivity patterns  
**Rationale**: Educational professionals need familiar, trustworthy interfaces. Material Design provides the structure and accessibility standards essential for professional tools, while Notion's clean information hierarchy ensures excellent readability for content-heavy workflows.

**Key Principles**:
- Information clarity over visual decoration
- Hierarchical structure for complex content
- Professional credibility through clean layouts
- Efficient workflows with minimal cognitive load

---

## Typography System

**Font Families** (Google Fonts):
- Primary: Inter (interface, body text, data)
- Headings: Plus Jakarta Sans (professional warmth)

**Hierarchy**:
- Page Titles: Plus Jakarta Sans, 2.5rem (40px), semibold
- Section Headers: Plus Jakarta Sans, 1.875rem (30px), semibold  
- Card Titles: Inter, 1.25rem (20px), medium
- Body Text: Inter, 1rem (16px), regular, line-height 1.6
- Small Text/Metadata: Inter, 0.875rem (14px), regular
- Button Text: Inter, 0.875-1rem, medium

---

## Layout System

**Spacing Primitives**: Tailwind units of 1, 2, 4, 6, 8, 12, 16
- Micro spacing (components): 1, 2, 4
- Standard spacing (cards, sections): 6, 8
- Large spacing (page sections): 12, 16

**Grid System**:
- Dashboard: 12-column grid with 4-unit gaps
- Content areas: max-w-7xl containers
- Sidebar navigation: 280px fixed width
- Reading content: max-w-4xl for optimal readability

---

## Component Library

### Navigation & Structure

**Top Navigation Bar**:
- Height: 16 units (64px)
- Logo left, search center, user profile/notifications right
- Subtle bottom border for definition
- Search bar: rounded-lg with icon prefix, w-96 max

**Sidebar Navigation** (Dashboard):
- Collapsible structure with category groupings
- Icons from Heroicons (outline for inactive, solid for active)
- Hover state: subtle background shift
- Active state: distinct background panel with left border accent

### Dashboard Components

**Overview Cards Grid**:
- 3-column layout (lg:grid-cols-3, md:grid-cols-2, grid-cols-1)
- Card structure: 6-unit padding, rounded-xl, subtle shadow
- Stat display: Large number (2.5rem), label below (0.875rem)
- Micro trend indicators with directional icons

**Resource Generation Panel**:
- Prominent center placement on dashboard
- Quick action buttons in 2x2 grid: "New Presentation", "New Worksheet", "New Quiz", "New Exam Paper"
- Each button: p-6, rounded-lg, icon top, title below
- Recently generated resources timeline below (scrollable horizontal)

**Activity Feed**:
- Right column placement (sidebar or dedicated column)
- Chronological list with timestamps
- Icons indicating action type (created, edited, shared)
- Compact design: 4-unit vertical spacing between items

### AI Generator Interface

**Input Panel**:
- Full-height left panel (40% width on desktop)
- Form sections with clear labels and helper text
- Textarea for topic/requirements: min-h-32, rounded-lg
- Dropdown selectors for curriculum tier, subject, year group
- "Advanced Options" expandable section (chevron icon indicator)
- Generate button: prominent, full-width, 12-unit height

**Preview/Output Panel**:
- Right panel (60% width), split-view option for editing
- Document preview with proper page breaks
- Toolbar: fixed top position with export, save, edit options
- Pagination controls at bottom

### Calendar & Planning

**Calendar View**:
- Month/week/day view toggle (button group, rounded borders)
- Grid cells: min-h-24 for month view, larger for week/day
- Lesson blocks: rounded-lg pills with truncated text
- Color coding by subject (handled via CSS classes, not in guidelines)
- Side panel: agenda list view of selected date

**Planning Interface**:
- Drag-and-drop lesson blocks
- Curriculum objectives checklist (nested structure)
- Progress indicators: thin horizontal bars with percentage labels

### Resource Library

**Filter Sidebar**:
- Left panel: 240px width
- Collapsible filter groups (chevron indicators)
- Checkboxes with counts: "Presentations (24)"
- Search within library at top
- Clear all filters link at bottom

**Resource Grid**:
- Masonry-style grid for varied content types (3-4 columns desktop)
- Resource cards: thumbnail preview top, title/metadata below
- Hover state: subtle elevation increase
- Quick action buttons on hover: view, edit, share, download (icon-only, tooltip-enabled)
- Empty state: centered illustration placeholder with "Upload First Resource" CTA

### Forms & Inputs

**Text Inputs**:
- Height: 12 units, rounded-lg borders
- Padding: 3 units horizontal, 2 units vertical
- Focus state: border emphasis (no color mentioned)
- Error state: border change with error message below (0.875rem text)

**Select Dropdowns**:
- Match text input height and styling
- Chevron-down icon right-aligned
- Dropdown panel: rounded-lg, subtle shadow, max-h-60 with scroll

**Buttons**:
- Primary: px-6, py-3, rounded-lg, medium weight text
- Secondary: px-6, py-3, rounded-lg, border style
- Icon buttons: square 10-unit size, centered icon
- Disabled state: reduced opacity

---

## Page-Specific Layouts

### Landing Page (Marketing)

**Hero Section** (Uses large hero image):
- Full viewport height (100vh)
- Large hero image: UK classroom scene with modern technology
- Content overlay: centered, max-w-4xl
- Headline: Plus Jakarta Sans, 3.75rem, bold
- Subheadline: Inter, 1.5rem, line-height 1.4
- CTA buttons with blurred backgrounds (backdrop-blur-md): px-8, py-4, rounded-lg
- Trust badge strip below CTAs: "Aligned with UK National Curriculum"

**Features Section**:
- 3-column grid with icons
- Each feature: icon (Heroicons, 12-unit size), title, description
- Alternating image-text rows for detailed features (2-column split)

**Social Proof Section**:
- Teacher testimonials: 2-column grid
- Quote cards: p-8, rounded-xl, quoted text with attribution
- School logos strip: grayscale filter

**Pricing Section**:
- 3-column pricing tiers
- Cards with elevation, highlighted recommended plan
- Feature checklists with checkmark icons

**Footer**:
- 4-column grid: Product, Resources, Company, Legal
- Newsletter signup: inline form with email input + button
- Bottom bar: copyright, social icons (Heroicons)

---

## Images Section

**Landing Page Hero Image**:
- **Placement**: Full-width background of hero section
- **Description**: Modern UK classroom with diverse students engaged with tablets/laptops, natural lighting through large windows, teacher facilitating collaborative learning. Bright, professional photography with slightly desaturated tones for sophistication.
- **Overlay**: Dark gradient overlay (bottom to top) for text readability

**Features Section Images**:
- **Placement**: Alternating left/right in feature showcase rows
- **Description 1**: Screenshot mockup of AI generator interface showing worksheet creation
- **Description 2**: Calendar view with colorful lesson planning blocks
- **Description 3**: Resource library grid showcasing various educational materials

**Dashboard Illustration**:
- **Placement**: Empty state in resource library
- **Description**: Minimalist illustration of educational icons (books, documents, presentations) arranged in welcoming composition, line-art style with single accent element

---

## Icons

**Library**: Heroicons (outline for default, solid for active states)  
**Key Icons**: AcademicCapIcon, DocumentTextIcon, PresentationChartBarIcon, CalendarIcon, ClockIcon, FolderIcon, BeakerIcon (AI generation), UsersIcon, ChartBarIcon, Cog6ToothIcon

---

## Accessibility Standards

- Minimum touch target: 44x44px for all interactive elements
- Form labels: always visible, positioned above inputs
- Focus indicators: consistent 2px outline offset
- Skip navigation link for keyboard users
- Alt text for all decorative and informational images
- ARIA labels for icon-only buttons