export async function transfer(token: string, raw: string, id?: string) {
  const headers = { Authorization: 'Bearer ' + token };
  if (id) {
    if (!/^[\w-]+$/.test(id)) throw Error('Invalid Drive ID');
    const r = await fetch(
      'https://www.googleapis.com/drive/v3/files/' + id + '?alt=media',
      { headers, signal: AbortSignal.timeout(25000), cache: 'no-store' },
    );
    if (!r.ok)
      throw Error(
        'Could not sync. Use the Google account that created this copy.',
      );
    if (Number(r.headers.get('content-length')) > 2700000)
      throw Error('Notebook too large.');
    const raw = await r.text();
    if (raw.length > 2700000) throw Error('Notebook too large.');
    return raw;
  }
  const boundary = 'lab' + crypto.randomUUID();
  const metadata = JSON.stringify({
    name: 'Research-' + Date.now() + '.ipynb',
    mimeType: 'application/vnd.google.colaboratory',
  });
  const body = [
    '--' + boundary,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    '--' + boundary,
    'Content-Type: application/x-ipynb+json',
    '',
    raw,
    '--' + boundary + '--',
    '',
  ].join('\r\n');
  const r = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      signal: AbortSignal.timeout(25000),
      headers: {
        ...headers,
        'Content-Type': 'multipart/related; boundary=' + boundary,
      },
      body,
    },
  );
  if (!r.ok) throw Error('Drive copy failed. Check Drive API configuration.');
  return (await r.json()).id as string;
}
