import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it } from 'vitest';
import en from '../../locales/en.json';
import { useBioLinkErrorMessages } from './useBioLinkErrorMessages';

function ErrorMessages() {
  const { copyLink, exportSvg } = useBioLinkErrorMessages();
  return <p>{copyLink} {exportSvg}</p>;
}

it('keeps translated errors and falls back for messages missing from a locale', () => {
  const html = renderToStaticMarkup(
    <NextIntlClientProvider locale="de" timeZone="UTC" messages={{ bioLinks: { errors: { copyLink: 'Kopieren fehlgeschlagen.' } } }}>
      <ErrorMessages />
    </NextIntlClientProvider>
  );
  expect(html).toContain('Kopieren fehlgeschlagen.');
  expect(html).toContain(en.bioLinks.errors.exportSvg);
});
