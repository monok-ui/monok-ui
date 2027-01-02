import '@monok-ui/cozy-island/styles.css';
import { Composer, Conversation, Markdown, Message } from '@monok-ui/cozy-island/react';
import { PREPARED, SOURCES, useChat } from './engine';

export function IslandChat({ mode, scene }: { mode: 'light' | 'dark'; scene: string | null }) {
  const chat = useChat(scene === 'long' ? PREPARED : []);
  return (
    <div className="mk-island" data-theme={mode} style={{ height: '100%', background: 'var(--mk-island-bg-page)' }}>
      <Conversation busy={chat.busy} footer={<Composer attachable maxFiles={3} accept="image/*,.pdf,.txt" autoFocus busy={chat.busy} onStop={chat.stop} onSend={({ text, files }) => chat.send(text, files)} placeholder="Ask about the sea" />}>
        {chat.turns.map((turn) => {
          if (turn.from === 'user') return <Message key={turn.id} from="user" onEdit={(text) => chat.edit(turn.id, text)}>{turn.text}</Message>;
          const answer = turn.versions[turn.shown]!;
          return (
            <Message key={turn.id} from="assistant" pending={answer.streaming && !answer.text} error={answer.error} onRetry={() => chat.again(turn.id)}>
              {answer.text ? <Markdown text={answer.text} streaming={answer.streaming} sources={SOURCES} /> : null}
            </Message>
          );
        })}
      </Conversation>
    </div>
  );
}
