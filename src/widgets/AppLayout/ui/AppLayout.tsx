import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { AppMenu } from '@/widgets/AppMenu';
import s from './AppLayout.module.css';

export const AppLayout = ({ children }: { children?: ReactNode }) => {
  return (
    <div className={s.root}>
      <aside className={s.aside}>
        <AppMenu />
      </aside>
      <main className={s.mainContent}>{children ?? <Outlet />}</main>
    </div>
  );
};
