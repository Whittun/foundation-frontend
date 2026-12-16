import { getLocalDayKey } from '@/shared/lib';
import type { DayRating, YearMap } from '../model/types';

const sampleRatings: (DayRating | null)[] = [null, 4, 5, null, 3, 4, null, 2, null, 5, 3, 1, null];

export const getPreviewYearRatings = (year: number): YearMap => {
  const ratings: YearMap = {};
  const day = new Date();
  day.setFullYear(year, 0, 1);
  day.setHours(12, 0, 0, 0);

  for (let index = 0; day.getFullYear() === year; index++) {
    ratings[getLocalDayKey(day)] = sampleRatings[index % sampleRatings.length];
    day.setDate(day.getDate() + 1);
  }

  return ratings;
};
