import { handleUpload } from '@vercel/blob/client';
import { blobToken, blobVarNames } from './_token.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({
      blobStoreConnected: !!blobToken(),
      blobVariablesFound: blobVarNames(),
      adminPasswordSet: !!process.env.ADMIN_PASSWORD
    });
  }
  try {
    if (!blobToken()) throw new Error('Blob store is not connected to this project');
    const json = await handleUpload({
      body: req.body,
      request: req,
      token: blobToken(),
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!process.env.ADMIN_PASSWORD || clientPayload !== process.env.ADMIN_PASSWORD) {
          throw new Error('Wrong password');
        }
        return {
          allowedContentTypes: ['image/*', 'video/*'],
          addRandomSuffix: true,
          maximumSizeInBytes: 500 * 1024 * 1024
        };
      },
      onUploadCompleted: async () => {}
    });
    res.status(200).json(json);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}
