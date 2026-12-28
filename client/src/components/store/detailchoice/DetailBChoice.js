import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 두피케어 트리트먼트 720ml',
    description: '깊은 영양과 보습으로 두피 케어 완성',
    regular: '26,900원',
    sale: '19,900원',
    discount: '26%',
};

export default function DetailBChoice() {
  return <ProductChoice product={product} />;
}
