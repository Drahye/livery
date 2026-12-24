import type { Locale } from '@tensorpass/aiconnect-react/parts';
import { LOCALES } from '../preview/samples.ts';
import type { View } from '../preview/Stage.tsx';
import type { Screen } from '../theme/audit.ts';
import { Choice } from './fields.tsx';

const SCREENS: { id: Screen; label: string }[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'answering', label: 'Answering' },
  { id: 'approval', label: 'Ordering' },
  { id: 'problem', label: 'Error' },
];

const VIEWS: { id: View; label: string }[] = [
  { id: 'computer', label: 'Computer' },
  { id: 'phone', label: 'Phone' },
];

interface StageBarProps {
  screen: Screen;
  view: View;
  locale: Locale;
  onScreen: (screen: Screen) => void;
  onView: (view: View) => void;
  onLocale: (locale: Locale) => void;
}

export function StageBar({ screen, view, locale, onScreen, onView, onLocale }: StageBarProps) {
  return (
    <div className="stage-bar">
      <Choice legend="Show the chat" options={SCREENS} value={screen} onChange={onScreen} />
      <Choice legend="Show it on" options={VIEWS} value={view} onChange={onView} />
      <select aria-label="Preview language" value={locale}
        onChange={(event) => onLocale(event.target.value as Locale)}>
        {LOCALES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
  );
}
