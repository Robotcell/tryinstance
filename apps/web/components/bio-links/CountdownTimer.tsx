'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  endDate: string | Date;
  onExpire?: () => void;
  className?: string;
  prefix?: string;
}

export function useCountdown(targetDate: string | Date | undefined | null) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

  useEffect(() => {
    if (!targetDate) return;

    const calculate = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const distance = target - now;

      if (isNaN(distance) || distance <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

export function CountdownTimer({
  endDate,
  className = '',
  prefix = 'Ends in',
}: CountdownTimerProps) {
  const { days, hours, minutes, seconds, isExpired } = useCountdown(endDate);

  if (isExpired) {
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold tracking-wide text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full ${className}`}>
        Offer Expired
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-medium tracking-wide text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 ${className}`}>
      <Clock className="w-2.5 h-2.5 animate-pulse text-amber-500" />
      <span>
        {prefix}{' '}
        {days > 0 ? `${days}d ` : ''}
        {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </span>
    </span>
  );
}
