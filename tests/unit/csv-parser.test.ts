import { describe, expect, it } from 'vitest';
import { parseStudentAcademicCsv } from '../../src/lib/csv-parser';

describe('Student_Academic.csv Parser (16-Column Survey & 100-Mark Scale)', () => {
  it('parses exact Name and Student ID from 16-column survey rows', () => {
    const csvSample = [
      'Timestamp,Name,Student ID,Current Study Level / Semester:,What is your department?, Previous Semester / Overall CGPA (approximate):  , Approximate Class Attendance Rate in the current/last completed semester:  , Average Daily Self-Study Hours (outside regular classes):  ,"How consistently do you complete Quizzes, Lab Tasks, and Assignments on time?  ",How often do you revise lecture notes / topics within a week of class?  ,Average sleep duration on weekdays:  ,How frequently do you use AI tools for learning?,What do you utilize AI tools for?,"If AI tools were unavailable, how well could you complete your coursework independently?",What type of academic support would help you most?,What CGPA do you expect to achieve in the current semester? ',
      '2026/12/02 12:28:27 AM GMT+6,Ruhul Amin Badsha,232-15-072,4th Year (Level 4),CSE,3.00 – 3.49,75% – 84%,2 – 3 hours,4,Once a week,6 – 7 hours,Often,Understanding course topics,With difficulty,Exam preparation guidance,3.3',
      '2026/12/02 12:31:04 AM GMT+6,Ayesha Parvin,253-15-214,2nd Year (Level 2),CSE,3.50 – 3.74,95% – 100%,3 – 4 hours,5,Once a week,6 – 7 hours,Sometimes,Doing assignments,With minor effort,Extra practice and quizzes,3.76',
      '2026/12/02 12:39:01 AM GMT+6,Raisa Sultana,253-33-343,2nd Year (Level 2),EEE,2.50 – 2.74,Below 65%,1 – 2 hours,1,Rarely / Never,5 – 6 hours,Always,Solving problems,Cannot complete without AI,Extra practice and quizzes,2.38',
    ].join('\n');

    const result = parseStudentAcademicCsv(csvSample);

    expect(result.detectedFormat).toBe('SURVEY_16_COL');
    expect(result.totalRows).toBe(3);
    expect(result.records[0].name).toBe('Ruhul Amin Badsha');
    expect(result.records[0].studentCode).toBe('232-15-072');
    expect(result.records[0].currentSemester).toBe(8);
    expect(result.records[1].name).toBe('Ayesha Parvin');
    expect(result.records[1].studentCode).toBe('253-15-214');
    expect(result.records[1].currentRiskLevel).toBe('LOW');
    expect(result.records[2].name).toBe('Raisa Sultana');
    expect(result.records[2].studentCode).toBe('253-33-343');
    expect(result.records[2].totalScore).toBeLessThan(60);
    expect(result.previewRows[0].name).toBe('Ruhul Amin Badsha');
    expect(result.previewRows[0].id).toBe('232-15-072');
  });
});
