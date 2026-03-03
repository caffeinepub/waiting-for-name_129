# GPA Calculator

## Current State

The GPA Calculator is a fully functional frontend-only React application that allows students to:
- Add courses one at a time via a CourseForm component that requires filling in all fields before adding
- Track GPA in single-semester mode or CGPA across multiple semesters
- Use OCR to import courses from PDF/image transcripts
- Toggle between 5.0 and 4.0 grading scales
- View personalized GPA boost advice
- Plan future semesters with target GPA calculations
- Export/import data to JSON/CSV
- Store all data in localStorage

Current course addition workflow:
1. User clicks "Add Course" button
2. CourseForm component opens with 3 required fields: Course Code, Credit Units, Grade
3. User must fill all fields and submit
4. Form closes and course is added
5. Repeat for each course

This workflow is time-consuming when adding 10+ courses per semester.

## Requested Changes (Diff)

### Add

**Bulk Course Addition Methods:**
- "Quick Add" button that instantly creates empty course rows without validation
- "Bulk Add" button that opens a dialog asking "How many courses?" and creates that many empty rows at once
- Support for multiple empty course rows to exist simultaneously before filling in data

**Smart Validation & UX:**
- Visual indicators (subtle borders/icons) for incomplete course rows
- GPA calculation that automatically ignores empty/incomplete rows
- localStorage persistence that saves incomplete course data
- No blocking validation - users can add unlimited empty rows

**Course Row Design:**
- Simple stacked list of inline editable course rows
- Each row: `[Course Code Input] [Units Input] [Grade Select] [Delete Button]`
- Rows can be in any state: empty, partially filled, or complete
- Scrollable container when many rows exist

### Modify

**CourseList Component:**
- Add "Bulk Add" button next to existing "Add Course" button
- "Add Course" button now creates empty inline row instead of opening CourseForm
- Remove CourseForm component dependency for manual course addition
- CourseForm can be removed or repurposed for edit mode only

**CourseCard Component:**
- Convert from display-only card to inline editable row
- Show input fields directly in the list (not in a separate form)
- Add visual indicator for incomplete rows (e.g., dashed border, subtle warning color)
- Maintain delete functionality per row

**GPA Calculation Logic:**
- Filter out courses with missing required fields (code, units, or grade) before calculation
- Display warning message if incomplete courses exist (e.g., "3 incomplete courses not included in GPA")

**Export Functionality:**
- Validation check: warn user if trying to export with incomplete courses
- Option to export only complete courses or skip export

**SemesterManager Component:**
- Same bulk add functionality for multi-semester mode
- Each semester can have multiple empty course rows

### Remove

- CourseForm modal/popup usage for course addition (keep component for possible edit mode)
- Requirement to fill course data immediately after clicking "Add Course"
- Validation blocking that prevents adding more courses if current ones are incomplete

## Implementation Plan

### 1. Update Type Definitions
- Course interface already has all required fields (code, creditUnits, grade)
- No changes needed to types

### 2. Create New Components
- **BulkAddDialog**: Simple dialog component with number input for bulk add feature
- **CourseRowInput**: Inline editable course row component replacing CourseCard for input mode

### 3. Modify CourseList Component
- Replace "Add Course" button behavior: onClick adds empty course to array
- Add "Bulk Add" button that opens BulkAddDialog
- Replace CourseCard rendering with CourseRowInput for editable rows
- Add counter showing incomplete vs complete courses
- Update export handlers to validate complete courses

### 4. Modify CourseCard Component  
- Convert to inline input row (or create new CourseRowInput component)
- Add edit mode that shows input fields
- Add visual indicator for incomplete state (check if code && creditUnits > 0 && grade)
- Keep delete functionality

### 5. Update GPA Calculation
- Modify calculateGPA to filter courses: `courses.filter(c => c.code && c.creditUnits > 0 && c.grade)`
- Add helper function `getCompleteCourses(courses: Course[]): Course[]`
- Update GPASummary component to show incomplete course count

### 6. Update SemesterManager
- Apply same bulk add logic to semester course lists
- Each semester's course array can have incomplete courses

### 7. Update OCR Import Flow
- Ensure imported courses are added to existing course list (including any empty rows)
- Imported courses are always complete (come from OCR parsing)

### 8. Update Export/Import
- Add validation before export: check if incomplete courses exist
- Show confirmation dialog: "You have X incomplete courses. Export only complete courses?"
- Import functionality unchanged (imported data is always complete)

### 9. Update localStorage Persistence
- No changes needed - save all courses including incomplete ones
- On load, incomplete courses remain editable

### 10. Testing & Validation
- Test adding 10+ empty rows quickly
- Test GPA calculation with mix of complete/incomplete courses
- Test semester switching with incomplete courses
- Test export/import with incomplete data
- Test OCR import adding to existing list with empty rows
- Test localStorage persistence of incomplete courses

## UX Notes

**Speed Optimization:**
- User can click "Bulk Add" → enter "10" → immediately have 10 empty rows ready to fill
- User can click "Add Course" 10 times rapidly to create 10 empty rows
- Filling happens in any order - top to bottom, or skip around as needed
- Tab key navigation between fields for keyboard efficiency
- Enter key moves to next row or adds new empty row

**Visual Clarity:**
- Complete courses: normal border, clean appearance
- Incomplete courses: dashed border or subtle yellow/amber tint
- Empty courses: placeholder text visible, neutral appearance
- GPA summary: "Calculated from X of Y courses (Z incomplete)"

**Error Prevention:**
- No error messages while editing (non-blocking)
- Validation only triggers on export or report generation
- Clear messaging: "Complete all courses to export" vs "Export only complete courses?"

**Progressive Disclosure:**
- Start with simple single-semester view
- Multi-semester mode shows same bulk add per semester
- Advanced users can leverage keyboard shortcuts for speed

**Accessibility:**
- All inputs properly labeled
- Keyboard navigation fully functional
- Screen reader announcements for incomplete status
- Focus management when adding bulk rows
