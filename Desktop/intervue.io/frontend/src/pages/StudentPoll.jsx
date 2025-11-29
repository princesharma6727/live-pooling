import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createSocket } from '../services/socket';
import { setSocket, setConnected, setTimeLeft, setHasAnswered, setKickedOut } from '../store/slices/socketSlice';
import { setCurrentQuestion, setResults } from '../store/slices/pollSlice';
import Chat from '../components/Chat';

function StudentPoll() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pollId } = useParams();
  const [searchParams] = useSearchParams();
  const studentName = searchParams.get('name') || 'Student';

  const { socket, isConnected, timeLeft, hasAnswered, kickedOut } = useSelector((state) => state.socket);
  const { currentQuestion, results } = useSelector((state) => state.poll);

  const [selectedOption, setSelectedOption] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [waitingForQuestion, setWaitingForQuestion] = useState(true);

  useEffect(() => {
    if (!pollId || !studentName) {
      navigate('/student/join');
      return;
    }

    // Initialize socket
    const newSocket = createSocket();
    dispatch(setSocket(newSocket));

    newSocket.on('connect', () => {
      dispatch(setConnected(true));
      
      // Join poll as student
      const tabId = localStorage.getItem('tabId') || `tab_${Date.now()}`;
      localStorage.setItem('tabId', tabId);
      
      newSocket.emit('student_join', {
        pollId,
        name: studentName,
        tabId,
      });
    });

    newSocket.on('disconnect', () => {
      dispatch(setConnected(false));
    });

    newSocket.on('name_assigned', (data) => {
      // Name was changed due to duplicate
      alert(`Your name has been changed to: ${data.name}`);
    });

    newSocket.on('question_started', (data) => {
      dispatch(setCurrentQuestion({
        questionId: data.questionId,
        text: data.questionText,
        options: data.options,
        timeLimit: data.timeLimit,
      }));
      dispatch(setTimeLeft(data.timeLeft || data.timeLimit));
      dispatch(setHasAnswered(false));
      setSelectedOption(null);
      setWaitingForQuestion(false);
    });

    newSocket.on('time_left', (data) => {
      dispatch(setTimeLeft(data.secondsLeft));
    });

    newSocket.on('result_update', (data) => {
      dispatch(setResults(data));
    });

    newSocket.on('question_ended', (data) => {
      dispatch(setResults(data));
      dispatch(setTimeLeft(0));
    });

    newSocket.on('kicked_out', () => {
      dispatch(setKickedOut(true));
      setTimeout(() => {
        navigate('/student/kicked');
      }, 2000);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      alert(error.message || 'An error occurred');
    });

    return () => {
      newSocket.disconnect();
    };
  }, [pollId, studentName, navigate, dispatch]);

  const handleSubmitAnswer = () => {
    if (selectedOption === null || hasAnswered || !currentQuestion) {
      return;
    }

    socket?.emit('submit_answer', {
      pollId,
      questionId: currentQuestion.questionId,
      optionIndex: selectedOption,
      studentName,
      socketId: socket.id,
    });

    dispatch(setHasAnswered(true));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (kickedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-large max-w-md w-full p-8 text-center border border-white/20">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-primary-light to-primary-dark px-4 py-2 rounded-full flex items-center gap-2">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              <span className="text-white font-semibold">Intervue Poll</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-4">You've been Kicked out!</h1>
          <p className="text-gray-DEFAULT mb-6">
            Looks like the teacher had removed you from the poll system. Please Try again sometime.
          </p>
        </div>
      </div>
    );
  }

  if (waitingForQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-large max-w-md w-full p-8 text-center border border-white/20">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-primary-light to-primary-dark px-4 py-2 rounded-full flex items-center gap-2">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
              </svg>
              <span className="text-white font-semibold">Intervue Poll</span>
            </div>
          </div>
          <div className="mb-6">
            <div className="w-16 h-16 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
          <p className="text-xl text-gray-DEFAULT">
            Wait for the teacher to ask questions..
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-large max-w-4xl mx-auto p-8 border border-white/20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Question 1</h2>
            {timeLeft !== null && (
              <div className="flex items-center gap-2 mt-2">
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className={`text-lg font-semibold ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-DEFAULT'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Question */}
        <div className="bg-gradient-to-r from-primary-light/10 to-secondary-light/10 p-6 rounded-xl mb-6 border border-primary-light/20">
          <h3 className="text-xl font-semibold mb-2">Question</h3>
          <p className="text-lg">{currentQuestion?.text}</p>
        </div>

        {/* Options */}
        {!results && (
          <div className="space-y-4 mb-6">
            {currentQuestion?.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => !hasAnswered && setSelectedOption(index)}
                disabled={hasAnswered}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  selectedOption === index
                    ? 'border-primary-light bg-purple-50'
                    : 'border-gray-light bg-white hover:border-primary-light'
                } ${hasAnswered ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    selectedOption === index ? 'bg-primary-light text-white' : 'bg-gray-light text-gray-DEFAULT'
                  }`}>
                    {index + 1}
                  </div>
                  <span className="text-lg">{option}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="space-y-4 mb-6">
            {currentQuestion?.options?.map((option, index) => {
              const percentage = results.percentages?.[index] || 0;
              const count = results.counts?.[index] || 0;
              const isSelected = selectedOption === index;
              
              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    isSelected ? 'border-primary-light bg-purple-50' : 'border-gray-light bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      isSelected ? 'bg-primary-light text-white' : 'bg-gray-light text-gray-DEFAULT'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-lg font-medium">{option}</span>
                        <span className="text-sm text-gray-DEFAULT">{percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-light rounded-full h-4 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isSelected ? 'bg-primary-light' : 'bg-primary-light opacity-50'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="text-center text-gray-DEFAULT mt-4">
              Wait for the teacher to ask a new question..
            </p>
          </div>
        )}

        {/* Submit Button */}
        {!hasAnswered && !results && (
          <div className="flex justify-end">
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedOption === null}
              className="text-white px-10 py-4 rounded-xl font-bold text-lg shadow-2xl hover:shadow-glow transform hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:transform-none border-2 border-gray-dark/50"
              style={{ 
                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                boxShadow: selectedOption === null ? 'none' : '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 0 2px rgba(255,255,255,0.1), inset 0 2px 4px rgba(255,255,255,0.1)',
                background: selectedOption === null ? '#4a5568' : 'linear-gradient(135deg, #2d3748 0%, #4a5568 50%, #2d3748 100%)'
              }}
            >
              Submit Answer →
            </button>
          </div>
        )}
      </div>

      {/* Chat Button */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-primary-DEFAULT to-primary-dark rounded-full flex items-center justify-center shadow-glow hover:shadow-lg transform hover:scale-110 transition-all duration-200"
      >
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>

      {showChat && <Chat pollId={pollId} role="student" studentName={studentName} />}
    </div>
  );
}

export default StudentPoll;

