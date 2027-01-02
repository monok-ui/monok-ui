import '@monok-ui/liquid-glass/styles.css';
import { Composer, Conversation, Markdown, Message } from '@monok-ui/liquid-glass/react';
import { PREPARED, SOURCES, useChat } from './engine';

export function GlassChat({ mode, scene }: { mode: 'light' | 'dark'; scene: string | null }) {
  const chat = useChat(scene === 'long' ? PREPARED : []);
  const dark = mode === 'dark';
  return (
    <div
      className="mk-glass"
      data-theme={mode}
      style={{ height: '100%', background: dark ? 'linear-gradient(160deg,#10131c,#1b1a2b 60%,#122430)' : 'linear-gradient(160deg,#f4f6fb,#eef0fa 55%,#e9f4f6)' }}
    >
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
