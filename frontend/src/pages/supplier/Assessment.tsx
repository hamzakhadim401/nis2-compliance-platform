import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { assessmentService, Question, Assessment } from '../../services/assessmentService';
import AssessmentQuestion from '../../components/AssessmentQuestion';

export default function AssessmentPage() {
  const { hubSupplierId } = useParams<{ hubSupplierId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [hubSupplierId]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [questionsData, assessmentData] = await Promise.all([
        assessmentService.getQuestions(user?.organization.language || 'en'),
        hubSupplierId ? assessmentService.getAssessment(hubSupplierId) : null
      ]);

      setQuestions(questionsData.questions);
      
      if (assessmentData) {
        setAssessment(assessmentData.assessment);
        
        // Load existing answers
        const existingAnswers: Record<string, any> = {};
        assessmentData.assessment.responses.forEach((response: any) => {
          existingAnswers[response.question_id] = response.answer;
        });
        setAnswers(existingAnswers);

        // If assessment is submitted, navigate to results
        if (assessmentData.assessment.status === 'submitted' || assessmentData.assessment.status === 'approved') {
          navigate(`/assessment/${assessmentData.assessment.id}/results`);
        }
      } else if (hubSupplierId) {
        // Create new assessment
        const newAssessment = await assessmentService.getAssessment(hubSupplierId);
        setAssessment(newAssessment.assessment);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assessment');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (answer: any) => {
    if (!assessment) return;

    const currentQuestion = questions[currentQuestionIndex];
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));

    // Auto-save response
    try {
      setSaving(true);
      await assessmentService.submitResponse(
        assessment.id,
        currentQuestion.id,
        answer
      );
    } catch (err: any) {
      console.error('Failed to save response:', err);
      // Don't show error to user, just log it
    } finally {
      setSaving(false);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!assessment) return;

    if (!confirm('Are you sure you want to submit this assessment? You will not be able to make changes after submission.')) {
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const result = await assessmentService.submitAssessment(assessment.id);
      
      alert(`Assessment submitted successfully! Risk Score: ${result.riskScore}/100 (${result.riskLevel})`);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error && !assessment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No questions available</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);
  const currentAnswer = answers[currentQuestion.id];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">NIS2 Compliance Assessment</h1>
            {saving && (
              <span className="text-sm text-gray-500">Saving...</span>
            )}
          </div>
          <p className="text-gray-600">
            Please answer all questions honestly. Your responses will help assess your cybersecurity posture.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Question Counter */}
        <div className="mb-6 text-center">
          <p className="text-sm text-gray-600">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>

        {/* Assessment Question Component */}
        <AssessmentQuestion
          question={currentQuestion}
          currentAnswer={currentAnswer}
          onAnswer={handleAnswer}
          onNext={currentQuestionIndex === questions.length - 1 ? handleSubmit : handleNext}
          onPrevious={handlePrevious}
          isFirst={currentQuestionIndex === 0}
          isLast={currentQuestionIndex === questions.length - 1}
          progress={progress}
        />

        {/* Question Navigation Dots */}
        <div className="mt-8 flex justify-center space-x-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={`h-2 w-2 rounded-full transition-all ${
                index === currentQuestionIndex
                  ? 'bg-primary-600 w-8'
                  : answers[questions[index].id] !== undefined
                  ? 'bg-green-500'
                  : 'bg-gray-300'
              }`}
              title={`Question ${index + 1}`}
            />
          ))}
        </div>

        {/* Submit Button (if all answered) */}
        {Object.keys(answers).length === questions.length && (
          <div className="mt-8 text-center">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

