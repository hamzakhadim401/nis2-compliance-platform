import { useState } from 'react';
import { Question } from '../services/assessmentService';

interface AssessmentQuestionProps {
  question: Question;
  currentAnswer: any;
  onAnswer: (answer: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
  progress: number;
}

export default function AssessmentQuestion({
  question,
  currentAnswer,
  onAnswer,
  onNext,
  onPrevious,
  isFirst,
  isLast,
  progress
}: AssessmentQuestionProps) {
  const [answer, setAnswer] = useState<any>(currentAnswer || null);
  const [showWarning, setShowWarning] = useState(false);

  const handleAnswer = (value: any) => {
    setAnswer(value);
    onAnswer(value);
    
    // Show warning for critical "No" answers
    if (question.is_critical && (value === false || value === 'no' || value === 'No')) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  };

  const handleNext = () => {
    if (answer !== null && answer !== undefined && answer !== '') {
      onNext();
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Question {progress}%</span>
          <span>{question.is_critical && '⚠️ Critical Question'}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white shadow rounded-lg p-8 mb-6">
        <div className="mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-100">
                <span className="text-primary-600 font-semibold">?</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                {question.questionText}
              </h3>
              {question.nis2_requirement_reference && (
                <p className="text-sm text-gray-500">
                  Reference: {question.nis2_requirement_reference}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Warning for critical "No" answers */}
        {showWarning && (
          <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  This is a critical question. Answering "No" may result in a higher risk score. 
                  Consider implementing this security measure.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Answer Options */}
        <div className="space-y-3">
          {question.question_type === 'yes_no' && (
            <>
              <button
                onClick={() => handleAnswer(true)}
                className={`w-full text-left px-6 py-4 rounded-lg border-2 transition-all ${
                  answer === true
                    ? 'border-primary-500 bg-primary-50 text-primary-900'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <div className={`flex-shrink-0 h-5 w-5 rounded-full border-2 mr-4 ${
                    answer === true ? 'border-primary-500 bg-primary-500' : 'border-gray-300'
                  }`}>
                    {answer === true && (
                      <div className="h-full w-full rounded-full bg-primary-500 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-white" />
                      </div>
                    )}
                  </div>
                  <span className="text-lg font-medium">Yes</span>
                </div>
              </button>

              <button
                onClick={() => handleAnswer(false)}
                className={`w-full text-left px-6 py-4 rounded-lg border-2 transition-all ${
                  answer === false
                    ? 'border-red-500 bg-red-50 text-red-900'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <div className={`flex-shrink-0 h-5 w-5 rounded-full border-2 mr-4 ${
                    answer === false ? 'border-red-500 bg-red-500' : 'border-gray-300'
                  }`}>
                    {answer === false && (
                      <div className="h-full w-full rounded-full bg-red-500 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-white" />
                      </div>
                    )}
                  </div>
                  <span className="text-lg font-medium">No</span>
                </div>
              </button>
            </>
          )}

          {question.question_type === 'text' && (
            <textarea
              value={answer || ''}
              onChange={(e) => handleAnswer(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              rows={4}
              placeholder="Enter your answer..."
            />
          )}

          {question.question_type === 'multiple_choice' && (
            <div className="space-y-2">
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value="monthly"
                  checked={answer === 'monthly'}
                  onChange={(e) => handleAnswer(e.target.value)}
                  className="mr-3"
                />
                <span>Monthly</span>
              </label>
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value="quarterly"
                  checked={answer === 'quarterly'}
                  onChange={(e) => handleAnswer(e.target.value)}
                  className="mr-3"
                />
                <span>Quarterly</span>
              </label>
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value="annually"
                  checked={answer === 'annually'}
                  onChange={(e) => handleAnswer(e.target.value)}
                  className="mr-3"
                />
                <span>Annually</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrevious}
          disabled={isFirst}
          className={`px-6 py-3 rounded-lg font-medium ${
            isFirst
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Previous
        </button>

        <button
          onClick={handleNext}
          disabled={answer === null || answer === undefined || answer === ''}
          className={`px-6 py-3 rounded-lg font-medium ${
            answer === null || answer === undefined || answer === ''
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {isLast ? 'Submit Assessment' : 'Next'}
        </button>
      </div>
    </div>
  );
}

