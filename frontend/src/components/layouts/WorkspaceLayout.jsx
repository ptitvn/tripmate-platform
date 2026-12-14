'use client';
import { createContext, useContext } from 'react';
import UserSidebar from '@/components/navigation/UserSidebar';
import WorkspaceTopbar from '@/components/navigation/WorkspaceTopbar';

const InsideWorkspaceContext = createContext(false);

export default function WorkspaceLayout({ title, children }) {
  const alreadyInside = useContext(InsideWorkspaceContext);
  if (alreadyInside) {
    return <>{children}</>;
  }

  return (
    <InsideWorkspaceContext.Provider value={true}>
      <div className="bg-background text-on-background font-body antialiased min-h-screen flex">
        <UserSidebar />
        <div className="flex-1 min-w-0 flex flex-col">
          <WorkspaceTopbar title={title} />
          <div className="flex-1 min-w-0 flex flex-col">{children}</div>
        </div>
      </div>
    </InsideWorkspaceContext.Provider>
  );
}
