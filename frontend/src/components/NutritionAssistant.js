import React, { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

const NutritionAssistant = ({ foodLogs, user }) => {
  const [analysis, setAnalysis] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const calculateCalorieGoal = (ageCategory) => {
    switch (ageCategory) {
      case "teen":
        return 2200;
      case "adult":
        return 2350;
      case "senior":
        return 2000;
      default:
        return 2350;
    }
  };

  const dailyGoals = {
    calories: user ? calculateCalorieGoal(user.ageCategory) : 2350,
    protein: 100,
    carbohydrates: 250,
    fat: 65,
  };

  const handleGetAnalysis = async () => {
    setIsLoading(true);
    setAnalysis("");
    setShowAnalysis(false);

    const today = new Date().toLocaleDateString("en-CA");
    const todayFoodLogs = foodLogs.filter(
      (log) => new Date(log.date).toLocaleDateString("en-CA") === today
    );

    try {
      const response = await axios.post("/api/assistant/analysis", {
        user,
        foodLogs: todayFoodLogs,
        dailyGoals,
      });
      setAnalysis(response.data.analysisText);
      setTimeout(() => {
        setShowAnalysis(true);
      }, 300);
    } catch (error) {
      console.error("Gagal mendapatkan analisis:", error);
      if (error.response) {
        console.error("Pesan Error dari Server:", error.response.data);
        console.error("Status Error:", error.response.status);
        alert(
          `Gagal mendapatkan analisis. Error ${error.response.status}: ${error.response.data.message}`
        );
      } else if (error.request) {
        console.error("Request Error:", error.request);
        alert(
          "Tidak ada respons dari server. Pastikan server backend Anda berjalan."
        );
      } else {
        console.error("Error:", error.message);
        alert("Terjadi kesalahan saat membuat permintaan.");
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="nutrition-assistant">
      <div className="assistant-container">
        <div className="assistant-card">
          {/* Header */}
          <div className="card-header">
            <div className="header-content">
              <div className="header-icon">
                <span className="ai-icon">🧠</span>
              </div>
              <div className="header-text">
                <h1 className="card-title">Asisten Nutrisi AI</h1>
                <p className="card-subtitle">
                  Dapatkan analisis instan dan rekomendasi cerdas dari AI untuk
                  asupan nutrisi Anda hari ini.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="action-area">
            <button
              onClick={handleGetAnalysis}
              disabled={isLoading}
              className={`action-button ${isLoading ? "is-loading" : ""}`}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  <span className="button-text">AI Sedang Menganalisis...</span>
                </>
              ) : (
                <>
                  <span className="button-icon">✨</span>
                  <span className="button-text">Dapatkan Analisis Saya</span>
                </>
              )}
            </button>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="loading-section">
              <div className="loading-content">
                <div className="loading-visual">
                  <div className="pulse-orb">
                    <div className="orb-core">
                      <span className="orb-emoji">🥗</span>
                    </div>
                    <div className="orb-ring"></div>
                    <div className="orb-ring ring-delay"></div>
                  </div>
                </div>
                <div className="loading-info">
                  <p className="loading-message">
                    Menganalisis pola makan Anda
                  </p>
                  <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analysis Result */}
          {analysis && (
            <div className={`result-section ${showAnalysis ? "fade-in" : ""}`}>
              <div className="result-header">
                <h2 className="result-title">Analisis Nutrisi Anda</h2>
                <div className="result-divider"></div>
              </div>
              <div className="result-body">
                <div className="analysis-card">
                  <div className="analysis-content">
                    <ReactMarkdown
                      components={{
                        h1: ({ children }) => (
                          <h3 className="md-h1">{children}</h3>
                        ),
                        h2: ({ children }) => (
                          <h3 className="md-h2">{children}</h3>
                        ),
                        h3: ({ children }) => (
                          <h4 className="md-h3">{children}</h4>
                        ),
                        p: ({ children }) => <p className="md-p">{children}</p>,
                        ul: ({ children }) => (
                          <ul className="md-ul">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="md-ol">{children}</ol>
                        ),
                        li: ({ children }) => (
                          <li className="md-li">{children}</li>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="md-blockquote">
                            {children}
                          </blockquote>
                        ),
                        strong: ({ children }) => (
                          <strong className="md-strong">{children}</strong>
                        ),
                      }}
                    >
                      {analysis}
                    </ReactMarkdown>
                  </div>
                  <div className="analysis-footer">
                    <div className="ai-badge">
                      <span className="ai-badge-icon">🤖</span>
                      <span className="ai-badge-text">
                        Dianalisis oleh AI Nutrisi
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .nutrition-assistant {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 2.5rem 1.5rem;
          background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
          font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .assistant-container {
          width: 100%;
          max-width: 850px;
        }

        .assistant-card {
          background: white;
          border-radius: 24px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .assistant-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.12);
        }

        /* Header */
        .card-header {
          padding: 2.5rem 2.5rem 1.8rem;
          background: linear-gradient(to right, #f9fafb, #f3f4f6);
          border-bottom: 1px solid #e5e7eb;
        }

        .header-content {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .header-icon {
          flex-shrink: 0;
        }

        .ai-icon {
          font-size: 2.8rem;
          animation: float 3s ease-in-out infinite;
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        .header-text {
          flex: 1;
        }

        .card-title {
          font-size: 2.1rem;
          font-weight: 800;
          margin: 0 0 0.6rem 0;
          background: linear-gradient(90deg, #4f46e5, #7c3aed);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1.2;
        }

        .card-subtitle {
          font-size: 1.15rem;
          color: #6b7280;
          margin: 0;
          line-height: 1.5;
          font-weight: 400;
        }

        /* Action Area */
        .action-area {
          padding: 2rem 2.5rem 1.5rem;
          display: flex;
          justify-content: center;
        }

        .action-button {
          background: linear-gradient(90deg, #4f46e5, #7c3aed);
          color: white;
          border: none;
          border-radius: 16px;
          padding: 1.1rem 2.2rem;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          box-shadow: 0 4px 20px rgba(124, 58, 237, 0.3);
          transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
          min-width: 280px;
          position: relative;
          overflow: hidden;
        }

        .action-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(124, 58, 237, 0.45);
        }

        .action-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .action-button:disabled {
          opacity: 0.85;
          cursor: not-allowed;
          transform: none;
        }

        .button-icon {
          font-size: 1.25rem;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Loading Section */
        .loading-section {
          padding: 2.5rem;
          text-align: center;
        }

        .loading-content {
          max-width: 500px;
          margin: 0 auto;
        }

        .loading-visual {
          margin-bottom: 1.8rem;
        }

        .pulse-orb {
          position: relative;
          width: 100px;
          height: 100px;
          margin: 0 auto;
        }

        .orb-core {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #4f46e5, #7c3aed);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
        }

        .orb-emoji {
          font-size: 1.6rem;
          animation: rotate 8s linear infinite;
        }

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .orb-ring {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: 2px solid #e5e7eb;
          border-radius: 50%;
          animation: ringExpand 2s ease-out infinite;
        }

        .ring-delay {
          animation-delay: 1s;
        }

        @keyframes ringExpand {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(1.8);
            opacity: 0;
          }
        }

        .loading-info {
          margin-top: 1.2rem;
        }

        .loading-message {
          font-size: 1.1rem;
          color: #4b5563;
          margin: 0 0 1rem;
          font-weight: 500;
        }

        .loading-dots {
          display: flex;
          justify-content: center;
          gap: 0.3rem;
        }

        .loading-dots span {
          width: 8px;
          height: 8px;
          background: #7c3aed;
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out;
        }

        .loading-dots span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .loading-dots span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes bounce {
          0%,
          100% {
            transform: scale(0.6);
            opacity: 0.4;
          }
          50% {
            transform: scale(1);
            opacity: 1;
          }
        }

        /* Result Section */
        .result-section {
          padding: 0 2.5rem 2.5rem;
          opacity: 0;
          transform: translateY(15px);
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .result-section.fade-in {
          opacity: 1;
          transform: translateY(0);
        }

        .result-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .result-title {
          font-size: 1.8rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 1rem;
        }

        .result-divider {
          width: 60px;
          height: 3px;
          background: linear-gradient(to right, #4f46e5, #7c3aed);
          margin: 0 auto;
          border-radius: 2px;
        }

        .result-body {
          display: flex;
          justify-content: center;
        }

        .analysis-card {
          width: 100%;
          background: #f9fafb;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
        }

        .analysis-content {
          padding: 2.2rem;
          color: #374151;
          line-height: 1.7;
        }

        /* Markdown Styling */
        .md-h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1f2937;
          margin: 1.8rem 0 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .md-h2 {
          font-size: 1.35rem;
          font-weight: 600;
          color: #1f2937;
          margin: 1.6rem 0 1rem;
        }

        .md-h3 {
          font-size: 1.2rem;
          font-weight: 600;
          color: #1f2937;
          margin: 1.4rem 0 0.9rem;
        }

        .md-p {
          margin: 0 0 1.1rem 0;
          font-size: 1.02rem;
        }

        .md-ul,
        .md-ol {
          margin: 1rem 0 1.2rem;
          padding-left: 1.8rem;
        }

        .md-li {
          margin-bottom: 0.6rem;
          line-height: 1.6;
        }

        .md-blockquote {
          border-left: 3px solid #7c3aed;
          background: #f5f3ff;
          padding: 1rem 1.4rem;
          margin: 1.4rem 0;
          border-radius: 0 8px 8px 0;
          font-style: italic;
          color: #5b21b6;
        }

        .md-strong {
          color: #4f46e5;
          font-weight: 600;
        }

        .analysis-footer {
          padding: 1.4rem 2.2rem;
          background: #f3f4f6;
          border-top: 1px solid #e5e7eb;
        }

        .ai-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          color: #6b7280;
          font-size: 0.95rem;
        }

        .ai-badge-icon {
          font-size: 1.1rem;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .nutrition-assistant {
            padding: 1.5rem 1rem;
          }

          .card-header {
            padding: 2rem 1.5rem 1.5rem;
          }

          .header-content {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }

          .card-title {
            font-size: 1.8rem;
          }

          .card-subtitle {
            font-size: 1.05rem;
          }

          .action-area {
            padding: 1.8rem 1.5rem 1.2rem;
          }

          .action-button {
            width: 100%;
            max-width: 320px;
            padding: 1rem 1.8rem;
            font-size: 1.05rem;
          }

          .loading-section {
            padding: 2rem 1.5rem;
          }

          .result-section {
            padding: 0 1.5rem 2rem;
          }

          .analysis-content {
            padding: 1.8rem 1.5rem;
          }

          .analysis-footer {
            padding: 1.2rem 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .nutrition-assistant {
            padding: 1rem 0.8rem;
          }

          .card-header {
            padding: 1.6rem 1.2rem 1.2rem;
          }

          .card-title {
            font-size: 1.6rem;
          }

          .card-subtitle {
            font-size: 1rem;
          }

          .action-button {
            padding: 0.9rem 1.5rem;
            font-size: 1rem;
          }

          .result-title {
            font-size: 1.5rem;
          }

          .analysis-content {
            padding: 1.5rem 1.2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default NutritionAssistant;
