import * as React from 'react';

export interface CliInstallCardProps {
  title: string;
  posixCommand: string;
  powershellCommand: string;
  defaultShell?: 'posix' | 'powershell';
  className?: string;
}

export function CliInstallCard({
  title,
  posixCommand,
  powershellCommand,
  defaultShell = 'posix',
  className,
}: CliInstallCardProps): React.ReactElement {
  const [shell, setShell] = React.useState<'posix' | 'powershell'>(defaultShell);
  const cmd = shell === 'powershell' ? powershellCommand : posixCommand;

  return (
    <article className={['mk-cm-cli', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-cli-head">
        <span className="mk-cm-cli-title">{title}</span>
        <div role="tablist" aria-label="Shell" className="mk-cm-cli-tabs">
          <button
            type="button"
            role="tab"
            aria-selected={shell === 'posix'}
            className="mk-cm-cli-tab"
            onClick={() => setShell('posix')}
          >
            POSIX
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={shell === 'powershell'}
            className="mk-cm-cli-tab"
            onClick={() => setShell('powershell')}
          >
            PowerShell
          </button>
        </div>
      </header>
      <pre className="mk-cm-cli-code">
        <code>{cmd}</code>
      </pre>
    </article>
  );
}
