import { NextResponse } from 'next/server';
import path from 'path';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import {
  deleteMediaAsset,
  listMediaAssets,
  readMediaAsset,
  saveMediaAsset,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    // Admin listing of stored uploaded media assets
    if (searchParams.get('list') === '1') {
      if (!isAdminAuthenticated()) {
        return unauthorizedAdminResponse();
      }
      const items = await listMediaAssets();
      return NextResponse.json({ items });
    }

    const filename = path.basename(searchParams.get('file') || '');
    if (!filename) {
      return NextResponse.json({ error: 'Missing file name' }, { status: 400 });
    }

    const asset = await readMediaAsset(filename);
    if (!asset) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = asset.mimeType || MIME_MAP[ext] || 'application/octet-stream';

    return new NextResponse(asset.buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch (err) {
    console.error('Upload GET error:', err);
    return NextResponse.json({ error: 'Failed to serve file' }, { status: 500 });
  }
}

export async function POST(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length > 25 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds 25MB limit' }, { status: 400 });
    }

    const safeName = (file.name || 'media.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueName = `${Date.now()}_${safeName}`;
    const ext = path.extname(safeName).toLowerCase();
    const mimeType = file.type || MIME_MAP[ext] || 'application/octet-stream';

    const saved = await saveMediaAsset({
      filename: uniqueName,
      mimeType,
      buffer,
    });

    return NextResponse.json({
      success: true,
      url: saved.url,
      filename: saved.filename,
      provider: saved.provider,
    });
  } catch (err) {
    console.error('Upload POST error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const { searchParams } = new URL(request.url);
    const filename = path.basename(searchParams.get('file') || '');
    if (!filename) {
      return NextResponse.json({ error: 'Missing file name' }, { status: 400 });
    }
    const deleted = await deleteMediaAsset(filename);
    return NextResponse.json({ success: deleted });
  } catch (err) {
    console.error('Upload DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 });
  }
}
