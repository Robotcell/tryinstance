import { useMessages } from 'next-intl';
import en from '../../locales/en.json';

export function useBioLinkErrorMessages() {
  const messages = useMessages();
  return { ...en.bioLinks.errors, ...messages.bioLinks?.errors };
}
