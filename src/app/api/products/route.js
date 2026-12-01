import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getProductsList, saveProductsList } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const products = await getProductsList();
  return NextResponse.json(products);
}

export async function POST(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const newProduct = await request.json();
    const products = await getProductsList();

    if (!newProduct.name || !newProduct.price) {
      return NextResponse.json({ error: 'Name and price are required' }, { status: 400 });
    }

    const stockQty =
      newProduct.stockQuantity !== undefined && newProduct.stockQuantity !== ''
        ? Math.max(0, Math.floor(Number(newProduct.stockQuantity) || 0))
        : newProduct.isSoldOut
        ? 0
        : 15;
    const soldOut = stockQty <= 0 || Boolean(newProduct.isSoldOut);

    const id = newProduct.id || `${newProduct.category || 'item'}-${Date.now()}`;
    const slug =
      newProduct.slug ||
      newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const productToSave = {
      id,
      slug,
      name: newProduct.name,
      category: newProduct.category || 'kurtis',
      price: Number(newProduct.price),
      originalPrice: Number(newProduct.originalPrice) || Number(newProduct.price),
      discountPercent:
        newProduct.originalPrice && Number(newProduct.originalPrice) > Number(newProduct.price)
          ? Math.round(
              ((Number(newProduct.originalPrice) - Number(newProduct.price)) /
                Number(newProduct.originalPrice)) *
                100
            )
          : 0,
      rating: Number(newProduct.rating) || 4.8,
      reviewsCount: Number(newProduct.reviewsCount) || 1,
      badge: newProduct.badge || '',
      stockQuantity: stockQty,
      isSoldOut: soldOut,
      isFeatured: Boolean(newProduct.isFeatured),
      isBestSeller: Boolean(newProduct.isBestSeller),
      isNewArrival: Boolean(newProduct.isNewArrival),
      mainImage:
        newProduct.mainImage ||
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
      hoverImage:
        newProduct.hoverImage ||
        newProduct.mainImage ||
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop',
      videoUrl: String(newProduct.videoUrl || '').trim(),
      images:
        Array.isArray(newProduct.images) && newProduct.images.length > 0
          ? newProduct.images.filter(Boolean).slice(0, 8)
          : [newProduct.mainImage].filter(Boolean),
      colors:
        Array.isArray(newProduct.colors) && newProduct.colors.length > 0
          ? newProduct.colors.map((c) => ({
              ...c,
              images: Array.isArray(c.images) ? c.images.filter(Boolean).slice(0, 8) : undefined,
            }))
          : [{ name: 'Black', hex: '#111111' }],
      sizes:
        Array.isArray(newProduct.sizes) && newProduct.sizes.length > 0
          ? newProduct.sizes
          : ['S', 'M', 'L', 'XL', '2XL'],
      description:
        newProduct.description ||
        'Handcrafted premium ethnic wear tailored with precision and breathable fabrics.',
      fabric: newProduct.fabric || '100% Breathable Pure Cotton',
      care: newProduct.care || 'Gentle machine wash cold with mild detergent.',
    };

    products.unshift(productToSave);
    await saveProductsList(products);

    return NextResponse.json({ success: true, product: productToSave });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const updatedData = await request.json();
    const products = await getProductsList();

    const index = products.findIndex((p) => p.id === updatedData.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const prev = products[index];
    const price = Number(updatedData.price ?? prev.price);
    const originalPrice = Number(updatedData.originalPrice) || price;
    const discountPercent =
      originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

    const hasStockField = updatedData.stockQuantity !== undefined && updatedData.stockQuantity !== '';
    let stockQuantity = hasStockField
      ? Math.max(0, Math.floor(Number(updatedData.stockQuantity) || 0))
      : typeof prev.stockQuantity === 'number'
      ? prev.stockQuantity
      : prev.isSoldOut
      ? 0
      : 15;
    let isSoldOut =
      updatedData.isSoldOut !== undefined ? Boolean(updatedData.isSoldOut) : Boolean(prev.isSoldOut);

    if (hasStockField && Number(updatedData.stockQuantity) !== prev.stockQuantity) {
      isSoldOut = stockQuantity <= 0;
    } else if (
      updatedData.isSoldOut !== undefined &&
      Boolean(updatedData.isSoldOut) !== Boolean(prev.isSoldOut)
    ) {
      if (!isSoldOut && stockQuantity <= 0) stockQuantity = 10;
    } else if (stockQuantity <= 0) {
      isSoldOut = true;
    }

    products[index] = {
      ...prev,
      ...updatedData,
      price,
      originalPrice,
      discountPercent,
      stockQuantity,
      isSoldOut,
      videoUrl:
        updatedData.videoUrl !== undefined
          ? String(updatedData.videoUrl || '').trim()
          : prev.videoUrl || '',
      images: Array.isArray(updatedData.images)
        ? updatedData.images.filter(Boolean).slice(0, 8)
        : prev.images,
    };

    await saveProductsList(products);
    return NextResponse.json({ success: true, product: products[index] });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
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
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    const products = await getProductsList();
    const filtered = products.filter((p) => p.id !== id);
    if (filtered.length === products.length) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await saveProductsList(filtered);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
