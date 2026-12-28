import * as React from 'react';

const icon = (path: string) =>
  function Icon(): React.ReactElement {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    );
  };

export const PlayIcon = icon('M8 5.3v13.4a1 1 0 0 0 1.53.85l10.6-6.7a1 1 0 0 0 0-1.7L9.53 4.45A1 1 0 0 0 8 5.3Z');
export const PauseIcon = icon('M7.5 5h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm7 0h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z');
export const PreviousIcon = icon('M6 5a1 1 0 0 1 1 1v12a1 1 0 1 1-2 0V6a1 1 0 0 1 1-1Zm13 1.3v11.4a1 1 0 0 1-1.54.84l-8.8-5.7a1 1 0 0 1 0-1.68l8.8-5.7A1 1 0 0 1 19 6.3Z');
export const NextIcon = icon('M18 5a1 1 0 0 0-1 1v12a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1ZM5 6.3v11.4a1 1 0 0 0 1.54.84l8.8-5.7a1 1 0 0 0 0-1.68l-8.8-5.7A1 1 0 0 0 5 6.3Z');
