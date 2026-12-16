/* ============================================================================
   quiz.js - External Interactive Quiz Logic for IT 3203 Final Project
   Author: Myles Fears | Kennesaw State University
   Features:
     - 10-minute (600-second) countdown timer with 1-minute warning & auto-submit
     - Case-insensitive / whitespace-trimmed grading for fill-in-the-blank items
     - Single-choice radio button & multi-select checkbox array comparison
     - Accessible ARIA live results banner (Pass >= 70% / Fail < 70%)
     - Per-question feedback badges and full quiz reset workflow
   ============================================================================ */

// Total allowed quiz duration in seconds (10 minutes)
const TOTAL_TIME_SECONDS = 600;
let timeRemaining = TOTAL_TIME_SECONDS;
let timerInterval = null;
let isSubmitted = false;

// Cache primary DOM references once script loads (via defer attribute)
const timerDisplay = document.getElementById('timer-display');
const quizForm = document.getElementById('http-quiz-form');
const resetBtn = document.getElementById('reset-btn');
const submitBtn = document.getElementById('submit-btn');

/**
 * Formats an integer number of seconds into MM:SS string notation.
 * @param {number} seconds - Remaining or elapsed seconds.
 * @returns {string} Formatted MM:SS string.
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Starts or restarts the 10-minute countdown timer.
 * Highlights the timer in warning yellow under 60 seconds and auto-grades at 00:00.
 */
function startTimer() {
    clearInterval(timerInterval);
    timeRemaining = TOTAL_TIME_SECONDS;
    timerDisplay.textContent = `Time Remaining: ${formatTime(timeRemaining)}`;
    timerDisplay.style.color = '#ffffff';

    timerInterval = setInterval(() => {
        timeRemaining--;
        timerDisplay.textContent = `Time Remaining: ${formatTime(timeRemaining)}`;

        // Visual warning when 1 minute or less remains
        if (timeRemaining <= 60) {
            timerDisplay.style.color = '#f1c40f';
        }

        // Automatically submit and grade if timer expires
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            if (!isSubmitted) {
                gradeQuiz(true);
            }
        }
    }, 1000);
}

/**
 * Compares two string arrays for exact membership equality regardless of selection order.
 * @param {string[]} arr1 - User-selected checkbox values.
 * @param {string[]} arr2 - Expected correct checkbox values.
 * @returns {boolean} True if both arrays contain the exact same elements.
 */
function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return sorted1.every((val, index) => val === sorted2[index]);
}

/**
 * Displays per-question color-coded pass/fail feedback and the correct answer.
 * @param {string} qId - Question identifier (e.g., 'q1').
 * @param {boolean} isCorrect - Whether the user answered correctly.
 * @param {string} correctAnswerText - Human-readable correct answer explanation.
 */
function showFeedback(qId, isCorrect, correctAnswerText) {
    const fbBox = document.getElementById(`fb-${qId}`);
    fbBox.style.display = 'block';
    fbBox.className = 'feedback-box ' + (isCorrect ? 'feedback-correct' : 'feedback-incorrect');
    fbBox.textContent = isCorrect
        ? `✔ Correct! (1/1 pt) — Answer: ${correctAnswerText}`
        : `✘ Incorrect (0/1 pt) — Correct Answer: ${correctAnswerText}`;
}

/**
 * Evaluates all 10 quiz questions, computes percentage and elapsed time,
 * renders the summary banner, and reveals individual question feedback.
 * @param {boolean} autoSubmitted - True if triggered automatically when time expired.
 */
