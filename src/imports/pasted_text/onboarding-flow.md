# SkillGap — Royal Black & Gold Onboarding + Home Page

Build a premium, modern career platform called **SkillGap**.

## Core Idea

SkillGap answers one simple question:

> **“I Want This Job. What Am I Missing?”**

The platform researches current job requirements, compares them with the user's skills, identifies skill gaps, and eventually generates a personalized learning roadmap.

For this task, implement **ONLY the user onboarding flow and the Home Page**.

Do NOT implement the Skill Gap Analysis, AI Skill Extraction, or Learning Roadmap modules yet.

---

# 1. DESIGN DIRECTION

The entire application must have a **luxury royal black + gold aesthetic**.

### Color Palette

```text
Background:       #050505
Secondary Black:  #0B0B0B
Card Background:  #111111
Primary Gold:     #D4AF37
Bright Gold:      #F5D76E
Dark Gold:        #9C7C19
Main Text:        #F5F5F5
Secondary Text:   #9A9A9A
Border:           #332A12
```

### Visual Style

The design should feel:

* Royal
* Premium
* Elegant
* Minimal
* Cinematic
* Modern
* Professional
* High-end SaaS
* Slightly futuristic

Avoid:

* Bright neon yellow
* Cartoon-style UI
* Excessive gradients
* Excessive cards
* Colorful backgrounds
* Cheap-looking gold effects
* Generic Bootstrap appearance

Use gold carefully. The majority of the interface should remain black.

Approximately:

```text
85% Black
10% White
5% Gold
```

Gold should be used for:

* Logo
* Important headings
* Buttons
* Borders
* Progress indicators
* Icons
* Hover effects
* Important numbers
* Small decorative elements

---

# 2. TYPOGRAPHY

Use a premium modern font.

Preferred:

```text
Inter
Manrope
Poppins
```

Use strong typography hierarchy.

Large hero heading should feel cinematic and confident.

Example:

```text
I WANT THIS JOB.
WHAT AM I MISSING?
```

Use uppercase selectively for major headings.

---

# 3. APPLICATION FLOW

The application should follow this exact flow:

```text
Welcome
   ↓
Personal Information
   ↓
Education
   ↓
Experience
   ↓
Current Skills
   ↓
Target Job
   ↓
Target Company
   ↓
Resume
   ↓
Home Page
```

There are **7 onboarding steps after the welcome screen**.

The user must move through the onboarding using:

```text
Continue →
```

The interface should show:

```text
01 / 07
02 / 07
03 / 07
...
07 / 07
```

with a thin gold progress bar.

---

# 4. WELCOME SCREEN

Create a cinematic full-screen welcome page.

Black background.

Center the SkillGap logo/name.

Display:

```text
SKILLGAP
```

Below it:

```text
Your career.
Your target.
Your next move.
```

Then a premium gold-outline or gold-filled button:

```text
LET'S BEGIN →
```

Add subtle background animation.

Possible effects:

* Very subtle gold particles
* Soft moving light
* Minimal gold glow
* Slow background gradient movement

Keep the animation elegant and subtle.

Do NOT make it flashy.

---

# 5. ONBOARDING SCREEN 01 — NAME

Display one question only.

```text
01

Let's get started.

What's your name?
```

Input:

```text
Enter your name
```

Button:

```text
CONTINUE →
```

Show:

```text
01 / 07
```

at the bottom.

Store the entered value in application state.

---

# 6. ONBOARDING SCREEN 02 — EDUCATION

Display:

```text
02

Tell us about your education.

What are you currently studying?
```

Provide elegant selectable options:

```text
B.Tech
B.E
B.Sc
BCA
MCA
M.Tech
Other
```

Also provide:

```text
Your specialization
[ Information Technology ]
```

The selected value should be stored.

Show:

```text
02 / 07
```

---

# 7. ONBOARDING SCREEN 03 — EXPERIENCE

Display:

```text
03

Where are you in your career?

What's your experience level?
```

Options:

```text
Student / Fresher
0–1 Years
1–3 Years
3–5 Years
5+ Years
```

Use elegant large selection cards.

Selected card should have:

* Gold border
* Subtle gold glow
* Black background
* Gold check indicator

Store the selection.

---

# 8. ONBOARDING SCREEN 04 — CURRENT SKILLS

