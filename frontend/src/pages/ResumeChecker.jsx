import { useState } from 'react';
import { resumeAPI } from '../services/api';
import { toast } from 'react-toastify';

const ResumeChecker = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setResult(null);
    } else {
      toast.error('Please select a PDF file');
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await resumeAPI.upload(formData);
      setResult(response.data.data);
      toast.success('Resume analyzed successfully!');
      setFile(null);
      // Reset file input
      document.getElementById('resume-upload').value = '';
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">📄 Resume ATS Checker</h1>
      <p className="text-gray-600 mb-8">
        Upload your resume and get instant ATS compatibility analysis powered by AI
      </p>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="resume-upload"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Upload Resume (PDF only)
            </label>
            <input
              id="resume-upload"
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-primary-50 file:text-primary-700
                hover:file:bg-primary-100
                cursor-pointer"
            />
            {file && (
              <p className="mt-2 text-sm text-gray-600">
                Selected: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={!file || loading}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="spinner mr-2" style={{ width: '20px', height: '20px' }}></div>
                Analyzing Resume...
              </span>
            ) : (
              '🔍 Analyze Resume'
            )}
          </button>
        </form>
      </div>

      {/* Results Section */}
      {result && (
        <div className="bg-white rounded-lg shadow-md p-6 fade-in">
          {/* Score Display */}
          <div className="text-center mb-8">
            <div
              className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${getScoreBgColor(
                result.atsScore
              )} mb-4`}
            >
              <span className={`text-5xl font-bold ${getScoreColor(result.atsScore)}`}>
                {result.atsScore}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">ATS Compatibility Score</h2>
            <p className="text-gray-600 mt-2">
              {result.atsScore >= 80
                ? '✅ Excellent! Your resume is highly ATS-friendly'
                : result.atsScore >= 60
                ? '⚠️ Good, but there\'s room for improvement'
                : '❌ Needs improvement for better ATS compatibility'}
            </p>
          </div>

          {/* Missing Keywords */}
          {result.missingKeywords && result.missingKeywords.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                🔑 Missing Keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {result.suggestions && result.suggestions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                💡 Improvement Suggestions
              </h3>
              <ul className="space-y-2">
                {result.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span className="text-gray-700">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Analysis Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              📅 Analyzed on: {new Date(result.analysisDate).toLocaleDateString()} at{' '}
              {new Date(result.analysisDate).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}

      {/* Info Section */}
      {!result && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            ℹ️ How it works
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <span className="mr-2">1.</span>
              <span>Upload your resume in PDF format</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">2.</span>
              <span>Our AI analyzes your resume for ATS compatibility</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">3.</span>
              <span>Get detailed feedback with actionable suggestions</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">4.</span>
              <span>Improve your resume to pass ATS filters</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ResumeChecker;
