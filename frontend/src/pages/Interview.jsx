import { useState } from 'react';
import { interviewAPI } from '../services/api';
import { toast } from 'react-toastify';

const TOTAL_QUESTIONS = 10;

const Interview = () => {
  const [step, setStep] = useState('setup'); // setup, question, review
  const [config, setConfig] = useState({
    role: 'Frontend',
    difficulty: 'Medium',
  });
  const [useResume, setUseResume] = useState(false);
  const [isResumeBased, setIsResumeBased] = useState(false);

  // Multi-question state
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [results, setResults] = useState([]);

  const [loading, setLoading] = useState(false);

  const roles = ['Frontend', 'Backend', 'Fullstack', 'ML', 'DevOps', 'Mobile'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  const fetchQuestion = async () => {
    let response;
    if (useResume) {
      response = await interviewAPI.getResumeQuestion(config);
    } else {
      response = await interviewAPI.getQuestion(config);
    }
    return response.data.data.question;
  };

  const handleStartInterview = async () => {
    setLoading(true);
    try {
      setIsResumeBased(useResume);
      const q = await fetchQuestion();
      setQuestions([q]);
      setAnswers([]);
      setResults([]);
      setCurrentQIndex(0);
      setCurrentAnswer('');
      setStep('question');
      toast.success('Interview started! Question 1 of ' + TOTAL_QUESTIONS);
    } catch (error) {
      console.error('Question generation error:', error);
      const msg = error.response?.data?.message || 'Failed to generate question';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setLoading(true);
    try {
      const response = await interviewAPI.submitAnswer({
        role: config.role,
        difficulty: config.difficulty,
        question: questions[currentQIndex],
        answer: currentAnswer,
      });

      const evalResult = response.data.data;
      const newAnswers = [...answers, currentAnswer];
      const newResults = [...results, evalResult];
      setAnswers(newAnswers);
      setResults(newResults);

      const nextIndex = currentQIndex + 1;

      if (nextIndex >= TOTAL_QUESTIONS) {
        setStep('review');
        toast.success('Interview complete! Review your results.');
      } else {
        const nextQ = await fetchQuestion();
        setQuestions(prev => [...prev, nextQ]);
        setCurrentQIndex(nextIndex);
        setCurrentAnswer('');
        toast.success(`Question ${nextIndex + 1} of ${TOTAL_QUESTIONS}`);
      }
    } catch (error) {
      console.error('Answer submission error:', error);
      toast.error('Failed to evaluate answer');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipQuestion = async () => {
    setLoading(true);
    try {
      const newAnswers = [...answers, '(Skipped)'];
      const newResults = [...results, { score: 0, feedback: 'Question was skipped.', strengths: [], improvements: ['Try to attempt every question.'] }];
      setAnswers(newAnswers);
      setResults(newResults);

      const nextIndex = currentQIndex + 1;
      if (nextIndex >= TOTAL_QUESTIONS) {
        setStep('review');
        toast.info('Interview complete!');
      } else {
        const nextQ = await fetchQuestion();
        setQuestions(prev => [...prev, nextQ]);
        setCurrentQIndex(nextIndex);
        setCurrentAnswer('');
        toast.info(`Skipped. Question ${nextIndex + 1} of ${TOTAL_QUESTIONS}`);
      }
    } catch (error) {
      console.error('Error fetching next question:', error);
      toast.error('Failed to load next question');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep('setup');
    setQuestions([]);
    setAnswers([]);
    setResults([]);
    setCurrentQIndex(0);
    setCurrentAnswer('');
    setIsResumeBased(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const overallScore = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length)
    : 0;

  const answeredCount = answers.filter(a => a !== '(Skipped)').length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">🤖 AI Mock Interview</h1>
      <p className="text-gray-600 mb-8">
        Practice {TOTAL_QUESTIONS} interview questions and get instant AI feedback
      </p>

      {/* Setup Stage */}
      {step === 'setup' && (
        <div className="bg-white rounded-lg shadow-md p-6 fade-in">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Configure Your Interview
          </h2>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Role
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setConfig({ ...config, role })}
                  className={`py-3 px-4 rounded-md font-medium transition duration-150 ${
                    config.role === role
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Difficulty
            </label>
            <div className="grid grid-cols-3 gap-3">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => setConfig({ ...config, difficulty })}
                  className={`py-3 px-4 rounded-md font-medium transition duration-150 ${
                    config.difficulty === difficulty
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>

          {/* Resume-Based Toggle */}
          <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                  📄 Resume-Based Questions
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Get personalized questions based on your resume projects & skills
                </p>
              </div>
              <button
                onClick={() => setUseResume(!useResume)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                  useResume ? 'bg-purple-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    useResume ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {useResume && (
              <p className="text-xs text-purple-600 mt-2 font-medium">
                ✨ Questions will be tailored to projects and technologies in your uploaded resume
              </p>
            )}
          </div>

          {/* Info Card */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              📋 You will answer <strong>{TOTAL_QUESTIONS} questions</strong> in this interview session. Each answer is evaluated individually, and you'll see a complete summary at the end.
            </p>
          </div>

          <button
            onClick={handleStartInterview}
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div
                  className="spinner mr-2"
                  style={{ width: '20px', height: '20px' }}
                ></div>
                Starting Interview...
              </span>
            ) : (
              '🚀 Start Interview (' + TOTAL_QUESTIONS + ' Questions)'
            )}
          </button>
        </div>
      )}

      {/* Question Stage */}
      {step === 'question' && (
        <div className="bg-white rounded-lg shadow-md p-6 fade-in">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Question {currentQIndex + 1} of {TOTAL_QUESTIONS}
              </span>
              <span className="text-sm text-gray-500">
                {Math.round(((currentQIndex) / TOTAL_QUESTIONS) * 100)}% complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${((currentQIndex) / TOTAL_QUESTIONS) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium">
              {config.role}
            </span>
            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
              {config.difficulty}
            </span>
            {isResumeBased && (
              <span className="inline-block px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                📄 Resume-Based
              </span>
            )}
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Q{currentQIndex + 1}/{TOTAL_QUESTIONS}
            </span>
          </div>

          <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Question {currentQIndex + 1}:
            </h3>
            <p className="text-gray-800">{questions[currentQIndex]}</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Answer
            </label>
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              rows="8"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Type your answer here..."
            ></textarea>
            <p className="text-sm text-gray-500 mt-2">
              {currentAnswer.length} characters
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSubmitAnswer}
              disabled={loading || !currentAnswer.trim()}
              className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div
                    className="spinner mr-2"
                    style={{ width: '20px', height: '20px' }}
                  ></div>
                  {currentQIndex + 1 < TOTAL_QUESTIONS ? 'Submitting & Loading Next...' : 'Submitting Final Answer...'}
                </span>
              ) : (
                currentQIndex + 1 < TOTAL_QUESTIONS
                  ? `✅ Submit & Next (${currentQIndex + 2}/${TOTAL_QUESTIONS})`
                  : '✅ Submit & Finish'
              )}
            </button>
            <button
              onClick={handleSkipQuestion}
              disabled={loading}
              className="px-4 py-3 border border-yellow-300 text-yellow-700 bg-yellow-50 rounded-md hover:bg-yellow-100 font-medium transition duration-150 disabled:opacity-50"
            >
              Skip
            </button>
            <button
              onClick={handleReset}
              disabled={loading}
              className="px-4 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition duration-150 disabled:opacity-50"
            >
              Quit
            </button>
          </div>
        </div>
      )}

      {/* Review / Final Results Stage */}
      {step === 'review' && results.length > 0 && (
        <div className="space-y-6 fade-in">
          {/* Overall Score Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center mb-6">
              <div
                className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${getScoreBgColor(overallScore)} mb-4`}
              >
                <span className={`text-5xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Overall Score</h2>
              <p className="text-gray-600 mt-2">
                {overallScore >= 80
                  ? '🎉 Excellent performance!'
                  : overallScore >= 60
                  ? '👍 Good job! Keep practicing'
                  : '💪 Keep learning and improving'}
              </p>
              <div className="flex justify-center gap-4 mt-4 text-sm text-gray-500">
                <span>📋 {TOTAL_QUESTIONS} Questions</span>
                <span>✅ {answeredCount} Answered</span>
                <span>⏭️ {TOTAL_QUESTIONS - answeredCount} Skipped</span>
              </div>
            </div>

            {/* Score Distribution Mini Chart */}
            <div className="flex items-end justify-center gap-1 h-20 mb-4">
              {results.map((r, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className={`w-6 rounded-t ${r.score >= 80 ? 'bg-green-400' : r.score >= 60 ? 'bg-yellow-400' : r.score > 0 ? 'bg-red-400' : 'bg-gray-300'}`}
                    style={{ height: `${Math.max(4, (r.score / 100) * 64)}px` }}
                    title={`Q${i + 1}: ${r.score}`}
                  ></div>
                  <span className="text-xs text-gray-400 mt-1">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Question Results */}
          {results.map((r, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Question {index + 1}
                </h3>
                <span className={`text-2xl font-bold ${getScoreColor(r.score)}`}>
                  {r.score}/100
                </span>
              </div>

              <div className="mb-3 p-3 bg-blue-50 border-l-4 border-blue-400 rounded text-sm">
                <p className="text-gray-800">{questions[index]}</p>
              </div>

              <div className="mb-3 p-3 bg-gray-50 rounded text-sm">
                <span className="font-medium text-gray-600">Your Answer: </span>
                <span className="text-gray-700">
                  {answers[index] === '(Skipped)' ? (
                    <em className="text-yellow-600">Skipped</em>
                  ) : (
                    answers[index]
                  )}
                </span>
              </div>

              <div className="mb-3">
                <p className="text-sm text-gray-700">{r.feedback}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {r.strengths && r.strengths.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-green-700 mb-1">✨ Strengths</h4>
                    <ul className="text-sm space-y-1">
                      {r.strengths.map((s, i) => (
                        <li key={i} className="text-gray-600 flex items-start">
                          <span className="text-green-500 mr-1">✓</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {r.improvements && r.improvements.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-yellow-700 mb-1">📈 Improve</h4>
                    <ul className="text-sm space-y-1">
                      {r.improvements.map((imp, i) => (
                        <li key={i} className="text-gray-600 flex items-start">
                          <span className="text-yellow-500 mr-1">→</span> {imp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Start Over */}
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <button
              onClick={handleReset}
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 font-medium transition duration-150"
            >
              🔄 Start New Interview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interview;