This is an important screen.

Display:

```text
04

What can you do?

Select the skills you already have.
```

Create a searchable skill selector.

Example skills:

```text
HTML
CSS
JavaScript
TypeScript
React
Next.js
Node.js
Python
Java
C
C++
SQL
MongoDB
Git
GitHub
Docker
AWS
Figma
```

The user can select multiple skills.

Selected skills should appear below:

```text
YOUR SKILLS

React
JavaScript
HTML
CSS
Git
```

Allow removing a selected skill.

Store all selected skills in state.

---

# 9. ONBOARDING SCREEN 05 — TARGET JOB

This is one of the most important screens.

Display:

```text
05

What job are you aiming for?

I want to become a...
```

Input:

```text
Frontend Developer
```

Provide suggestions:

```text
Frontend Developer
Backend Developer
Full Stack Developer
Software Engineer
Data Analyst
Data Scientist
UI/UX Designer
DevOps Engineer
Mobile App Developer
```

Allow custom job entry.

Store:

```text
targetJob
```

---

# 10. ONBOARDING SCREEN 06 — TARGET COMPANY

Display:

```text
06

Where do you want to work?

Target company
```

Input:

```text
Enter company name
```

Example suggestions:

```text
Google
Microsoft
Amazon
Zoho
TCS
Infosys
Accenture
Freshworks
```

Also provide:

```text
[ I don't have a specific company ]
```

This is important because the system should also support:

```text
Frontend Developer
+
Any Company
```

Store:

```text
targetCompany
```

---

# 11. ONBOARDING SCREEN 07 — RESUME

Final onboarding screen.

Display:

```text
07

Almost there.

Do you have a resume?
```

Large premium upload area:

```text
┌─────────────────────────────┐
│                             │
│          ↑                  │
│      Upload Resume          │
│                             │
│       PDF / DOCX            │
│                             │
└─────────────────────────────┘
```

Buttons:

```text
UPLOAD RESUME
```

and:

```text
SKIP FOR NOW
```

After upload or skip:

```text
ENTER SKILLGAP →
```

Store resume information for future integration.

Do not perform resume analysis yet.

---

# 12. TRANSITIONS

Every onboarding page should have a smooth transition.

Use:

```text
fade
slide
```

for navigation.

Example:

Current page:

```text
Question
```

When Continue is clicked:

```text
fade + slide left
```

Next question enters from the right.

Animation should be around:

```text
300–500ms
```

Do not make animations slow.

---

# 13. NAVIGATION

Allow:

```text
Continue →
```

and:

```text
← Back
```

Back should return to the previous question without losing entered information.

Prevent Continue if a required field is empty.

Show a small elegant validation message.

Example:

```text
Please enter your name.
```

Use gold/white styling rather than red-heavy error UI.

---

# 14. DATA STRUCTURE

Maintain onboarding information in a central state object.

Example:

```javascript
{
  name: "",
  education: "",
  specialization: "",
  experience: "",
  skills: [],
  targetJob: "",
  targetCompany: "",
  resume: null
}
```

Do not hardcode the final homepage with fake user information.

The homepage should dynamically display the collected information.

---

# 15. FINAL HOME PAGE

After completing onboarding, navigate to the main SkillGap Home Page.

This page should feel like entering a premium career intelligence dashboard.

---

## HERO SECTION

Large centered heading:

```text
I WANT THIS JOB.
WHAT AM I MISSING?
```

Subtitle:

```text
Discover the skills standing between you
and your next opportunity.
```

Show the user's target information dynamically:

```text
TARGET ROLE

Frontend Developer

TARGET COMPANY

Google
```

Primary CTA:

```text
ANALYZE MY SKILL GAP →
```

Secondary text:

```text
Research current market requirements
before you start learning.
```

The primary CTA will later trigger **Module 1 — Job Requirement Research**.

For now, create the button and navigation/event structure but do not implement the full Module 1 logic unless already available.

---

# 16. HERO VISUAL

Create a subtle premium visual behind the hero.

Possible design:

```text
       ◇
    ◇     ◇
       SKILL
    ◇     ◇
       GAP
          ◇
```

or abstract gold lines representing:

```text
Skills → Requirements → Career
```

Keep it minimal.

Do NOT use random stock images.

---

# 17. USER PROFILE SUMMARY

