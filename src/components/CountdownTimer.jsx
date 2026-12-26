import React, { useEffect, useState } from 'react';

// Target: 30.12.2026 09:50 local time
const EXAM_TARGET = new Date(2026, 11, 30, 9, 50, 0).getTime();

function getTimeLeft() {
  const diff = EXAM_TARGET - Date.now();
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { expired: false, days, hours, minutes, seconds };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export default function CountdownTimer() {
  const [time, setTime] = useState(getTimeLeft);

  useEffect(() => {
    const id = setInterval(() => {
      setTime(getTimeLeft());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="exam-timer-card" aria-label="Таймер до экзамена">
      <div className="exam-timer-top">
        <span className="exam-timer-label">
          <span className="pulse-dot" aria-hidden="true" />
          ДО ЭКЗАМЕНА
        </span>
        <span className="exam-timer-date">30.12.2026 · 09:50</span>
      </div>

      {time.expired ? (
        <div className="exam-timer-expired">Экзамен начался! Удачи!</div>
      ) : (
        <div className="exam-timer-grid">
          <div className="timer-cell">
            <span className="timer-value">{pad2(time.days)}</span>
            <span className="timer-unit">дн</span>
          </div>
          <span className="timer-sep">:</span>
          <div className="timer-cell">
            <span className="timer-value">{pad2(time.hours)}</span>
            <span className="timer-unit">час</span>
          </div>
          <span className="timer-sep">:</span>
          <div className="timer-cell">
            <span className="timer-value">{pad2(time.minutes)}</span>
            <span className="timer-unit">мин</span>
          </div>
          <span className="timer-sep">:</span>
          <div className="timer-cell">
            <span className="timer-value timer-value--accent">{pad2(time.seconds)}</span>
            <span className="timer-unit">сек</span>
          </div>
        </div>
      )}
    </section>
  );
}
