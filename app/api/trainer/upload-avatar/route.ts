import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { createRouteClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getR2Client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return null;

  return {
    bucket,
    client: new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
}

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createRouteClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id) {
      return NextResponse.json(
        { error: 'Please sign in to upload your trainer photo.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, or WebP images are supported.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be 5 MB or smaller.' },
        { status: 400 }
      );
    }

    const r2 = getR2Client();
    if (!r2) {
      return NextResponse.json(
        { error: 'Media storage is not configured on the server.' },
        { status: 500 }
      );
    }

    const fileName = `trainer_avatar_${user.id.replace(/[^a-zA-Z0-9-]/g, '')}_${Date.now()}.${ext}`;
    const key = `social/${fileName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await r2.client.send(
      new PutObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        Body: buffer,
        ContentType: file.type,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    const avatarUrl = `/api/social/media/${fileName}`;

    // Persist on public.users (uses profile_pic_url) & public.profiles (uses avatar_url)
    const admin = getAdminSupabase();
    if (admin) {
      const { error: usersUpdateErr } = await admin
        .from('users')
        .update({ profile_pic_url: avatarUrl })
        .eq('id', user.id);

      if (usersUpdateErr) {
        console.error('[POST /api/trainer/upload-avatar] users update error:', usersUpdateErr);
      }

      const { data: existingProfile } = await admin
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      if (existingProfile) {
        await admin
          .from('profiles')
          .update({ avatar_url: avatarUrl })
          .eq('id', user.id);
      }
    }

    return NextResponse.json({ ok: true, avatarUrl });
  } catch (err: any) {
    console.error('[POST /api/trainer/upload-avatar]', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to upload profile photo.' },
      { status: 500 }
    );
  }
}
