import { useState, useEffect, useRef } from 'react';
import { submitSupportFeedback } from '../services/feedbackService';
import { 
  createChatSession, 
  getChatMessages, 
  sendChatMessage, 
  endChatSession,
  submitChatFeedback 
} from '../services/supportService';
import { toast } from 'react-hot-toast';

const Support = () => {
  const [currentScreen, setCurrentScreen] = useState(1);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(4);
  
  // Chat state
  const [chatSessionId, setChatSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  // Initialize chat session when component mounts
  useEffect(() => {
    const init = async () => {
      try {
        console.log('🚀 Initializing chat session...');
        
        const response = await createChatSession();
        
        if (response.success && response.data) {
          setChatSessionId(response.data.sessionId || response.data._id);
          console.log('✅ Chat session initialized:', response.data);
          
          // Load initial messages if any
          if (response.data.sessionId || response.data._id) {
            await loadChatMessages(response.data.sessionId || response.data._id);
          }
        } else {
          console.warn('⚠️ Chat session created but no session ID returned');
          toast.error('Unable to start chat session');
        }
      } catch (error) {
        console.error('❌ Error initializing chat:', error);
        toast.error('Failed to start chat. Please try again.');
      }
    };
    
    init();
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Poll for new messages (admin replies)
  useEffect(() => {
    if (!chatSessionId || currentScreen !== 1) return;

    const pollInterval = setInterval(() => {
      loadChatMessages(chatSessionId);
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(pollInterval);
  }, [chatSessionId, currentScreen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load chat messages
  const loadChatMessages = async (sessionId) => {
    try {
      console.log('📥 Loading messages for session:', sessionId);
      const response = await getChatMessages(sessionId);
      
      if (response.success && response.data) {
        // Handle both data.messages array or direct data array
        const messages = response.data.messages || response.data || [];
        setMessages(Array.isArray(messages) ? messages : []);
        console.log('✅ Messages loaded:', messages.length);
      }
    } catch (error) {
      console.error('❌ Error loading messages:', error);
      // Don't show error toast for this - it might be a new session with no messages
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    
    if (!chatSessionId) {
      toast.error('Chat session not initialized');
      return;
    }

    try {
      const messageText = newMessage.trim();
      
      // Optimistically add message to UI
      const optimisticMessage = {
        _id: Date.now().toString(),
        message: messageText,
        sender: 'user',
        timestamp: new Date().toISOString(),
        isOptimistic: true,
      };
      setMessages(prev => [...prev, optimisticMessage]);
      setNewMessage('');

      console.log('📤 Sending message:', messageText);
      
      const response = await sendChatMessage(chatSessionId, {
        message: messageText,
        type: 'text',
      });

      if (response.success && response.data) {
        // Replace optimistic message with real one
        setMessages(prev => 
          prev.map(msg => 
            msg._id === optimisticMessage._id ? response.data : msg
          )
        );
        console.log('✅ Message sent successfully');
      } else {
        // Remove optimistic message if failed
        setMessages(prev => prev.filter(msg => msg._id !== optimisticMessage._id));
        toast.error('Failed to send message');
      }
    } catch (error) {
      console.error('❌ Error sending message:', error);
      // Remove optimistic message
      setMessages(prev => prev.filter(msg => !msg.isOptimistic));
      toast.error('Failed to send message. Please try again.');
    }
  };

  // Handle ending chat session
  const handleEndChat = async () => {
    if (!chatSessionId) {
      setCurrentScreen(2);
      return;
    }

    try {
      console.log('🔚 Ending chat session:', chatSessionId);
      await endChatSession(chatSessionId);
      console.log('✅ Chat session ended');
      setCurrentScreen(2);
    } catch (error) {
      console.error('❌ Error ending chat session:', error);
      // Still proceed to thank you screen
      setCurrentScreen(2);
    }
  };

  // Handle feedback submission
  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      toast.error('Please enter your feedback');
      return;
    }

    try {
      setIsSubmitting(true);
      console.log('📝 Submitting feedback...');
      
      if (chatSessionId) {
        // Submit feedback for the chat session
        await submitChatFeedback(chatSessionId, {
          rating: rating,
          comment: feedbackText,
        });
      } else {
        // Submit general support feedback
        await submitSupportFeedback({
          rating: rating,
          feedbackText: feedbackText,
          subject: 'Customer Support Feedback',
        });
      }
      
      console.log('✅ Feedback submitted successfully');
      toast.success('Thank you for your feedback!');
      setCurrentScreen(4);
    } catch (error) {
      console.error('❌ Error submitting feedback:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format timestamp for display
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Screen 1: Support Chat
  const SupportScreen = () => (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-medium text-gray-900">Customer Support</h2>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
              chatSessionId ? 'bg-green-400' : 'bg-gray-400'
            }`}>
              <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
            </div>
          </div>
          <button 
            onClick={handleEndChat}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19.5488 17.954C19.7602 18.1653 19.8789 18.452 19.8789 18.7509C19.8789 19.0497 19.7602 19.3364 19.5488 19.5477C19.3375 19.7591 19.0508 19.8778 18.752 19.8778C18.4531 19.8778 18.1664 19.7591 17.9551 19.5477L12.0029 13.5937L6.04883 19.5459C5.83748 19.7572 5.55084 19.8759 5.25195 19.8759C4.95307 19.8759 4.66642 19.7572 4.45508 19.5459C4.24373 19.3345 4.125 19.0479 4.125 18.749C4.125 18.4501 4.24373 18.1635 4.45508 17.9521L10.4091 11.9999L4.45695 6.04586C4.24561 5.83451 4.12688 5.54787 4.12688 5.24898C4.12688 4.9501 4.24561 4.66345 4.45695 4.45211C4.6683 4.24076 4.95494 4.12203 5.25383 4.12203C5.55271 4.12203 5.83936 4.24076 6.0507 4.45211L12.0029 10.4062L17.957 4.45117C18.1683 4.23983 18.4549 4.12109 18.7538 4.12109C19.0527 4.12109 19.3394 4.23983 19.5507 4.45117C19.762 4.66251 19.8808 4.94916 19.8808 5.24804C19.8808 5.54693 19.762 5.83358 19.5507 6.04492L13.5966 11.9999L19.5488 17.954Z" fill="#1A1A1A"/>
            </svg>
          </button>
        </div>

        {/* Chat Messages */}
        <div className="px-6 py-4 space-y-6 min-h-[450px] max-h-[500px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="text-gray-600 font-medium mb-2">Start a conversation</p>
              <p className="text-sm text-gray-400">Send a message to begin chatting with support</p>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div 
                    key={msg._id || index} 
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div className={`px-4 py-3 rounded-2xl max-w-sm ${
                      isUser 
                        ? 'bg-black text-white' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <p className="text-sm">{msg.message}</p>
                    </div>
                    <span className={`text-xs text-gray-400 ${isUser ? 'mr-2' : 'ml-2'}`}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message Input */}
        <div className="px-6 pb-6 border-t border-gray-50 pt-4">
          <div className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Write your message..."
              className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-500 outline-none"
              disabled={!chatSessionId}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !chatSessionId}
              className={`transition-colors ${
                newMessage.trim() && chatSessionId
                  ? 'text-black hover:text-gray-700'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
          {!chatSessionId && (
            <p className="text-xs text-red-500 mt-2 text-center">Connecting to support...</p>
          )}
        </div>
      </div>
    </div>
  );

  // Screen 2: Thank You Confirmation
  const ThankYouScreen = () => (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] w-full max-w-sm px-8 py-12 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-3">Thanks for contacting support !</h2>
        <p className="text-gray-500 text-base mb-10 leading-relaxed">It should take 1-2 days to review your submission.</p>
        <button 
          onClick={() => setCurrentScreen(3)}
          className="w-full bg-black text-white py-4 px-6 rounded-2xl font-medium text-base hover:bg-gray-900 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );

  // Screen 3: Feedback Form
  const FeedbackScreen = () => (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-medium text-gray-900">Customer Support</h2>
            <div className="w-5 h-5 bg-gray-400 rounded-full flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
            </div>
          </div>
          <button 
            onClick={() => setCurrentScreen(1)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19.5488 17.954C19.7602 18.1653 19.8789 18.452 19.8789 18.7509C19.8789 19.0497 19.7602 19.3364 19.5488 19.5477C19.3375 19.7591 19.0508 19.8778 18.752 19.8778C18.4531 19.8778 18.1664 19.7591 17.9551 19.5477L12.0029 13.5937L6.04883 19.5459C5.83748 19.7572 5.55084 19.8759 5.25195 19.8759C4.95307 19.8759 4.66642 19.7572 4.45508 19.5459C4.24373 19.3345 4.125 19.0479 4.125 18.749C4.125 18.4501 4.24373 18.1635 4.45508 17.9521L10.4091 11.9999L4.45695 6.04586C4.24561 5.83451 4.12688 5.54787 4.12688 5.24898C4.12688 4.9501 4.24561 4.66345 4.45695 4.45211C4.6683 4.24076 4.95494 4.12203 5.25383 4.12203C5.55271 4.12203 5.83936 4.24076 6.0507 4.45211L12.0029 10.4062L17.957 4.45117C18.1683 4.23983 18.4549 4.12109 18.7538 4.12109C19.0527 4.12109 19.3394 4.23983 19.5507 4.45117C19.762 4.66251 19.8808 4.94916 19.8808 5.24804C19.8808 5.54693 19.762 5.83358 19.5507 6.04492L13.5966 11.9999L19.5488 17.954Z" fill="#1A1A1A"/>
            </svg>
          </button>
        </div>

        {/* Feedback Form */}
        <div className="px-6 py-8">
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Submit your Feedback</h3>
            <p className="text-base text-gray-600">What is your opinion of YORAA ?</p>
          </div>

          {/* Star Rating */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="focus:outline-none transition-transform hover:scale-110"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill={star <= rating ? '#FFD700' : 'none'}
                  stroke={star <= rating ? '#FFD700' : '#D1D5DB'}
                  strokeWidth="2"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            ))}
          </div>
          <p className="text-center text-sm text-gray-600 mb-6">
            {rating} {rating === 1 ? 'star' : 'stars'} selected
          </p>

          <div className="mb-8">
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Would you like to write anything about your support experience?"
              className="w-full h-40 px-4 py-4 border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 resize-none outline-none focus:border-gray-300 focus:ring-0"
              maxLength={500}
            />
            <div className="flex justify-between items-center mt-3">
              <span className="text-sm text-gray-400">{feedbackText.length}/500 characters</span>
            </div>
          </div>

          <button 
            onClick={handleSubmitFeedback}
            disabled={isSubmitting || !feedbackText.trim()}
            className={`w-full py-4 px-6 rounded-2xl font-medium text-base transition-colors ${
              isSubmitting || !feedbackText.trim()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-900'
            }`}
          >
            {isSubmitting ? 'Submitting...' : 'Send feedback'}
          </button>
        </div>
      </div>
    </div>
  );

  // Screen 4: Feedback Submitted
  const FeedbackSubmittedScreen = () => (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-medium text-gray-900">Customer Support</h2>
            <div className="w-5 h-5 bg-gray-400 rounded-full flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
            </div>
          </div>
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
  <path d="M19.5488 17.954C19.7602 18.1653 19.8789 18.452 19.8789 18.7509C19.8789 19.0497 19.7602 19.3364 19.5488 19.5477C19.3375 19.7591 19.0508 19.8778 18.752 19.8778C18.4531 19.8778 18.1664 19.7591 17.9551 19.5477L12.0029 13.5937L6.04883 19.5459C5.83748 19.7572 5.55084 19.8759 5.25195 19.8759C4.95307 19.8759 4.66642 19.7572 4.45508 19.5459C4.24373 19.3345 4.125 19.0479 4.125 18.749C4.125 18.4501 4.24373 18.1635 4.45508 17.9521L10.4091 11.9999L4.45695 6.04586C4.24561 5.83451 4.12688 5.54787 4.12688 5.24898C4.12688 4.9501 4.24561 4.66345 4.45695 4.45211C4.6683 4.24076 4.95494 4.12203 5.25383 4.12203C5.55271 4.12203 5.83936 4.24076 6.0507 4.45211L12.0029 10.4062L17.957 4.45117C18.1683 4.23983 18.4549 4.12109 18.7538 4.12109C19.0527 4.12109 19.3394 4.23983 19.5507 4.45117C19.762 4.66251 19.8808 4.94916 19.8808 5.24804C19.8808 5.54693 19.762 5.83358 19.5507 6.04492L13.5966 11.9999L19.5488 17.954Z" fill="#1A1A1A"/>
</svg>
          </button>
        </div>

        {/* Success Message */}
        <div className="px-8 py-12 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="81" height="82" viewBox="0 0 81 82" fill="none">
              <path opacity="0.1" d="M40.5 81.2131C62.8675 81.2131 81 63.033 81 40.6066C81 18.1802 62.8675 0 40.5 0C18.1325 0 0 18.1802 0 40.6066C0 63.033 18.1325 81.2131 40.5 81.2131Z" fill="#508A7B"/>
              <path d="M40.083 13.0342C25.133 13.0342 13 25.1991 13 40.1884C13 55.1778 25.133 67.3427 40.083 67.3427C55.033 67.3427 67.166 55.1778 67.166 40.1884C67.166 25.1991 55.033 13.0342 40.083 13.0342Z" fill="#508A7B"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M53.7878 30.5401C54.4008 31.1547 54.4008 32.1513 53.7878 32.7649L36.5258 50.0733C35.9128 50.6879 34.9198 50.6879 34.3068 50.0733L26.4597 42.2057C25.8468 41.5911 25.8468 40.5955 26.4597 39.9808C27.0727 39.3662 28.0668 39.3662 28.6788 39.9808L35.4157 46.7356L51.5688 30.5401C52.1818 29.9254 53.1758 29.9254 53.7878 30.5401Z" fill="white"/>
            </svg>
          </div>
          
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">Thank you for your feedback!</h3>
          <div className="text-base text-gray-600 mb-10 leading-relaxed space-y-1">
            <p>We appreciated your feedback.</p>
            <p>We&apos;ll use your feedback to improve</p>
            <p>your experience.</p>
          </div>

          <button 
            onClick={() => setCurrentScreen(1)}
            className="bg-black text-white py-4 px-12 rounded-2xl font-medium text-base hover:bg-gray-900 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative">
      {currentScreen === 1 && <SupportScreen />}
      {currentScreen === 2 && <ThankYouScreen />}
      {currentScreen === 3 && <FeedbackScreen />}
      {currentScreen === 4 && <FeedbackSubmittedScreen />}
    </div>
  );
};

export default Support;