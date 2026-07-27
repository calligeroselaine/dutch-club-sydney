import { put } from '@vercel/blob';

// The browser sends the already-resized image as a raw binary body, so we
// turn off Vercel's automatic body parsing and hand the raw stream straight
// to Blob storage.
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', ['POST']);
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const requestedName = (request.query.filename || '').toString();
    const filename = requestedName || ('event-' + Date.now() + '.jpg');

    const blob = await put('event-photos/' + filename, request, {
      access: 'public',
      addRandomSuffix: true,
    });

    return response.status(200).json({ url: blob.url });
  } catch (err) {
    console.error('upload api error:', err);
    return response.status(500).json({ error: 'Could not upload the photo.' });
  }
}
