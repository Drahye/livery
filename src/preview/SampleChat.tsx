// A conversation at a chosen moment, drawn with AI Connect's own parts. The frame around them (header, question
// bubble, error) is not exported by the package, so it is written here with the package's class names.

import { useRef, useState } from 'react';
import { builtInFailureMessages, builtInModuleMessages } from '@tensorpass/aiconnect-react';
import { Composer, PartsProvider, TurnBody } from '@tensorpass/aiconnect-react/parts';
import type { ChatTurn, Locale, ToolActivity } from '@tensorpass/aiconnect-react/parts';
import type { Screen } from '../theme/audit.ts';
import { SAMPLES } from './samples.ts';
import type { Sample } from './samples.ts';

export type SampleScreen = Exclude<Screen, 'welcome'>;

const SEARCH: ToolActivity = {
  call: { id: 'search', name: 'search_books', arguments: { mood: 'calm', pages: 300 } },
  result: '3 books',
};
const STOCK: ToolActivity = {
  call: { id: 'stock', name: 'check_stock', arguments: { branch: 'Lagos' } },
  result: null,
};

function startingTurn(screen: SampleScreen, sample: Sample): ChatTurn {
  if (screen === 'approval') {
    return {
      question: sample.orderQuestion,
      answer: sample.orderIntro,
      tools: [{
        call: { id: 'order', name: 'place_order', arguments: { book: sample.book, copies: 1, price: '€12.90' } },
        result: null,
        approval: { status: 'pending', offersKind: true },
      }],
    };
  }
  return {
    question: sample.question,
    answer: screen === 'answering' ? sample.answer : '',
    tools: screen === 'answering' ? [SEARCH, STOCK] : [SEARCH],
  };
}

const limitReached = (locale: Locale) => builtInFailureMessages[locale].codes.account_limit
  .replaceAll('{account}', 'Claude').replaceAll('{wallet}', 'AI Wallet');

function Header({ title, locale, live }: { title: string; locale: Locale; live: boolean }) {
  const copy = builtInModuleMessages[locale];
  return (
    <header className="aic-head">
      <div className="aic-head-text">
        <h3 className="aic-head-title">{title}</h3>
        <div className="aic-account" data-live={live || undefined}>
          <span className="aic-keycard" aria-hidden="true" />
          <span className="aic-account-name"><span>{copy.answersWith}</span> <b>Claude</b></span>
          <span className="aic-account-model">Sonnet</span>
        </div>
      </div>
      <span className="aic-round" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
      </span>
    </header>
  );
}

export function SampleChat({ screen, locale }: { screen: SampleScreen; locale: Locale }) {
  const sample = SAMPLES[locale];
  const copy = builtInModuleMessages[locale];
  const [turns, setTurns] = useState(() => [startingTurn(screen, sample)]);
  const [failed, setFailed] = useState(screen === 'problem');
  const [live, setLive] = useState(screen !== 'problem');
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  const ask = (question: string) => {
    setLive(false);
    setFailed(false);
    setTurns((all) => [...all, { question, answer: sample.reply, tools: [] }]);
  };

  // Approve and Decline work, so the settled states can be looked at too.
  const settle = (approved: boolean) => {
    setLive(false);
    setTurns(([first, ...rest]) => [{
      ...first!,
      answer: approved ? sample.orderDone : sample.orderIntro,
      tools: first!.tools.map((tool) => ({
        ...tool, result: approved ? 'ok' : null, approval: { status: approved ? 'approved' : 'declined' },
      })),
    }, ...rest]);
  };

  const labels = { search_books: sample.search, place_order: sample.order };
  return (
    <PartsProvider locale={locale} className="aic-inline">
      <Header title={sample.title} locale={locale} live={live} />
      <div className="aic-log" tabIndex={0} role="log" aria-label={sample.title}>
        <ol className="aic-turns">
          {turns.map((turn, index) => (
            <li key={index} className="aic-turn">
              <p className="aic-question" dir="auto">{turn.question}</p>
              <TurnBody live={live && index === turns.length - 1} stopped={false} attachments={[]}
                linkAllowed={() => false} view={{ toolLabels: labels }}
                turn={{
                  ...turn,
                  tools: turn.tools.map((tool) => (tool.approval?.status === 'pending'
                    ? { ...tool, decide: (answer) => settle(answer !== 'decline') } : tool)),
                }} />
            </li>
          ))}
        </ol>
        {failed ? (
          <div className="aic-error">
            <p>{limitReached(locale)}</p>
            <button type="button" className="aic-text-button" onClick={() => setFailed(false)}>{copy.retry}</button>
          </div>
        ) : null}
      </div>
      <Composer busy={live && screen === 'answering'} placeholder={copy.placeholder} onSend={ask}
        onStop={() => setLive(false)} fieldRef={fieldRef} />
    </PartsProvider>
  );
}