Below the hero, show a small elegant section:

```text
YOUR PROFILE

Kalaikannan

B.Tech — Information Technology

Student / Fresher

Target:
Frontend Developer
```

Then:

```text
YOUR CURRENT SKILLS

HTML
CSS
JavaScript
React
Git
```

Use small premium pill/tag components.

---

# 18. HOW IT WORKS SECTION

Create a section titled:

```text
HOW SKILLGAP WORKS
```

Four steps:

### 01 — Choose Your Target

```text
Tell us the role and company
you want to target.
```

### 02 — Research Requirements

```text
We research current job postings
and market requirements.
```

### 03 — Compare Your Skills

```text
Your existing skills are compared
against real requirements.
```

### 04 — Build Your Roadmap

```text
Get a prioritized path toward
job readiness.
```

Use elegant numbered gold indicators.

---

# 19. WHY SKILLGAP SECTION

Heading:

```text
WHY SKILLGAP?
```

Four premium feature cards:

### CURRENT MARKET REQUIREMENTS

```text
Understand what companies
are actually asking for today.
```

### PERSONALIZED ANALYSIS

```text
Your skill gaps are based
on your current profile.
```

### SMART PRIORITY

```text
Know which missing skill
you should learn first.
```

### JOB READINESS

```text
Track how close you are
to your target role.
```

---

# 20. FINAL CTA

At the bottom:

```text
READY TO CLOSE THE GAP?

Your dream job has requirements.
Let's find out where you stand.

[ ANALYZE MY SKILL GAP → ]
```

Use a large premium gold button.

---

# 21. FOOTER

Minimal footer:

```text
SKILLGAP

I Want This Job.
What Am I Missing?

© 2026 SkillGap
```

Do not overcrowd the footer.

---

# 22. RESPONSIVENESS

The entire application must work perfectly on:

* Desktop
* Laptop
* Tablet
* Mobile

On mobile:

* Questions remain centered
* Inputs become full width
* Buttons become full width
* Skill tags wrap properly
* Hero typography scales down
* No horizontal scrolling

---

# 23. UX REQUIREMENTS

The application should feel like a **premium onboarding experience**, not a traditional form.

Important:

* One major question per onboarding screen
* Large typography
* Lots of negative space
* Smooth transitions
* Minimal UI
* Clear progress
* Keyboard-friendly inputs
* Enter key should work where appropriate
* Back navigation must preserve data
* No unnecessary popups

---

# 24. TECHNICAL REQUIREMENTS

Use the existing project's technology stack if one already exists.

If starting from scratch, use:

```text
React
Vite
JavaScript/TypeScript
CSS or Tailwind CSS
```

Create reusable components:

```text
OnboardingLayout
ProgressIndicator
QuestionScreen
TextInput
OptionSelector
SkillSelector
ResumeUploader
GoldButton
ProfileSummary
HeroSection
HowItWorks
WhySkillGap
Footer
```

Keep components modular and maintainable.

---

# 25. IMPORTANT FUTURE INTEGRATION

The Home Page's:

```text
ANALYZE MY SKILL GAP →
```

button is the entry point to:

```text
MODULE 1
Job Requirement Research
```

Module 1 will later use:

```text
Serper API
```

to research current job postings based on:

```text
targetJob
targetCompany
```

The output will later be passed to:

```text
MODULE 2
AI Skill Extraction
```

Do not mix Module 1, Module 2, Module 3, or Module 4 implementation into this task.

Keep the architecture ready for API integration.

---

# FINAL EXPERIENCE

The complete experience should feel like:

```text
BLACK SCREEN
      ↓
SKILLGAP
      ↓
Let's Begin
      ↓
What's your name?
      ↓
What are you studying?
      ↓
What's your experience?
      ↓
What skills do you have?
      ↓
What job do you want?
      ↓
Where do you want to work?
      ↓
Do you have a resume?
      ↓
SKILLGAP HOME
      ↓
I WANT THIS JOB.
WHAT AM I MISSING?
      ↓
ANALYZE MY SKILL GAP →
      ↓
MODULE 1
```

The final result must look **royal, premium, cinematic, minimal, and professional**, using black as the dominant color and champagne gold as the accent.

Do not create a generic AI dashboard.

The design should feel like a **luxury career intelligence product**.
