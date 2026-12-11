import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getForecast, getPayo } from '../api';
import { useAdlaw } from '../context/AdlawContext';

const DAY_KEYS_BY_INDEX = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function getTodayDayKey(date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime())
    ? date
    : new Date();
  return DAY_KEYS_BY_INDEX[safeDate.getDay()] ?? 'mon';
}

function toMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function findRainChanceForTime(forecastData, timeStr, fallbackHourly = []) {
  const mins = toMinutes(timeStr);
  if (mins === null) return null;

  const targetHour = Math.floor(mins / 60);
  const hourlyList = Array.isArray(forecastData)
    ? forecastData
    : Array.isArray(forecastData?.hourly)
      ? forecastData.hourly
      : Array.isArray(fallbackHourly)
        ? fallbackHourly
        : [];

  if (hourlyList.length === 0) return null;

  const exactMatch = hourlyList.find((slot) => Number(slot.hour) === targetHour);
  const chosen =
    exactMatch ||
    hourlyList.reduce((best, slot) => {
      const slotHour = Number(slot.hour);
      if (Number.isNaN(slotHour)) return best;
      if (!best) return slot;
      return Math.abs(slotHour - targetHour) < Math.abs(Number(best.hour) - targetHour)
        ? slot
        : best;
    }, null);

  const prob = chosen?.rainProb ?? chosen?.rain_prob ?? chosen?.precipProb;
  return typeof prob === 'number' ? `${prob}%` : null;
}

export default function AlisUwi() {
  const { activeCity, now, planner, preferences } = useAdlaw();
  const cityId = activeCity?.id || 'manila-metro-manila';
  const lang = preferences?.language || 'en';
  const todayKey = getTodayDayKey(now);
  const todayPlan = planner?.days?.[todayKey];

  const initialLeave =
    todayPlan?.alisTime || preferences?.defaultAlisTime || '08:00';
  const initialReturn =
    todayPlan?.uwiTime || preferences?.defaultUwiTime || '17:00';

  const [leaveTime, setLeaveTime] = useState(initialLeave);
  const [returnTime, setReturnTime] = useState(initialReturn);
  const [forecastData, setForecastData] = useState(null);
  const [payoData, setPayoData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync when today's planner times change, while letting local edits override
  const lastSyncedPlannerRef = useRef({
    dayKey: todayKey,
    alisTime: todayPlan?.alisTime,
    uwiTime: todayPlan?.uwiTime,
  });

  useEffect(() => {
    const prev = lastSyncedPlannerRef.current;
    const dayOrPlanChanged =
      prev.dayKey !== todayKey ||
      prev.alisTime !== todayPlan?.alisTime ||
      prev.uwiTime !== todayPlan?.uwiTime;

    if (dayOrPlanChanged) {
      lastSyncedPlannerRef.current = {
        dayKey: todayKey,
        alisTime: todayPlan?.alisTime,
        uwiTime: todayPlan?.uwiTime,
      };
      if (todayPlan?.alisTime) setLeaveTime(todayPlan.alisTime);
      if (todayPlan?.uwiTime) setReturnTime(todayPlan.uwiTime);
    }
  }, [todayKey, todayPlan?.alisTime, todayPlan?.uwiTime]);

  useEffect(() => {
    let cancelled = false;

    getForecast(cityId)
      .then((data) => {
        if (!cancelled) {
          setForecastData(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setForecastData(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cityId]);

  useEffect(() => {
    const leaveMins = toMinutes(leaveTime);
    const returnMins = toMinutes(returnTime);

    if (leaveMins === null || returnMins === null) {
      setErrorMsg('Please select valid leave and return times for today.');
      setPayoData(null);
      setLoading(false);
      return;
    }

    if (returnMins < leaveMins) {
      setErrorMsg(
        'Your Uwi (return) time is earlier than your Alis (leave) time. Pick a later time today so we can check your rain chances.'
      );
      setPayoData(null);
      setLoading(false);
      return;
    }

    setErrorMsg('');
    let cancelled = false;
    setLoading(true);

    getPayo({
      city: cityId,
      leave: leaveTime,
      return: returnTime,
      lang,
    })
      .then((res) => {
        if (!cancelled) {
          setPayoData(res);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Could not load Alis-Uwi advice right now. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cityId, leaveTime, returnTime, lang]);

  const alisRainChance = useMemo(
    () =>
      findRainChanceForTime(forecastData, leaveTime, activeCity?.hourly) ?? '--',
    [forecastData, leaveTime, activeCity?.hourly]
  );

  const uwiRainChance = useMemo(
    () =>
      findRainChanceForTime(forecastData, returnTime, activeCity?.hourly) ?? '--',
    [forecastData, returnTime, activeCity?.hourly]
  );

  return (
    <div className="component-card">
      <h3>Alis-Uwi</h3>

      <div>
        <label htmlFor="alis-time">Alis (Leave)</label>
        <input
          id="alis-time"
          type="time"
          value={leaveTime}
          onChange={(e) => setLeaveTime(e.target.value)}
        />

        <label htmlFor="uwi-time">Uwi (Return)</label>
        <input
          id="uwi-time"
          type="time"
          value={returnTime}
          onChange={(e) => setReturnTime(e.target.value)}
        />
      </div>

      {errorMsg ? (
        <p role="status">{errorMsg}</p>
      ) : loading ? (
        <p>Checking rain chances...</p>
      ) : (
        <div>
          <div>
            <span>Alis</span>
            <strong>{alisRainChance}</strong>
          </div>
          <div>
            <span>Uwi</span>
            <strong>{uwiRainChance}</strong>
          </div>
          <p>
            {payoData?.payo ??
              payoData?.message ??
              'Select your Alis and Uwi times for today.'}
          </p>
        </div>
      )}
    </div>
  );
}