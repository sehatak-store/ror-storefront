const paths = ['/ar/boxes','/en/boxes','/fr/build-box','/ar/shop/brazil-natural-chocolate','/en/shop','/ar/b2b','/fr/courses','/en/about','/ar/faq','/fr/contact','/ar/shipping','/en/returns','/fr/privacy','/ar/cart','/en/checkout','/fr/account'];
for (const path of paths) {
  const res = await fetch('http://localhost:4012' + path);
  const html = await res.text();
  const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? '';
  const text = html.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ');
  const bad = ['{{', 'transloco.', 'undefined', 'NaN'].filter((needle) => text.includes(needle));
  console.log(res.status, path, 'len=' + html.length, 'title=' + JSON.stringify(title), 'bad=' + JSON.stringify(bad));
}
