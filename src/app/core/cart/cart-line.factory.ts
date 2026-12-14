import type { BeanSize, Product } from '@core/api/catalog.models';
import type { Box } from '@core/api/catalog.models';
import type { CartLine, Grind } from '@core/api/commerce.models';

/** Factory: a cart line's identity is derived, so the same bean/size merges. */
export function createCartLine(input: Omit<CartLine, 'id'>): CartLine {
  const variant = [input.size, input.grind].filter(Boolean).join(':');
  return { ...input, id: `${input.kind}:${input.refId}:${variant}` };
}

export function lineFromProduct(product: Product, size: BeanSize, grind: Grind): CartLine | null {
  const variant = product.variants.find((item) => item.size === size);
  if (!variant) {
    return null;
  }
  return createCartLine({
    kind: 'bean',
    refId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    size,
    grind,
    unitPriceEgp: variant.priceEgp,
    qty: 1,
  });
}

export function lineFromBox(box: Box): CartLine {
  return createCartLine({
    kind: 'box',
    refId: box.id,
    slug: box.slug,
    name: box.name,
    image: box.image,
    unitPriceEgp: box.priceEgp,
    qty: 1,
  });
}