function gradeQuiz(autoSubmitted = false) {
    if (isSubmitted) return;
    isSubmitted = true;
    clearInterval(timerInterval);

    // Lock submit button after grading to prevent duplicate submissions
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.6';

    let score = 0;
    const totalQuestions = 10;

    // Question 1: Fill-in-the-blank (case-insensitive)
    const q1Ans = document.getElementById('q1').value.trim().toLowerCase();
    const q1Correct = (q1Ans === 'hypertext transfer protocol');
    if (q1Correct) score++;
    showFeedback('q1', q1Correct, 'Hypertext Transfer Protocol');

    // Question 2: Fill-in-the-blank (accepts acronym or full name)
    const q2Ans = document.getElementById('q2').value.trim().toUpperCase();
    const q2Correct = (q2Ans === 'QUIC' || q2Ans === 'QUICK UDP INTERNET CONNECTIONS');
    if (q2Correct) score++;
    showFeedback('q2', q2Correct, 'QUIC');

    // Question 3: Single-choice radio
    const q3Selected = document.querySelector('input[name="q3"]:checked');
    const q3Correct = Boolean(q3Selected && q3Selected.value === '404');
    if (q3Correct) score++;
    showFeedback('q3', q3Correct, '404 Not Found');

    // Question 4: Single-choice radio
    const q4Selected = document.querySelector('input[name="q4"]:checked');
    const q4Correct = Boolean(q4Selected && q4Selected.value === 'HPACK');
    if (q4Correct) score++;
    showFeedback('q4', q4Correct, 'HPACK');

    // Question 5: Single-choice radio
    const q5Selected = document.querySelector('input[name="q5"]:checked');
    const q5Correct = Boolean(q5Selected && q5Selected.value === 'POST');
    if (q5Correct) score++;
    showFeedback('q5', q5Correct, 'POST');

    // Question 6: Multi-selection checkboxes
    const q6Checked = Array.from(document.querySelectorAll('input[name="q6"]:checked')).map(el => el.value);
    const q6Correct = arraysEqual(q6Checked, ['migration', 'hol', 'zerortt']);
    if (q6Correct) score++;
    showFeedback('q6', q6Correct, 'Connection migration, Elimination of TCP HoL blocking, and Faster 1-RTT/0-RTT handshakes');

    // Question 7: Multi-selection checkboxes
    const q7Checked = Array.from(document.querySelectorAll('input[name="q7"]:checked')).map(el => el.value);
    const q7Correct = arraysEqual(q7Checked, ['binary', 'multiplexing', 'prioritization']);
    if (q7Correct) score++;
    showFeedback('q7', q7Correct, 'Binary framing layer, Request/response multiplexing, and Stream prioritization');

    // Question 8: Single-choice radio
    const q8Selected = document.querySelector('input[name="q8"]:checked');
    const q8Correct = Boolean(q8Selected && q8Selected.value === 'cid');
    if (q8Correct) score++;
    showFeedback('q8', q8Correct, 'By using a unique 64-bit Connection ID independent of IP/Port');

    // Question 9: Single-choice radio
    const q9Selected = document.querySelector('input[name="q9"]:checked');
    const q9Correct = Boolean(q9Selected && q9Selected.value === 'CORS');
    if (q9Correct) score++;
    showFeedback('q9', q9Correct, 'CORS (Cross-Origin Resource Sharing)');

    // Question 10: Single-choice radio
    const q10Selected = document.querySelector('input[name="q10"]:checked');
    const q10Correct = Boolean(q10Selected && q10Selected.value === 'TLS13');
    if (q10Correct) score++;
    showFeedback('q10', q10Correct, 'TLS 1.3');

    // Calculate elapsed time and pass/fail threshold (70%)
    const timeSpentSeconds = TOTAL_TIME_SECONDS - timeRemaining;
    const percentage = Math.round((score / totalQuestions) * 100);
    const passed = percentage >= 70;

    // Update and reveal the overall results banner
    const summaryBox = document.getElementById('results-summary');
    const statusHeading = document.getElementById('overall-status');
    const scoreText = document.getElementById('total-score-text');
    const timeText = document.getElementById('time-spent-text');

    summaryBox.style.display = 'block';
    summaryBox.className = passed ? 'pass-banner' : 'fail-banner';

    statusHeading.textContent = passed
        ? `Result: PASSED! ${autoSubmitted ? '(Time Expired)' : ''}`
        : `Result: FAILED (70% required to pass) ${autoSubmitted ? '(Time Expired)' : ''}`;

    scoreText.innerHTML = `<strong>Total Score:</strong> ${score} / ${totalQuestions} (${percentage}%)`;
    timeText.innerHTML = `<strong>Time Spent:</strong> ${formatTime(timeSpentSeconds)}`;

    summaryBox.scrollIntoView({ behavior: 'smooth' });
}

// Handle manual quiz submission
if (quizForm) {
    quizForm.addEventListener('submit', function (event) {
        event.preventDefault();
        gradeQuiz(false);
    });
}

// Handle Retake / Reset button click
if (resetBtn) {
    resetBtn.addEventListener('click', function () {
        isSubmitted = false;
        quizForm.reset();
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';

        document.getElementById('results-summary').style.display = 'none';
        const feedbackBoxes = document.querySelectorAll('.feedback-box');
        feedbackBoxes.forEach(box => {
            box.style.display = 'none';
            box.textContent = '';
        });

        startTimer();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Initialize timer once the DOM is ready
window.addEventListener('DOMContentLoaded', startTimer);
