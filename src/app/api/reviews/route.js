import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getReviewsList, saveReviewsList } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  const includeHidden = searchParams.get('includeHidden') === '1' && isAdminAuthenticated();
  const allReviews = await getReviewsList();

  const visibleReviews = includeHidden ? allReviews : allReviews.filter((r) => !r.hidden);

  if (productId) {
    return NextResponse.json(visibleReviews.filter((r) => r.productId === productId));
  }

  return NextResponse.json(visibleReviews);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const reviews = await getReviewsList();

    if (!body.productId || !body.userName || !body.rating) {
      return NextResponse.json({ error: 'Missing required review fields' }, { status: 400 });
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      productId: body.productId,
      userName: body.userName.trim(),
      userLocation: body.userLocation?.trim() || 'Verified Buyer, India',
      rating: Number(body.rating) || 5,
      date: 'Just now',
      title: body.title?.trim() || 'Loved the quality!',
      comment: body.comment?.trim() || '',
      userPhoto: body.userPhoto || '',
      verified: true,
      hidden: false,
    };

    reviews.unshift(newReview);
    await saveReviewsList(reviews);

    return NextResponse.json({ success: true, review: newReview });
  } catch (error) {
    console.error('Error adding review:', error);
    return NextResponse.json({ error: 'Failed to save review' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Review ID required' }, { status: 400 });
    }
    const reviews = await getReviewsList();
    const idx = reviews.findIndex((r) => r.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    reviews[idx] = {
      ...reviews[idx],
      ...(body.hidden !== undefined ? { hidden: Boolean(body.hidden) } : {}),
    };
    await saveReviewsList(reviews);

    return NextResponse.json({ success: true, review: reviews[idx] });
  } catch (error) {
    console.error('Error updating review:', error);
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Review ID required' }, { status: 400 });
    }

    const reviews = await getReviewsList();
    const updated = reviews.filter((r) => r.id !== id);
    await saveReviewsList(updated);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}
