import { useState } from 'react';
import { ArrowRight, Zap, Trophy } from 'lucide-react';
import { easyQuestions } from '../data/questions/easyQuestions';

function draw() {
  const pool = [...new Map(easyQuestions.map((q) => [q.text, q])).values()];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5);
}

export default function QuickPlay() {
  const [round, setRound] = useState(draw);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('buzz.best')) || 0;
    } catch {
      return 0;
    }
  });
  const q = round[step];
  function choose(i: number) {
    if (answer !== null) return;
    setAnswer(i);
    const next = score + Number(i === q.correctAnswer);
    setScore(next);
    if (step === round.length - 1 && next > best) {
      setBest(next);
      try {
        localStorage.setItem('buzz.best', String(next));
      } catch {}
    }
  }
  if (!q)
    return (
      <section className="quizbox text-center" aria-live="polite">
        <Trophy className="mx-auto text-amber-600" size={64} />
        <h2>
          {score} / {round.length} correct
        </h2>
        <p>
          Personal best on this device · {best}/{round.length}
        </p>
        <button
          className="advance"
          onClick={() => {
            setRound(draw());
            setStep(0);
            setScore(0);
          }}
        >
          Play again <ArrowRight />
        </button>
      </section>
    );
  return (
    <section className="quizbox">
      <div className="flex items-center justify-between font-bold text-sm">
        <span className="flex items-center gap-1">
          <Zap size={18} /> {step + 1} / {round.length}
        </span>
        <span>Score · {score}</span>
      </div>
      <div className="meter">
        <div
          style={{
            transform:
              'scaleX(' + (step + Number(answer !== null)) / round.length + ')',
          }}
        />
      </div>
      <article key={step}>
        <small>{q.topic.toUpperCase()}</small>
        <h2 aria-live="polite">{q.text}</h2>
        {q.options.map((opt, i) => (
          <button
            className="pick"
            data-result={
              answer === null
                ? ''
                : i === q.correctAnswer
                  ? 'yes'
                  : answer === i
                    ? 'no'
                    : ''
            }
            key={i}
            disabled={answer !== null}
            onClick={() => choose(i)}
          >
            <b>{String.fromCharCode(65 + i)}</b>
            {opt}
          </button>
        ))}
      </article>
      <div aria-live="polite">
        {answer !== null && (
          <>
            <p className="mt-4">
              <strong>
                {answer === q.correctAnswer
                  ? 'Correct!'
                  : 'Answer: ' + q.options[q.correctAnswer] + '.'}
              </strong>{' '}
              {q.explanation}
            </p>
            <button
              className="advance"
              onClick={() => {
                setAnswer(null);
                setStep(step + 1);
              }}
            >
              {step === round.length - 1 ? 'See results' : 'Next question'}{' '}
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
