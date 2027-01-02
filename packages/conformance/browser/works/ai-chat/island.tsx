import '@monok-ui/cozy-island/styles.css';
import { Fragment } from 'react';
import { Composer, Conversation, Markdown, Message, MessageActions, Reasoning, Sources, Suggestions, ToolCall } from '@monok-ui/cozy-island/react';
import { PREPARED, SOURCES, SUGGESTIONS, useChat, type Turn } from './engine';

export function IslandChat({ mode, scene }: { mode: 'light' | 'dark'; scene: string | null }) {
  const chat = useChat(scene === 'long' ? PREPARED : []);

  const answerOf = (turn: Turn, last: boolean) => {
    const answer = turn.versions[turn.shown]!;
    return (
      <Message
        key={turn.id}
        from="assistant"
        pending={answer.streaming && !answer.text && !answer.reasoning && !answer.tool}
        error={answer.error}
        onRetry={() => chat.again(turn.id)}
        actionsVisible={last}
        actions={
          answer.streaming ? undefined : (
            <MessageActions
              text={answer.text}
              onRegenerate={() => chat.again(turn.id)}
              defaultFeedback={null}
              disabled={chat.busy}
              branch={{ index: turn.shown, count: turn.versions.length, onChange: (version) => chat.show(turn.id, version) }}
            />
          )
        }
      >
        <Fragment key={turn.shown}>
          {answer.reasoning ? (
            <Reasoning streaming={answer.reasoning.streaming} duration={turn.id.startsWith('p') ? 6 : undefined}>
              <Markdown text={answer.reasoning.text} streaming={answer.reasoning.streaming} />
            </Reasoning>
          ) : null}
          {answer.tool ? (
            <ToolCall {...answer.tool} title="Look up the tides" onApprove={() => chat.decide(turn.id, true)} onDeny={() => chat.decide(turn.id, false)} />
          ) : null}
          {answer.text ? <Markdown text={answer.text} streaming={answer.streaming} sources={SOURCES} /> : null}
          {answer.text && !answer.streaming && !answer.error ? <Sources sources={SOURCES} /> : null}
        </Fragment>
      </Message>
    );
  };

  return (
    <div
      className="mk-island"
      data-theme={mode}
      style={{ height: '100%', background: 'var(--mk-island-bg-page)' }}
    >
      <Conversation
        busy={chat.busy}
        footer={
          <Composer
            attachable
            maxFiles={3}
            accept="image/*,.pdf,.txt"
            autoFocus
            busy={chat.busy}
            onStop={chat.stop}
            onSend={({ text, files }) => chat.send(text, files)}
            placeholder="Ask about the sea"
          />
        }
      >
        {chat.turns.length === 0 ? <Suggestions items={SUGGESTIONS} onSelect={(text) => chat.send(text)} /> : null}
        {chat.turns.map((turn, i) =>
          turn.from === 'user' ? (
            <Message key={turn.id} from="user" onEdit={(text) => chat.edit(turn.id, text)} attachments={turn.files?.length ? <small>{turn.files.map((file) => file.name).join(', ')}</small> : undefined}>
              {turn.text}
            </Message>
          ) : (
            answerOf(turn, i === chat.turns.length - 1)
          )
        )}
      </Conversation>
    </div>
  );
}
