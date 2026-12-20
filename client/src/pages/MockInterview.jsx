import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaRobot,
  FaBriefcase,
  FaBuilding,
  FaCode,
  FaListAlt,
  FaLayerGroup,
  FaGraduationCap,
  FaChartLine,
  FaCheck,
  FaClock,
  FaChevronRight,
} from "react-icons/fa";
import api from "../api/axios";

function MockInterview() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [candidateContext, setCandidateContext] = useState("");

  const [interviewType, setInterviewType] =
    useState("Technical");

  const [questionType, setQuestionType] =
    useState("Descriptive");

  const [difficulty, setDifficulty] =
    useState("Medium");
  const [activeDifficulty, setActiveDifficulty] = useState("Medium");
  const [lastAnswerFeedback, setLastAnswerFeedback] = useState(null);

  const [experienceLevel, setExperienceLevel] =
    useState("Fresher");

  const [questionCount, setQuestionCount] =
    useState(5);

  const [focusAreas, setFocusAreas] = useState([]);

  const availableFocusAreas = [
    "DSA",
    "JavaScript",
    "React",
    "Node.js",
    "MongoDB",
    "System Design",
  ];

  const [questionId, setQuestionId] = useState(null);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([]);
  const [answer, setAnswer] = useState("");

  const [previousQuestions, setPreviousQuestions] =
    useState([]);

  const [questionNumber, setQuestionNumber] =
    useState(0);

  const [history, setHistory] = useState([]);

  const [evaluation, setEvaluation] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [finished, setFinished] =
    useState(false);
  const [draftId, setDraftId] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [draftSaving, setDraftSaving] = useState(false);
  const [draftNotice, setDraftNotice] = useState("");
  const draftSaveQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    api.get("/interview/drafts")
      .then((response) => { if (active) setSavedDrafts(response.data.drafts || []); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const buildDraftPayload = (current = {}) => ({
    role, company, jobDescription, candidateContext, interviewType, questionType,
    difficulty, activeDifficulty, experienceLevel, questionCount, focusAreas,
    questionId: current.questionId ?? questionId,
    question: current.question ?? question,
    options: current.options ?? options,
    answer: current.answer ?? answer,
    previousQuestions: current.previousQuestions ?? previousQuestions,
    questionNumber: current.questionNumber ?? questionNumber,
    responses: current.responses ?? history,
    lastAnswerFeedback: current.lastAnswerFeedback ?? lastAnswerFeedback,
  });

  const persistDraft = (payload, id = draftId) => {
    const save = async () => {
      setDraftSaving(true);
      try {
        const response = id
          ? await api.patch(`/interview/drafts/${id}`, payload)
          : await api.post("/interview/drafts", payload);
        const savedId = response.data.draft.id;
        setDraftId(savedId);
        setDraftNotice("Progress saved");
        setSavedDrafts((prev) => [response.data.draft, ...prev.filter((item) => item.id !== savedId)].slice(0, 10));
        return savedId;
      } catch (err) {
        setDraftNotice(err.response?.data?.message || "Could not save progress");
        throw err;
      } finally {
        setDraftSaving(false);
      }
    };
    const queuedSave = draftSaveQueue.current.then(save, save);
    draftSaveQueue.current = queuedSave.catch(() => {});
    return queuedSave;
  };

  useEffect(() => {
    if (!draftId || !questionId || finished) return undefined;
    const timeout = setTimeout(() => {
      persistDraft(buildDraftPayload()).catch(() => {});
    }, 900);
    return () => clearTimeout(timeout);
  }, [answer]);

  const resumeDraft = async (id) => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/interview/drafts/${id}`);
      const draft = response.data.draft;
      setDraftId(draft.id);
      setRole(draft.role || "");
      setCompany(draft.company || "");
      setJobDescription(draft.jobDescription || "");
      setCandidateContext(draft.candidateContext || "");
      setInterviewType(draft.interviewType || "Technical");
      setQuestionType(draft.questionType || "Descriptive");
      setDifficulty(draft.difficulty || "Medium");
      setActiveDifficulty(draft.activeDifficulty || draft.difficulty || "Medium");
      setExperienceLevel(draft.experienceLevel || "Fresher");
      setQuestionCount(draft.questionCount || 5);
      setFocusAreas(draft.focusAreas || []);
      setQuestionId(draft.questionId);
      setQuestion(draft.question);
      setOptions(draft.options || []);
      setAnswer(draft.answer || "");
      setPreviousQuestions(draft.previousQuestions || []);
      setQuestionNumber(draft.questionNumber || 1);
      setHistory(draft.responses || []);
      setLastAnswerFeedback(draft.lastAnswerFeedback || null);
      setFinished(false);
      setEvaluation(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to resume this interview.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFocusArea = (area) => {
    setFocusAreas((prev) =>
      prev.includes(area)
        ? prev.filter((item) => item !== area)
        : [...prev, area]
    );
  };

  // ============================================================
  // START INTERVIEW
  // ============================================================

  const startInterview = async () => {
    if (!role.trim()) {
      setError("Please enter your target role.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post(
        "/interview/start",
        {
          role,
          company,
          jobDescription,
          candidateContext,
          interviewType,
          questionType,
          difficulty,
          experienceLevel,
          questionCount,
          focusAreas,
          previousQuestions: [],
        }
      );

      const newQuestion = response.data.question;
      if (!response.data.questionId || typeof newQuestion !== "string" || !newQuestion.trim()) {
        throw new Error("The AI did not return a valid first question. Please try again.");
      }

      setActiveDifficulty(difficulty);
      setLastAnswerFeedback(null);
      setQuestionId(response.data.questionId);
      setQuestion(newQuestion);

      setOptions(response.data.options || []);

      setPreviousQuestions([newQuestion]);

      setQuestionNumber(1);
      setAnswer("");
      setHistory([]);
      setEvaluation(null);
      setFinished(false);
      setHistory([]);
      setDraftId(null);
      await persistDraft(buildDraftPayload({ questionId: response.data.questionId, question: newQuestion, options: response.data.options || [], answer: "", previousQuestions: [newQuestion], questionNumber: 1, responses: [], lastAnswerFeedback: null, activeDifficulty: difficulty }), null);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message ||
          "Unable to start the interview."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // NEXT QUESTION
  // ============================================================

  const getNextQuestion = async (responseToSave = null, answerEvaluation = null) => {
    try {
      setLoading(true);
      setError("");

      const difficultyLevels = ["Easy", "Medium", "Hard"];
      const score = Number(answerEvaluation?.score);
      const currentDifficultyIndex = difficultyLevels.indexOf(activeDifficulty);
      const nextDifficultyIndex = Number.isFinite(score)
        ? score < 4
          ? Math.max(0, currentDifficultyIndex - 1)
          : score >= 8
            ? Math.min(difficultyLevels.length - 1, currentDifficultyIndex + 1)
            : currentDifficultyIndex
        : currentDifficultyIndex;
      const nextDifficulty = difficultyLevels[nextDifficultyIndex] || difficulty;

      const response = await api.post(
        "/interview/start",
        {
          role,
          company,
          jobDescription,
          candidateContext,
          interviewType,
          questionType,
          difficulty: nextDifficulty,
          experienceLevel,
          questionCount,
          focusAreas,
          previousQuestions,
          previousAnswer: responseToSave?.answer || "",
          previousEvaluation: answerEvaluation,
        }
      );

      const newQuestion = response.data.question;
      if (!response.data.questionId || typeof newQuestion !== "string" || !newQuestion.trim()) {
        throw new Error("The AI did not return a valid next question. Your answer is still here; please retry.");
      }

      if (responseToSave) setHistory((prev) => [...prev, responseToSave]);
      if (answerEvaluation) setLastAnswerFeedback(answerEvaluation);
      setActiveDifficulty(nextDifficulty);
      setQuestionId(response.data.questionId);
      setQuestion(newQuestion);

      setOptions(response.data.options || []);

      setPreviousQuestions((prev) => [
        ...prev,
        newQuestion,
      ]);

      const nextNumber = questionNumber + 1;
      const nextHistory = responseToSave ? [...history, responseToSave] : history;
      await persistDraft(buildDraftPayload({ questionId: response.data.questionId, question: newQuestion, options: response.data.options || [], answer: "", previousQuestions: [...previousQuestions, newQuestion], questionNumber: nextNumber, responses: nextHistory, activeDifficulty: nextDifficulty, lastAnswerFeedback: answerEvaluation || lastAnswerFeedback }));
      setQuestionNumber(nextNumber);
      setAnswer("");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message ||
          "Unable to generate the next question."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // FINAL EVALUATION
  // ============================================================

  const generateFinalEvaluation = async (responses) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.post(
        "/interview/final-evaluation",
        {
          role,
          company,
          jobDescription,
          candidateContext,
          interviewType,
          questionType,
          difficulty,
          experienceLevel,
          questionCount,
          focusAreas,
          responses,
        }
      );

      setEvaluation(response.data.evaluation);

      setFinished(true);
      if (draftId) {
        await api.delete(`/interview/drafts/${draftId}`).catch(() => {});
        setDraftId(null);
        setSavedDrafts((prev) => prev.filter((item) => item.id !== draftId));
      }
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message || err.message ||
          "Failed to generate final interview evaluation."
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SUBMIT ANSWER
  // ============================================================

  const submitAnswer = async () => {
    if (!answer.trim()) {
      setError(
        questionType === "MCQ"
          ? "Please select an option."
          : "Please provide an answer."
      );
      return;
    }

    if (!questionId) {
      setError(
        "Question information is missing. Please restart the interview."
      );
      return;
    }

    setError("");

    const currentResponse = {
      questionId,
      question,
      answer,
    };

    const updatedHistory = [
      ...history,
      currentResponse,
    ];

    if (questionNumber >= Number(questionCount)) {
      const completed = await generateFinalEvaluation(updatedHistory);
      if (completed) {
        setHistory(updatedHistory);
        setAnswer("");
      }
      return;
    }

    // Evaluate before generating the next question so the interviewer can adapt.
    // Keep the current answer on screen if either request fails.
    try {
      setLoading(true);
      const evaluationResponse = await api.post("/interview/evaluate", { questionId, answer });
      await getNextQuestion(currentResponse, evaluationResponse.data.evaluation);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to evaluate your answer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // FINISH EARLY
  // ============================================================

  const finishInterviewEarly = async () => {
    const responsesToEvaluate = answer.trim() && questionId
      ? [...history, { questionId, question, answer }]
      : history;

    if (responsesToEvaluate.length === 0) {
      setError(
        "Please answer at least one question first."
      );
      return;
    }

    const completed = await generateFinalEvaluation(responsesToEvaluate);
    if (completed) {
      setHistory(responsesToEvaluate);
      setAnswer("");
    }
  };

  // ============================================================
  // RESET
  // ============================================================

  const startNewInterview = () => {
    setRole("");
    setCompany("");
    setJobDescription("");
    setCandidateContext("");

    setInterviewType("Technical");
    setQuestionType("Descriptive");
    setDifficulty("Medium");
    setActiveDifficulty("Medium");
    setLastAnswerFeedback(null);
    setExperienceLevel("Fresher");
    setQuestionCount(5);
    setFocusAreas([]);

    setQuestionId(null);
    setQuestion("");
    setOptions([]);
    setAnswer("");
    setPreviousQuestions([]);
    setQuestionNumber(0);
    setHistory([]);
    setEvaluation(null);
    setLoading(false);
    setError("");
    setFinished(false);
  };

  // ============================================================
  // RESULT SCREEN
  // ============================================================

  if (finished && evaluation) {
    return (
      <div className="min-h-screen bg-[#FFFBFC] px-4 py-6 selection:bg-[#FCE5ED] md:px-6 md:py-10">
        <div className="mx-auto w-full max-w-6xl">

          {/* HEADER */}
          <div className="flex justify-between items-center mb-12">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-gray-500 hover:text-[#A53860] transition"
            >
              <FaArrowLeft />
              Back
            </button>

            <span className="inline-flex items-center gap-2 bg-white border border-[#F1D5E0] text-[#670D2F] px-4 py-2 rounded-full text-sm font-semibold">
              <FaRobot />
              AI Interview
            </span>
          </div>

          {/* RESULT HERO */}
          <div className="text-center mb-12">

            <span className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCE5ED] text-[#670D2F] rounded-full text-sm font-semibold">
              <FaCheck />
              Interview Completed
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#3A0519] sm:text-4xl md:text-5xl">
              Interview Summary
            </h1>

            <p className="text-gray-500 mt-3">
              {role}
              {company && ` • ${company}`}
            </p>

          </div>

          {/* SCORE */}
          <div className="bg-white border border-[#F1D5E0] rounded-3xl p-8 md:p-10 text-center shadow-sm mb-6">

            <p className="text-sm uppercase tracking-widest text-gray-400 font-semibold">
              Overall Score
            </p>

            <p className="mt-4 text-5xl font-black tracking-tight text-[#A53860] sm:text-6xl md:text-7xl">
              {evaluation.overallScore}/10
            </p>

            <p className="text-gray-500 mt-3">
              {history.length} question
              {history.length !== 1 ? "s" : ""} answered
            </p>

          </div>

          {/* SCORE CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

            <ScoreCard
              title="Technical Knowledge"
              score={evaluation.technicalScore}
            />

            <ScoreCard
              title="Problem Solving"
              score={evaluation.problemSolvingScore}
            />

            <ScoreCard
              title="Communication"
              score={evaluation.communicationScore}
            />

          </div>

          {/* CONFIGURATION */}
          <div className="bg-white border border-[#F1D5E0] rounded-2xl p-6 md:p-7 mb-6">

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FFF7FA] text-[#670D2F] flex items-center justify-center">
                <FaChartLine />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Interview Configuration
                </h2>

                <p className="text-sm text-gray-400">
                  Your selected interview preferences
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              <Info
                label="Interview Type"
                value={interviewType}
              />

              <Info
                label="Question Format"
                value={questionType}
              />

              <Info
                label="Difficulty"
                value={difficulty}
              />

              <Info
                label="Experience"
                value={experienceLevel}
              />

              <Info
                label="Question Count"
                value={questionCount}
              />

              <Info
                label="Focus Areas"
                value={
                  focusAreas.length
                    ? focusAreas.join(", ")
                    : "General"
                }
              />

            </div>
          </div>

          {/* STRENGTHS */}
          <ResultSection
            title="Strengths"
            subtitle="What you did well"
            items={evaluation.strengths}
          />

          {/* WEAK AREAS */}
          <ResultSection
            title="Areas to Improve"
            subtitle="Where you can improve"
            items={evaluation.weakAreas}
          />

          {/* RECOMMENDATIONS */}
          <ResultSection
            title="Recommendations"
            subtitle="What to focus on next"
            items={evaluation.recommendations}
          />

          {/* OVERALL FEEDBACK */}
          <div className="bg-white border border-[#F1D5E0] rounded-2xl p-6 md:p-7 mt-6">

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#FFF7FA] text-[#A53860] flex items-center justify-center">
                <FaRobot />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Overall Feedback
                </h2>

                <p className="text-sm text-gray-400">
                  AI-generated interview assessment
                </p>
              </div>
            </div>

            <p className="text-gray-600 leading-relaxed">
              {evaluation.overallFeedback}
            </p>

          </div>

          {/* RESPONSES */}
          <div className="bg-white border border-[#F1D5E0] rounded-2xl p-6 md:p-7 mt-6">

            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Interview Responses
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                Review the answers you gave during the interview.
              </p>
            </div>

            <div className="space-y-4">

              {history.map((item, index) => (
                <div
                  key={index}
                  className="border border-[#F1D5E0] rounded-xl p-5 bg-[#FFFBFC]"
                >

                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-8 h-8 rounded-lg bg-[#670D2F] text-white flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>

                    <p className="font-semibold text-gray-900">
                      Question {index + 1}
                    </p>
                  </div>

                  <p className="text-gray-600 leading-relaxed">
                    {item.question}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#F1D5E0]">
                    <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Your Answer</p>
                    <p className="text-gray-700 mt-2 leading-relaxed whitespace-pre-wrap">{item.answer}</p>
                  </div>
                  {evaluation.questionFeedback?.[index] && (
                    <div className="mt-4 rounded-xl border border-[#F1D5E0] bg-white p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3"><p className="font-semibold text-[#670D2F]">AI feedback</p><span className="rounded-full bg-[#FCE5ED] px-3 py-1 text-sm font-bold text-[#670D2F]">{evaluation.questionFeedback[index].score ?? 0}/10</span></div>
                      <p className="text-sm text-gray-700 leading-relaxed">{evaluation.questionFeedback[index].feedback}</p>
                      {evaluation.questionFeedback[index].strengths?.length > 0 && <div><p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">What went well</p><ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">{evaluation.questionFeedback[index].strengths.map((entry, i) => <li key={i}>{entry}</li>)}</ul></div>}
                      {evaluation.questionFeedback[index].improvements?.length > 0 && <div><p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">Improve next time</p><ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">{evaluation.questionFeedback[index].improvements.map((entry, i) => <li key={i}>{entry}</li>)}</ul></div>}
                      {evaluation.questionFeedback[index].idealAnswer && <div><p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">Stronger answer approach</p><p className="text-sm text-gray-700 leading-relaxed">{evaluation.questionFeedback[index].idealAnswer}</p></div>}
                    </div>
                  )}

                </div>
              ))}

            </div>
          </div>

          {/* NEW INTERVIEW */}
          <button
            onClick={startNewInterview}
            className="w-full mt-6 bg-[#670D2F] hover:bg-[#3A0519] text-white py-4 rounded-2xl font-bold transition shadow-md"
          >
            Start New Interview
          </button>

        </div>
      </div>
    );
  }

  // ============================================================
  // INTERVIEW SCREEN
  // ============================================================

  if (question) {
    const progress = (questionNumber / Number(questionCount)) * 100;

    return (
      <div className="h-[100dvh] overflow-hidden bg-[#FFFBFC] text-gray-900">
        <div className="mx-auto flex h-full max-w-6xl flex-col px-4 py-3 sm:px-6 lg:px-8">
          <header className="flex shrink-0 items-center justify-between border-b border-[#F1D5E0] pb-3">
            <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#670D2F] transition hover:bg-[#FCE5ED]">
              <FaArrowLeft /> Exit Interview
            </button>
            <span className="rounded-full border border-[#F1D5E0] bg-white px-3 py-1.5 text-xs font-bold tracking-wide text-[#670D2F]">
              QUESTION {String(questionNumber).padStart(2, "0")} / {String(questionCount).padStart(2, "0")}
            </span>
          </header>

          <section className="shrink-0 py-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-600">Interview progress</span>
              <span className="font-bold tabular-nums text-[#670D2F]">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1D5E0]">
              <div className="h-full rounded-full bg-[#A53860] transition-all duration-500" style={{ width: `${Math.min(progress, 100)}%` }} />
            </div>
          </section>

          <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2">
            {[interviewType, questionType, activeDifficulty].map((item) => (
              <span key={item} className="rounded-full border border-[#F1D5E0] bg-[#FCE5ED] px-3 py-1.5 text-[11px] font-bold text-[#670D2F]">{item}</span>
            ))}
            <span className="ml-auto hidden text-[11px] text-gray-400 sm:inline">Take your time and choose your best answer.</span>
          </div>

          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-2xl border border-[#F1D5E0] bg-white shadow-sm">
            <div className="shrink-0 border-b border-[#FCE5ED] px-5 py-5 sm:px-7 sm:py-6">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#A53860]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FCE5ED]"><FaRobot /></span>
                Interview question
              </div>
              <h1 className="max-w-5xl text-xl font-bold leading-snug text-[#3A0519] sm:text-2xl lg:text-[28px]">{question}</h1>
            </div>

            <div className="flex-1 px-5 py-4 sm:px-7 sm:py-5">
              {lastAnswerFeedback && (
                <div className="mb-4 rounded-xl border border-[#F1D5E0] bg-[#FFF7FA] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-[#670D2F]">Previous answer feedback</p>
                    <span className="rounded-full bg-[#FCE5ED] px-3 py-1 text-xs font-bold text-[#670D2F]">{lastAnswerFeedback.score}/10</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700">{lastAnswerFeedback.feedback}</p>
                  {lastAnswerFeedback.improvements?.length > 0 && <p className="mt-2 text-xs text-gray-600"><strong>Focus next:</strong> {lastAnswerFeedback.improvements.join(" · ")}</p>}
                </div>
              )}
              {questionType === "MCQ" && (
                <div className="grid grid-cols-1 gap-2.5">
                  {options.length > 0 ? options.map((option, index) => (
                    <button key={index} type="button" disabled={loading} onClick={() => { setAnswer(option); setError(""); }} className={`group flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition sm:px-4 sm:py-3.5 ${answer === option ? "border-[#A53860] bg-[#FFF7FA] text-[#670D2F] ring-1 ring-[#EF88AD]" : "border-[#F1D5E0] bg-white text-gray-700 hover:border-[#A53860] hover:bg-[#FFFBFC]"}`}>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${answer === option ? "bg-[#670D2F] text-white" : "bg-[#F5F5F5] text-gray-600 group-hover:bg-[#FCE5ED] group-hover:text-[#670D2F]"}`}>{String.fromCharCode(65 + index)}</span>
                      <span className="pt-1 leading-relaxed">{option}</span>
                    </button>
                  )) : <p className="rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-4 text-sm text-gray-500">No MCQ options were returned.</p>}
                </div>
              )}

              {questionType !== "MCQ" && questionType !== "Coding" && (
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#670D2F]">Your answer</label>
                  <textarea value={answer} onChange={(e) => { setAnswer(e.target.value); setError(""); }} rows={7} placeholder="Structure your thoughts and type your answer here..." className="w-full resize-y rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-4 text-sm leading-relaxed text-gray-800 outline-none transition focus:border-[#A53860] focus:ring-2 focus:ring-[#FCE5ED]" />
                </div>
              )}

              {questionType === "Coding" && (
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#670D2F]">Code editor</label>
                  <textarea value={answer} onChange={(e) => { setAnswer(e.target.value); setError(""); }} rows={12} placeholder="// Write your code here..." spellCheck={false} className="w-full resize-y rounded-xl border border-gray-700 bg-[#1F2937] p-4 font-mono text-sm leading-relaxed text-green-300 outline-none focus:ring-2 focus:ring-[#A53860]" />
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-[#FCE5ED] bg-[#FFFBFC] px-5 py-3 sm:px-7">
              {error && <p role="alert" className="mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="hidden text-[11px] text-gray-400 sm:block">{questionType === "MCQ" ? "Select one option to continue." : "Review your answer before submitting."}</p>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  {history.length > 0 && questionNumber < Number(questionCount) && (
                    <button onClick={finishInterviewEarly} disabled={loading} className="rounded-xl border border-[#F1D5E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#670D2F] transition hover:bg-[#FCE5ED] disabled:opacity-50">
                      {loading ? "Preparing report..." : "Finish early"}
                    </button>
                  )}
                  <button onClick={submitAnswer} disabled={loading || !answer.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#670D2F] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A0519] disabled:cursor-not-allowed disabled:opacity-50">
                    {loading ? "Saving answer..." : questionNumber >= Number(questionCount) ? "Finish interview" : "Submit answer"} <FaChevronRight />
                  </button>
                </div>
              </div>
            </div>
          </main>
          <p className="shrink-0 pt-2 text-center text-[10px] text-gray-400">{draftSaving ? "Saving progress..." : draftNotice || "Your interview progress is saved automatically for up to 7 days."}</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // SETUP SCREEN
  // ============================================================

  const questionFormats =
    interviewType === "Coding"
      ? ["Coding"]
      : interviewType === "Behavioral" || interviewType === "System Design"
      ? ["Descriptive"]
      : ["Descriptive", "MCQ"];

  const applyPreset = (preset) => {
    setRole(preset.role);
    setInterviewType(preset.type);
    setQuestionType(preset.format);
    setDifficulty(preset.difficulty || "Medium");
    setExperienceLevel("Fresher");
    setQuestionCount(preset.count || 10);
    setFocusAreas(preset.focus);
    setError("");
  };

  const presets = [
    { title: "MERN Stack", subtitle: "React · Node · MongoDB", icon: <FaCode />, role: "MERN Stack Developer", type: "Technical", format: "Descriptive", focus: ["JavaScript", "React", "Node.js", "MongoDB"] },
    { title: "DSA & Coding", subtitle: "Algorithms · Problem solving", icon: <FaLayerGroup />, role: "Software Developer", type: "Coding", format: "Coding", focus: ["DSA"] },
    { title: "HR & Behavioural", subtitle: "Communication · Culture fit", icon: <FaGraduationCap />, role: "Software Engineer", type: "Behavioral", format: "Descriptive", focus: [] },
    { title: "System Design", subtitle: "Architecture · Scalability", icon: <FaChartLine />, role: "Software Engineer", type: "System Design", format: "Descriptive", focus: ["System Design"] },
  ];

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#FFFBFC] text-gray-900">
      <div className="mx-auto flex h-full max-w-7xl flex-col px-4 py-3 sm:px-6 lg:px-8">
        <header className="flex shrink-0 items-center justify-between border-b border-[#F1D5E0] pb-3">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#670D2F] transition hover:bg-[#FCE5ED]">
            <FaArrowLeft /> Back
          </button>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F1D5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#670D2F]">
            <span className="h-2 w-2 rounded-full bg-[#A53860]" /> AI-powered mock interview
          </span>
        </header>

        <div className="flex shrink-0 flex-wrap items-end justify-between gap-3 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A53860]">Practice · Improve · Succeed</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#3A0519] sm:text-3xl">Prepare for your <span className="text-[#A53860]">next interview.</span></h1>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">Build a focused session around your target role, skills and experience.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-[#670D2F]">
            <span className="rounded-full bg-[#FCE5ED] px-3 py-1.5"><FaCheck className="mr-1 inline" /> Role-specific questions</span>
            <span className="rounded-full bg-[#FCE5ED] px-3 py-1.5"><FaChartLine className="mr-1 inline" /> Detailed AI feedback</span>
          </div>
        </div>

        {savedDrafts.length > 0 && (
          <section className="mb-3 shrink-0 rounded-xl border border-[#F1D5E0] bg-white p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#670D2F]">Continue a saved interview</h2>
              <span className="text-[10px] text-gray-400">Saved for up to 7 days</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {savedDrafts.map((draft) => (
                <button key={draft.id} type="button" onClick={() => resumeDraft(draft.id)} disabled={loading} className="rounded-lg border border-[#F1D5E0] bg-[#FFF7FA] px-3 py-2 text-left text-xs text-[#670D2F] hover:border-[#A53860] disabled:opacity-50">
                  <span className="block font-bold">{draft.role}</span>
                  <span className="mt-1 block text-[10px] text-gray-500">{draft.questionNumber}/{draft.questionCount} questions · {draft.interviewType}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        <section className="mb-3 shrink-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#670D2F]">Quick-start templates</h2>
            <span className="text-[11px] text-gray-400">Select one to prefill your setup</span>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {presets.map((preset) => (
              <button key={preset.title} type="button" onClick={() => applyPreset(preset)} className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#F1D5E0] bg-white px-3 py-2.5 text-left transition hover:border-[#A53860] hover:bg-[#FFF7FA]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FCE5ED] text-[#A53860]">{preset.icon}</span>
                <span className="min-w-0"><span className="block truncate text-xs font-bold text-[#3A0519] group-hover:text-[#670D2F]">{preset.title}</span><span className="mt-0.5 block truncate text-[10px] text-gray-500">{preset.subtitle}</span></span>
              </button>
            ))}
          </div>
        </section>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-[minmax(0,1fr)_290px]">
          <main className="min-h-0 overflow-y-auto rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center gap-3 border-b border-[#FCE5ED] pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCE5ED] text-[#A53860]"><FaBriefcase /></span>
              <div><h2 className="text-base font-bold text-[#3A0519]">Configure your interview</h2><p className="text-[11px] text-gray-500">Required: target role · Everything else is optional</p></div>
            </div>

            <section>
              <SectionLabel icon={<FaBriefcase />} title="01 · Role & candidate context" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputField icon={<FaBriefcase />} label="Target Role" value={role} onChange={(e) => { setRole(e.target.value); setError(""); }} placeholder="e.g. MERN Stack Developer" />
                <InputField icon={<FaBuilding />} label="Target Company" optional value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Amazon" />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-800">Job Description <span className="text-[10px] font-normal text-gray-400">Optional</span></label>
                  <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value.slice(0, 10000))} maxLength={10000} rows={3} placeholder="Paste the job description for tailored questions..." className="w-full resize-none rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] px-3 py-2.5 text-xs leading-5 outline-none transition focus:border-[#A53860] focus:ring-2 focus:ring-[#FCE5ED]" />
                  <p className="mt-1 text-right text-[10px] text-gray-400">{jobDescription.length.toLocaleString()}/10,000</p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-800">Resume / Project Context <span className="text-[10px] font-normal text-gray-400">Optional</span></label>
                  <textarea value={candidateContext} onChange={(e) => setCandidateContext(e.target.value.slice(0, 8000))} maxLength={8000} rows={3} placeholder="Add skills, projects or a short resume summary..." className="w-full resize-none rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] px-3 py-2.5 text-xs leading-5 outline-none transition focus:border-[#A53860] focus:ring-2 focus:ring-[#FCE5ED]" />
                  <p className="mt-1 text-right text-[10px] text-gray-400">{candidateContext.length.toLocaleString()}/8,000</p>
                </div>
              </div>
              <p className="mt-1 text-[10px] text-gray-400">Your context personalizes questions and is not stored in the saved interview session.</p>
            </section>

            <section className="mt-4 border-t border-[#FCE5ED] pt-3">
              <SectionLabel icon={<FaListAlt />} title="02 · Interview preferences" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <SelectField icon={<FaCode />} label="Interview Type" value={interviewType} onChange={(e) => { const next = e.target.value; setInterviewType(next); setQuestionType(next === "Coding" ? "Coding" : "Descriptive"); }} options={["Technical", "Coding", "Behavioral", "System Design"]} />
                <SelectField icon={<FaListAlt />} label="Question Format" value={questionType} onChange={(e) => setQuestionType(e.target.value)} options={questionFormats} />
                <SelectField icon={<FaChartLine />} label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} options={["Easy", "Medium", "Hard"]} />
                <SelectField icon={<FaGraduationCap />} label="Experience Level" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} options={["Fresher", "0–2 Years", "2–5 Years", "5+ Years"]} />
                <SelectField icon={<FaLayerGroup />} label="Number of Questions" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} options={[5, 10, 15]} formatOption={(value) => `${value} Questions`} />
              </div>
            </section>

            <section className="mt-4 border-t border-[#FCE5ED] pt-3">
              <SectionLabel icon={<FaLayerGroup />} title="03 · Focus areas" />
              <p className="mb-2 text-[11px] text-gray-500">Choose skills to emphasize, or leave blank for general coverage.</p>
              <div className="flex flex-wrap gap-2">
                {availableFocusAreas.map((area) => {
                  const selected = focusAreas.includes(area);
                  return <button key={area} type="button" onClick={() => toggleFocusArea(area)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${selected ? "border-[#EF88AD] bg-[#FCE5ED] text-[#670D2F]" : "border-[#F1D5E0] bg-white text-gray-600 hover:border-[#A53860]"}`}>
                    {selected && <FaCheck className="text-[9px]" />}{area}
                  </button>;
                })}
              </div>
            </section>

            {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#FCE5ED] pt-3">
              <p className="text-[10px] text-gray-400">You'll receive a final score and feedback on each answer.</p>
              <button onClick={startInterview} disabled={loading || !role.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#670D2F] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A0519] disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? "Generating first question..." : <><FaRobot /> Start AI Mock Interview <FaChevronRight /></>}
              </button>
            </div>
          </main>

          <aside className="hidden min-h-0 flex-col gap-3 overflow-y-auto lg:flex">
            <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCE5ED] text-[#A53860]"><FaChartLine /></span><div><h3 className="text-sm font-bold text-[#3A0519]">Session summary</h3><p className="text-[10px] text-gray-400">Live configuration</p></div></div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-2"><span className="text-gray-500">Target role</span><span className="max-w-[150px] truncate text-right font-semibold text-gray-900">{role.trim() || "Not set"}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Company</span><span className="max-w-[150px] truncate text-right font-semibold text-gray-900">{company.trim() || "Any company"}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Interview type</span><span className="font-semibold text-gray-900">{interviewType}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Format</span><span className="font-semibold text-gray-900">{questionType}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Difficulty</span><span className="font-semibold text-gray-900">{difficulty}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Experience</span><span className="font-semibold text-gray-900">{experienceLevel}</span></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Questions</span><span className="font-semibold text-gray-900">{questionCount}</span></div>
              </div>
              <div className="mt-3 border-t border-[#FCE5ED] pt-3"><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">Focus areas</p><div className="flex flex-wrap gap-1.5">{focusAreas.length ? focusAreas.map((area) => <span key={area} className="rounded-full border border-[#F1D5E0] bg-[#FFF7FA] px-2 py-1 text-[10px] font-medium text-[#670D2F]">{area}</span>) : <span className="text-[10px] text-gray-400">General coverage</span>}</div></div>
              <div className="mt-3 flex items-center justify-between border-t border-[#FCE5ED] pt-3 text-[10px]"><span className="text-gray-500">Job description</span><span className={jobDescription.trim() ? "font-semibold text-[#670D2F]" : "text-gray-400"}>{jobDescription.trim() ? "Added" : "Not added"}</span></div>
              <div className="mt-2 flex items-center justify-between text-[10px]"><span className="text-gray-500">Resume context</span><span className={candidateContext.trim() ? "font-semibold text-[#670D2F]" : "text-gray-400"}>{candidateContext.trim() ? "Added" : "Not added"}</span></div>
            </div>
            <div className="rounded-2xl border border-[#F1D5E0] bg-[#FFF7FA] p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold text-[#670D2F]"><FaRobot /> What you'll get</h3>
              <ul className="mt-2 space-y-2 text-[11px] text-gray-600"><li className="flex gap-2"><FaCheck className="mt-0.5 shrink-0 text-[#A53860]" /> Questions tailored to your role</li><li className="flex gap-2"><FaCheck className="mt-0.5 shrink-0 text-[#A53860]" /> Overall score and skill breakdown</li><li className="flex gap-2"><FaCheck className="mt-0.5 shrink-0 text-[#A53860]" /> Feedback for every answer</li></ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// INPUT FIELD
// ============================================================

function InputField({
  icon,
  label,
  optional,
  value,
  onChange,
  placeholder,
}) {
  return (
    <div>

      <label className="flex items-center gap-2 font-semibold text-gray-900 mb-2">

        <span className="text-[#A53860]">
          {icon}
        </span>

        {label}

        {optional && (
          <span className="text-gray-400 text-xs font-normal">
            Optional
          </span>
        )}

      </label>

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-[#F1D5E0] rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#A53860] focus:border-[#A53860] transition"
      />

    </div>
  );
}

// ============================================================
// SELECT FIELD
// ============================================================

function SelectField({
  icon,
  label,
  value,
  onChange,
  options,
  formatOption,
}) {
  return (
    <div>

      <label className="flex items-center gap-2 font-semibold text-gray-900 mb-2">

        <span className="text-[#A53860]">
          {icon}
        </span>

        {label}

      </label>

      <select
        value={value}
        onChange={onChange}
        className="w-full border border-[#F1D5E0] rounded-xl px-4 py-3.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#A53860] focus:border-[#A53860] transition"
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {formatOption
              ? formatOption(option)
              : option}
          </option>
        ))}
      </select>

    </div>
  );
}

// ============================================================
// SECTION LABEL
// ============================================================

function SectionLabel({
  icon,
  title,
}) {
  return (
    <div className="flex items-center gap-2 mb-3">

      <span className="text-[#A53860]">
        {icon}
      </span>

      <label className="font-semibold text-gray-900">
        {title}
      </label>

    </div>
  );
}

// ============================================================
// PRACTICE CARD
// ============================================================

function PracticeCard({
  icon,
  title,
  description,
}) {
  return (
    <div className="bg-white border border-[#FCE5ED] rounded-2xl p-6 hover:shadow-md transition">

      <div className="w-11 h-11 rounded-xl bg-[#FFF7FA] text-[#670D2F] flex items-center justify-center">
        {icon}
      </div>

      <h3 className="font-bold text-lg mt-4">
        {title}
      </h3>

      <p className="text-gray-500 text-sm mt-2 leading-relaxed">
        {description}
      </p>

    </div>
  );
}

// ============================================================
// RESULT SECTION
// ============================================================

function ResultSection({ title, subtitle, items }) {
  return (
    <section className="mt-6 rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] sm:p-7">
      <div className="mb-5">
        <h2 className="text-lg font-extrabold text-[#3A0519] sm:text-xl">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      </div>
      {items?.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-3 rounded-xl border border-[#F7E8EE] bg-[#FFFBFC] p-4 text-sm leading-relaxed text-gray-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FCE5ED] text-[11px] font-bold text-[#670D2F]">{index + 1}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-[#FFF7FA] px-4 py-5 text-sm text-gray-500">No specific points were returned for this section. Use the overall feedback and answer review for additional context.</p>
      )}
    </section>
  );
}

// ============================================================
// SCORE CARD
// ============================================================

function ScoreCard({ title, score }) {
  const numericScore = Math.min(10, Math.max(0, Number(score) || 0));
  return (
    <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)]">
      <p className="text-sm font-semibold text-gray-600">{title}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-black tabular-nums text-[#A53860]">{score ?? "—"}<span className="text-base font-semibold text-gray-400">/10</span></p>
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{numericScore >= 8 ? "Strong" : numericScore >= 6 ? "Developing" : "Needs practice"}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#FCE5ED]" role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={10} aria-valuenow={numericScore}>
        <div className="h-full rounded-full bg-[#A53860] transition-[width] duration-500" style={{ width: `${numericScore * 10}%` }} />
      </div>
    </section>
  );
}

// ============================================================
// INFO
// ============================================================

function Info({
  label,
  value,
}) {
  return (
    <div className="bg-[#FFFBFC] border border-[#FCE5ED] rounded-xl p-4">

      <p className="text-xs uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="font-semibold text-gray-800 mt-1">
        {value}
      </p>

    </div>
  );
}

export default MockInterview;