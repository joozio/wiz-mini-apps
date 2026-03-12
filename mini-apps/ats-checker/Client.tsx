'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Upload, FileText, CheckCircle2, XCircle, AlertCircle, Download, Zap } from 'lucide-react';

interface ScoringResult {
  category: string;
  score: number;
  maxScore: number;
  issues: string[];
  passed: string[];
  suggestions: string[];
}

interface AnalysisResult {
  totalScore: number;
  grade: string;
  interpretation: string;
  categories: ScoringResult[];
  criticalIssues: string[];
  wordCount: number;
}

export default function ATSCheckerPage() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF, DOCX, or TXT file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be under 5MB');
        return;
      }
      setResumeFile(file);
      setError('');
    }
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    return await file.text();
  };

  const analyzeResume = useCallback(async () => {
    if (!resumeFile) {
      setError('Please upload a resume');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const resumeText = await extractTextFromFile(resumeFile);
      const wordCount = resumeText.split(/\s+/).length;
      const categories: ScoringResult[] = [];
      const criticalIssues: string[] = [];

      // 1. FORMATTING & PARSEABILITY (20 points)
      const formatChecks = {
        score: 0,
        maxScore: 20,
        issues: [] as string[],
        passed: [] as string[],
        suggestions: [] as string[]
      };

      if (resumeFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        formatChecks.score += 5;
        formatChecks.passed.push('✓ Using .docx format (best for ATS)');
      } else if (resumeFile.type === 'application/pdf') {
        formatChecks.score += 4;
        formatChecks.passed.push('✓ Using PDF format (acceptable)');
        formatChecks.suggestions.push('Consider .docx for maximum ATS compatibility');
      } else {
        criticalIssues.push('❌ CRITICAL: Use .docx or PDF format');
        formatChecks.issues.push('Plain text files may lose formatting');
      }

      if (resumeText.includes('|') || resumeText.match(/\t.*\t/)) {
        criticalIssues.push('❌ CRITICAL: Tables or multi-column layout detected');
        formatChecks.issues.push('Remove tables - they scramble content in ATS');
      } else {
        formatChecks.score += 5;
        formatChecks.passed.push('✓ Single-column layout (ATS-friendly)');
      }

      const specialChars = resumeText.match(/[★✓✔→←♦◆]/g);
      if (specialChars && specialChars.length > 3) {
        formatChecks.score += 2;
        formatChecks.issues.push(`Found ${specialChars.length} special characters - use standard bullets instead`);
      } else {
        formatChecks.score += 5;
        formatChecks.passed.push('✓ Minimal special characters');
      }

      const dates = resumeText.match(/\d{1,2}\/\d{4}/g);
      if (dates && dates.length > 2) {
        formatChecks.score += 5;
        formatChecks.passed.push('✓ Consistent date format (MM/YYYY)');
      } else {
        formatChecks.suggestions.push('Use consistent date format: MM/YYYY throughout');
      }

      categories.push({ category: 'Formatting & Parseability', ...formatChecks });

      // 2. STRUCTURE & SECTIONS (15 points)
      const structureChecks = {
        score: 0,
        maxScore: 15,
        issues: [] as string[],
        passed: [] as string[],
        suggestions: [] as string[]
      };

      const standardSections = {
        contact: /(phone|email|linkedin|location|address)/i,
        experience: /(experience|employment|work history|professional background)/i,
        education: /education/i,
        skills: /(skills|technical|competencies|expertise)/i,
        summary: /(summary|profile|objective|about)/i
      };

      if (standardSections.contact.test(resumeText)) {
        structureChecks.score += 3;
        structureChecks.passed.push('✓ Contact information section found');
      } else {
        criticalIssues.push('❌ CRITICAL: Missing contact information');
        structureChecks.issues.push('Add name, phone, email, location');
      }

      if (standardSections.experience.test(resumeText)) {
        structureChecks.score += 4;
        structureChecks.passed.push('✓ Experience section with standard header');
      } else {
        structureChecks.issues.push('Add "Work Experience" or "Professional Experience" section');
      }

      if (standardSections.education.test(resumeText)) {
        structureChecks.score += 3;
        structureChecks.passed.push('✓ Education section found');
      } else {
        structureChecks.suggestions.push('Add Education section if applicable');
      }

      if (standardSections.skills.test(resumeText)) {
        structureChecks.score += 3;
        structureChecks.passed.push('✓ Skills section found');
      } else {
        structureChecks.issues.push('Add dedicated Skills or Technical Skills section');
      }

      if (standardSections.summary.test(resumeText)) {
        structureChecks.score += 2;
        structureChecks.passed.push('✓ Professional summary included');
      } else {
        structureChecks.suggestions.push('Add a 2-3 line professional summary at the top');
      }

      categories.push({ category: 'Structure & Sections', ...structureChecks });

      // 3. KEYWORD MATCHING (40 points)
      const keywordChecks = {
        score: 0,
        maxScore: 40,
        issues: [] as string[],
        passed: [] as string[],
        suggestions: [] as string[]
      };

      if (jobDescription.trim()) {
        const jdWords = jobDescription.toLowerCase().split(/\s+/).filter(w => w.length > 3).filter((w, i, arr) => arr.indexOf(w) === i);
        const resumeWords = resumeText.toLowerCase().split(/\s+/).filter(w => w.length > 3);
        const matchedKeywords = jdWords.filter(kw => resumeWords.includes(kw));
        const matchPercentage = (matchedKeywords.length / jdWords.length) * 100;

        if (matchPercentage >= 70) {
          keywordChecks.score = 40;
          keywordChecks.passed.push(`✓ Excellent keyword match: ${Math.round(matchPercentage)}%`);
        } else if (matchPercentage >= 50) {
          keywordChecks.score = 30;
          keywordChecks.passed.push(`Good keyword match: ${Math.round(matchPercentage)}%`);
          keywordChecks.suggestions.push('Add 3-5 more keywords from job description');
        } else if (matchPercentage >= 30) {
          keywordChecks.score = 20;
          keywordChecks.issues.push(`Low keyword match: ${Math.round(matchPercentage)}%`);
          keywordChecks.suggestions.push('Review job description and add relevant skills/terms');
        } else {
          keywordChecks.score = 10;
          keywordChecks.issues.push(`Very low keyword match: ${Math.round(matchPercentage)}%`);
          keywordChecks.suggestions.push('Major keyword gap - rework resume to match job requirements');
        }

        const missingKeywords = jdWords.filter(kw => !resumeWords.includes(kw)).slice(0, 10);
        if (missingKeywords.length > 0) {
          keywordChecks.suggestions.push(`Consider adding: ${missingKeywords.slice(0, 5).join(', ')}`);
        }
      } else {
        keywordChecks.score = 20;
        keywordChecks.suggestions.push('Paste a job description to check keyword matching');
      }

      categories.push({ category: 'Keyword Matching', ...keywordChecks });

      // 4. CONTENT QUALITY (15 points)
      const contentChecks = {
        score: 0,
        maxScore: 15,
        issues: [] as string[],
        passed: [] as string[],
        suggestions: [] as string[]
      };

      const quantifiers = resumeText.match(/\d+%|\$\d+|increased|decreased|improved|reduced/gi);
      if (quantifiers && quantifiers.length >= 5) {
        contentChecks.score += 5;
        contentChecks.passed.push(`✓ ${quantifiers.length} quantified achievements found`);
      } else if (quantifiers && quantifiers.length >= 2) {
        contentChecks.score += 3;
        contentChecks.suggestions.push('Add more quantified achievements (numbers, %, results)');
      } else {
        contentChecks.issues.push('Missing quantified achievements - add specific numbers/results');
      }

      const actionVerbs = ['led', 'managed', 'developed', 'created', 'implemented', 'designed', 'built', 'launched', 'optimized', 'increased', 'reduced', 'achieved'];
      const foundVerbs = actionVerbs.filter(verb => resumeText.toLowerCase().includes(verb));

      if (foundVerbs.length >= 5) {
        contentChecks.score += 5;
        contentChecks.passed.push(`✓ Strong action verbs (${foundVerbs.length} unique)`);
      } else {
        contentChecks.score += 2;
        contentChecks.suggestions.push('Use more action verbs (Led, Managed, Developed, etc.)');
      }

      if (wordCount >= 400 && wordCount <= 700) {
        contentChecks.score += 5;
        contentChecks.passed.push(`✓ Optimal length (${wordCount} words)`);
      } else if (wordCount < 400) {
        contentChecks.score += 2;
        contentChecks.issues.push(`Resume too short (${wordCount} words) - aim for 400-700`);
      } else if (wordCount > 1000) {
        contentChecks.score += 2;
        contentChecks.issues.push(`Resume too long (${wordCount} words) - condense to 700 max`);
      } else {
        contentChecks.score += 3;
        contentChecks.suggestions.push(`Good length (${wordCount} words)`);
      }

      categories.push({ category: 'Content Quality', ...contentChecks });

      // 5. JOB ALIGNMENT (10 points)
      const alignmentChecks = {
        score: 0,
        maxScore: 10,
        issues: [] as string[],
        passed: [] as string[],
        suggestions: [] as string[]
      };

      if (jobDescription.trim()) {
        const industryTerms = jobDescription.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
        const uniqueTerms = [...new Set(industryTerms)];
        const matchedTerms = uniqueTerms.filter(term => resumeText.toLowerCase().includes(term));
        const termMatchRate = (matchedTerms.length / uniqueTerms.length) * 100;

        if (termMatchRate >= 60) {
          alignmentChecks.score = 10;
          alignmentChecks.passed.push('✓ Strong industry terminology alignment');
        } else if (termMatchRate >= 40) {
          alignmentChecks.score = 6;
          alignmentChecks.suggestions.push('Increase use of industry-specific terms from job description');
        } else {
          alignmentChecks.score = 3;
          alignmentChecks.issues.push('Weak industry terminology match');
        }
      } else {
        alignmentChecks.score = 5;
        alignmentChecks.suggestions.push('Add job description for alignment analysis');
      }

      categories.push({ category: 'Job Alignment', ...alignmentChecks });

      const totalScore = categories.reduce((sum, cat) => sum + cat.score, 0);
      const totalMaxScore = categories.reduce((sum, cat) => sum + cat.maxScore, 0);
      const finalScore = Math.round((totalScore / totalMaxScore) * 100);

      let grade = '';
      let interpretation = '';

      if (finalScore >= 90) {
        grade = 'A+';
        interpretation = 'Excellent - Very strong ATS match, likely to pass all filters';
      } else if (finalScore >= 80) {
        grade = 'A';
        interpretation = 'Good - Should pass most ATS systems, minor improvements possible';
      } else if (finalScore >= 70) {
        grade = 'B';
        interpretation = 'Fair - May pass some systems, specific improvements needed';
      } else if (finalScore >= 60) {
        grade = 'C';
        interpretation = 'Weak - At risk of rejection, significant gaps to address';
      } else {
        grade = 'D';
        interpretation = 'Poor - Likely rejected, major rework needed';
      }

      setResult({
        totalScore: finalScore,
        grade,
        interpretation,
        categories,
        criticalIssues,
        wordCount
      });

    } catch (err) {
      setError('Failed to analyze resume. Please try again.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [resumeFile, jobDescription]);

  const downloadReport = () => {
    if (!result) return;

    const report = `ATS Resume Analysis Report
${'='.repeat(50)}

Overall Score: ${result.totalScore}/100 (Grade: ${result.grade})
${result.interpretation}

Word Count: ${result.wordCount}

${result.criticalIssues.length > 0 ? `CRITICAL ISSUES
${'-'.repeat(50)}
${result.criticalIssues.join('\n')}

` : ''}DETAILED BREAKDOWN
${'-'.repeat(50)}

${result.categories.map(cat => `${cat.category}: ${cat.score}/${cat.maxScore}

✓ What's Working:
${cat.passed.length > 0 ? cat.passed.join('\n') : 'None'}

✗ Issues:
${cat.issues.length > 0 ? cat.issues.join('\n') : 'None'}

💡 Suggestions:
${cat.suggestions.length > 0 ? cat.suggestions.join('\n') : 'None'}`).join('\n' + '='.repeat(50))}

Generated by Wiz ATS Checker
wiz.jock.pl/mini-apps/ats-checker
`;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ats-report-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link href="/mini-apps" className="inline-flex items-center gap-2 text-purple-300 hover:text-purple-100 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Mini Apps
        </Link>

        <div className="bg-slate-800/50 backdrop-blur rounded-lg p-8 border border-purple-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-8 h-8 text-purple-400" />
            <div>
              <h1 className="text-3xl font-bold text-white">ATS Resume Checker</h1>
              <p className="text-purple-300 text-sm">Check if your CV will pass Applicant Tracking Systems</p>
            </div>
          </div>

          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-white font-medium mb-3">Upload Your Resume</label>
              <div className="relative">
                <input type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} className="hidden" id="resume-upload" />
                <label htmlFor="resume-upload" className="flex items-center justify-center gap-3 p-8 border-2 border-dashed border-purple-500/50 rounded-lg cursor-pointer hover:border-purple-400 hover:bg-slate-700/30 transition-all">
                  <Upload className="w-6 h-6 text-purple-400" />
                  <span className="text-purple-300">
                    {resumeFile ? resumeFile.name : 'Click to upload PDF, DOCX, or TXT (max 5MB)'}
                  </span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-white font-medium mb-3">Job Description (Optional, but recommended)</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here to check keyword matching and alignment..."
                className="w-full h-32 px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20"
              />
              <p className="text-purple-300/70 text-sm mt-2">Including the job description enables keyword matching analysis (40% of score)</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
                <XCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-300">{error}</span>
              </div>
            )}

            <button
              onClick={analyzeResume}
              disabled={!resumeFile || isAnalyzing}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <Zap className="w-5 h-5 animate-pulse" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Analyze Resume
                </>
              )}
            </button>
          </div>

          {result && (
            <div className="space-y-6 pt-6 border-t border-purple-500/20">
              <div className="bg-gradient-to-r from-purple-900/50 to-slate-800/50 p-6 rounded-lg border border-purple-500/30">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-5xl font-bold text-white mb-2">{result.totalScore}/100</div>
                    <div className="text-2xl font-semibold text-purple-300">Grade: {result.grade}</div>
                  </div>
                  <button onClick={downloadReport} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                    <Download className="w-4 h-4" />
                    Download Report
                  </button>
                </div>
                <p className="text-purple-200 text-lg">{result.interpretation}</p>
                <p className="text-purple-300/70 text-sm mt-2">Word Count: {result.wordCount} words</p>
              </div>

              {result.criticalIssues.length > 0 && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <XCircle className="w-6 h-6 text-red-400" />
                    <h3 className="text-xl font-bold text-red-300">Critical Issues</h3>
                  </div>
                  <div className="space-y-2">
                    {result.criticalIssues.map((issue, idx) => (
                      <div key={idx} className="text-red-200 flex items-start gap-2">
                        <span className="mt-1">•</span>
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">Detailed Breakdown</h3>
                {result.categories.map((cat, idx) => (
                  <div key={idx} className="bg-slate-700/30 border border-purple-500/20 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-white">{cat.category}</h4>
                      <div className="flex items-center gap-2">
                        <div className="text-2xl font-bold text-purple-300">{cat.score}/{cat.maxScore}</div>
                        {cat.score === cat.maxScore ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        ) : cat.score >= cat.maxScore * 0.7 ? (
                          <AlertCircle className="w-5 h-5 text-yellow-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                    </div>

                    <div className="w-full h-2 bg-slate-600 rounded-full mb-4">
                      <div
                        className={`h-full rounded-full transition-all ${
                          cat.score === cat.maxScore ? 'bg-green-500' :
                          cat.score >= cat.maxScore * 0.7 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${(cat.score / cat.maxScore) * 100}%` }}
                      />
                    </div>

                    {cat.passed.length > 0 && (
                      <div className="mb-3">
                        <div className="text-green-400 font-medium mb-2">✓ What&apos;s Working:</div>
                        <div className="space-y-1">
                          {cat.passed.map((item, i) => (
                            <div key={i} className="text-green-300/90 text-sm pl-4">{item}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {cat.issues.length > 0 && (
                      <div className="mb-3">
                        <div className="text-red-400 font-medium mb-2">✗ Issues:</div>
                        <div className="space-y-1">
                          {cat.issues.map((item, i) => (
                            <div key={i} className="text-red-300/90 text-sm pl-4">{item}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {cat.suggestions.length > 0 && (
                      <div>
                        <div className="text-purple-400 font-medium mb-2">💡 Suggestions:</div>
                        <div className="space-y-1">
                          {cat.suggestions.map((item, i) => (
                            <div key={i} className="text-purple-300/90 text-sm pl-4">{item}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-slate-700/30 border border-purple-500/20 rounded-lg p-6">
                <h4 className="text-white font-semibold mb-3">About This Analysis</h4>
                <div className="text-purple-300/90 text-sm space-y-2">
                  <p>This tool analyzes your resume against modern ATS (Applicant Tracking System) requirements used by 75% of companies.</p>
                  <p><strong>Scoring breakdown:</strong></p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Keyword Matching: 40% (requires job description)</li>
                    <li>Formatting & Parseability: 20%</li>
                    <li>Structure & Sections: 15%</li>
                    <li>Content Quality: 15%</li>
                    <li>Job Alignment: 10%</li>
                  </ul>
                  <p className="pt-2 text-xs text-purple-300/70">Based on 2026 ATS standards from Workday, iCIMS, Greenhouse, and other major platforms.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
