import {
  useDeleteDayRatingMutation,
  useGetYearRatingsQuery,
  useSetDayRatingMutation,
} from '@/features/YearTracker/api/dayRatingsApi';
import { monthsNames, weekDays } from '@/features/YearTracker/lib/consts';
import { getCalendarMonths } from '@/features/YearTracker/lib/getCalendarMonths';
import { getPreviewYearRatings } from '@/features/YearTracker/lib/getPreviewYearRatings';
import type { DayRating } from '@/features/YearTracker/model/types';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';
import { DayNoteModal } from '../DayNoteModal';
import { DayPopover } from '../DayPopover/DayPopover';
import s from './YearTracker.module.css';

export const YearTracker = ({ preview = false }: { preview?: boolean }) => {
  const [currentYear, setCurrentYear] = React.useState(new Date().getFullYear());

  const {
    data: savedRatings,
    isLoading,
    isError,
  } = useGetYearRatingsQuery(currentYear, {
    skip: preview,
  });
  const data = preview ? getPreviewYearRatings(currentYear) : savedRatings;
  const [setDayRating] = useSetDayRatingMutation();
  const [deleteDayRating] = useDeleteDayRatingMutation();

  const [activeDate, setActiveDate] = React.useState<string | null>(null);
  const [isNoteModalOpen, setIsNoteModalOpen] = React.useState(false);

  const popoverRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (preview) return;

    const handleClick = (event: MouseEvent) => {
      const popoverRefCurrent = popoverRef.current;
      const eventTarget = event.target;

      if (popoverRefCurrent === null) {
        return;
      }

      if (!(eventTarget instanceof Node)) {
        return;
      }

      if (!popoverRefCurrent.contains(eventTarget) && activeDate !== null) {
        setActiveDate(null);
      }
    };

    document.addEventListener('click', handleClick);

    return () => document.removeEventListener('click', handleClick);
  }, [activeDate, preview]);

  if (isError) {
    return <div>error!</div>;
  }

  if (isLoading) {
    return <div>loading...</div>;
  }

  if (!data) {
    return null;
  }

  const months = getCalendarMonths(data);

  const toggleActiveDate = (date: string) => {
    if (date === activeDate) {
      setActiveDate(null);
      return;
    }

    setActiveDate(date);
  };

  const handlePickRating = (ratingVariant: DayRating) => {
    if (activeDate === null) return;

    setDayRating({
      date: activeDate,
      rating: ratingVariant,
    });
  };

  const handleRemoveRating = () => {
    if (activeDate === null) return;

    deleteDayRating({ date: activeDate });
  };

  const handleOpenNoteModal = () => {
    setIsNoteModalOpen(true);
  };

  const handleCloseNoteModal = () => {
    setIsNoteModalOpen(false);
  };

  const handleCurrentYear = (direction: 'back' | 'next') => {
    if (direction === 'next') {
      setCurrentYear((prevYear) => {
        return prevYear + 1;
      });
    }

    if (direction === 'back') {
      setCurrentYear((prevYear) => {
        return prevYear - 1;
      });
    }
  };

  return (
    <React.Fragment>
      <div className={s.yearPicker}>
        <button
          className={s.yearControl}
          type="button"
          aria-label="Previous year"
          onClick={() => handleCurrentYear('back')}
        >
          <ChevronLeft />
        </button>
        {currentYear}
        <button
          className={s.yearControl}
          type="button"
          aria-label="Next year"
          onClick={() => handleCurrentYear('next')}
        >
          <ChevronRight />
        </button>
      </div>
      <div className={clsx(s.year, preview && s.previewYear)}>
        {months.map((month, index) => {
          return (
            <div key={monthsNames[index]} className={s.month}>
              <h2 className={s.monthName}>{monthsNames[index]}</h2>
              <div className={s.weekDays}>
                {weekDays.map((weekDay) => {
                  return (
                    <div key={weekDay} className={s.weekDay}>
                      {weekDay}
                    </div>
                  );
                })}
              </div>
              <div className={s.daysGreed}>
                {month.map((date, index) => {
                  if (date === null) {
                    return (
                      <div key={index} className={clsx(s.day, s.emptyDay)}>
                        <span></span>
                      </div>
                    );
                  }

                  const [, , day] = date.split('-');
                  const rating = data[date];

                  return (
                    <div
                      key={date}
                      className={clsx(
                        s.day,
                        rating !== null && s[`rating-${rating}`],
                        activeDate === date && s.activeDay,
                      )}
                      title={preview && rating !== null ? `${date}: ${rating}/5` : undefined}
                      onClick={
                        preview
                          ? undefined
                          : (event) => {
                              event.stopPropagation();
                              toggleActiveDate(date);
                            }
                      }
                    >
                      {activeDate === date && (
                        <div ref={popoverRef} onClick={(event) => event.stopPropagation()}>
                          <DayPopover
                            removeRating={handleRemoveRating}
                            addRating={handlePickRating}
                            openNote={handleOpenNoteModal}
                          />
                        </div>
                      )}
                      <span>{day}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {!preview && (
        <DayNoteModal date={activeDate} isOpen={isNoteModalOpen} onClose={handleCloseNoteModal} />
      )}
    </React.Fragment>
  );
};
