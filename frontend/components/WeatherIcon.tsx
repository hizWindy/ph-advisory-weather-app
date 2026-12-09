import React from 'react';
import {
  BoltIcon,
  CloudIcon,
  MoonIcon,
  SunIcon,
} from '@heroicons/react/24/outline';
import { WeatherCondition } from '../types/adlaw';

interface WeatherIconProps {
  condition: WeatherCondition;
  isNight?: boolean;
  size?: number;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  condition,
  isNight = false,
  size = 24,
  className = '',
}) => {
  const style = { width: size, height: size };

  if (condition === 'thunderstorm') {
    return <BoltIcon style={style} className={`shrink-0 ${className}`} />;
  }
  if (condition === 'rainy' || condition === 'cloudy') {
    return <CloudIcon style={style} className={`shrink-0 ${className}`} />;
  }
  if (condition === 'partly-cloudy') {
    if (isNight) {
      return <MoonIcon style={style} className={`shrink-0 ${className}`} />;
    }
    return <SunIcon style={style} className={`shrink-0 ${className}`} />;
  }
  return isNight ? (
    <MoonIcon style={style} className={`shrink-0 ${className}`} />
  ) : (
    <SunIcon style={style} className={`shrink-0 ${className}`} />
  );
};
