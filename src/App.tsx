import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Mode = "work" | "shortBreak" | "longBreak";

const DURATIONS: Record<Mode, number> = {
  work: 25 * 60 * 1000,
  shortBreak: 5 * 60 * 1000,
  longBreak: 15 * 60 * 1000,
};

const MODE_LABELS: Record<Mode, string> = {
  work: "工作",
  shortBreak: "短休息",
  longBreak: "长休息",
};

const LONG_BREAK_INTERVAL = 4;

function getNextMode(mode: Mode, completedWorkSessions: number): Mode {
  if (mode !== "work") {
    return "work";
  }

  const nextCompletedWorkSessions = completedWorkSessions + 1;
  return nextCompletedWorkSessions % LONG_BREAK_INTERVAL === 0
    ? "longBreak"
    : "shortBreak";
}

function formatTime(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function App() {
  const [mode, setMode] = useState<Mode>("work");
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(DURATIONS.work);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [completedWorkSessions, setCompletedWorkSessions] = useState(0);
  const [now, setNow] = useState(Date.now());

  const displayedRemainingMs = useMemo(() => {
    if (!isRunning || endsAt === null) {
      return remainingMs;
    }

    return Math.max(0, endsAt - now);
  }, [endsAt, isRunning, now, remainingMs]);

  const nextMode = useMemo(
    () => getNextMode(mode, completedWorkSessions),
    [completedWorkSessions, mode],
  );

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || endsAt === null || Date.now() < endsAt) {
      return;
    }

    const nextCompletedWorkSessions =
      mode === "work" ? completedWorkSessions + 1 : completedWorkSessions;
    const next = getNextMode(mode, completedWorkSessions);

    setMode(next);
    setCompletedWorkSessions(nextCompletedWorkSessions);
    setRemainingMs(DURATIONS[next]);
    setEndsAt(Date.now() + DURATIONS[next]);
  }, [completedWorkSessions, endsAt, isRunning, mode]);

  function handlePrimaryAction() {
    if (isRunning) {
      setRemainingMs(displayedRemainingMs);
      setEndsAt(null);
      setIsRunning(false);
      return;
    }

    setEndsAt(Date.now() + remainingMs);
    setIsRunning(true);
  }

  function handleReset() {
    setIsRunning(false);
    setEndsAt(null);
    setRemainingMs(DURATIONS[mode]);
  }

  function handleModeSelect(selectedMode: Mode) {
    setMode(selectedMode);
    setIsRunning(false);
    setEndsAt(null);
    setRemainingMs(DURATIONS[selectedMode]);
  }

  return (
    <main className="app-shell">
      <section className="timer-card" aria-label="番茄钟">
        <p className="eyebrow">专注节奏</p>
        <h1>番茄钟</h1>

        <div className="mode-tabs" aria-label="选择阶段">
          {(Object.keys(MODE_LABELS) as Mode[]).map((item) => (
            <button
              className={item === mode ? "mode-tab active" : "mode-tab"}
              key={item}
              onClick={() => handleModeSelect(item)}
              type="button"
            >
              {MODE_LABELS[item]}
            </button>
          ))}
        </div>

        <div className="timer-display" aria-live="polite">
          <span>{formatTime(displayedRemainingMs)}</span>
        </div>

        <div className="status-grid">
          <div>
            <span>当前阶段</span>
            <strong>{MODE_LABELS[mode]}</strong>
          </div>
          <div>
            <span>下一个阶段</span>
            <strong>{MODE_LABELS[nextMode]}</strong>
          </div>
          <div>
            <span>已完成工作</span>
            <strong>{completedWorkSessions} 轮</strong>
          </div>
        </div>

        <div className="actions">
          <button className="primary-button" onClick={handlePrimaryAction} type="button">
            {isRunning ? "暂停" : "开始"}
          </button>
          <button className="secondary-button" onClick={handleReset} type="button">
            重置
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
