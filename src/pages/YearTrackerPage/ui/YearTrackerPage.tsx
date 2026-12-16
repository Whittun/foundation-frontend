import { useMeQuery } from '@/features/Auth';
import { YearTracker } from '@/features/YearTracker';
import { AppLayout } from '@/widgets/AppLayout';
import { Link } from 'react-router-dom';
import s from './YearTrackerPage.module.css';

export const YearTrackerPage = () => {
  const {
    data: user,
    isFetching,
    isSuccess,
  } = useMeQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (isFetching) {
    return <p role="status">Loading Year Tracker…</p>;
  }

  if (isSuccess && user) {
    return (
      <AppLayout>
        <YearTracker />
      </AppLayout>
    );
  }

  return (
    <main className={s.preview}>
      <header className={s.header}>
        <div>
          <h1>Year Tracker</h1>
          <p>Read-only preview with sample ratings.</p>
        </div>
        <Link className={s.signIn} to="/login">
          Sign in
        </Link>
      </header>
      <YearTracker preview />
    </main>
  );
};
