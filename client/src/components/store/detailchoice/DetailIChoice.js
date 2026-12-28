import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 종합 세트 (6종)',
    description: '모든 머리결 고민을 해결하는 완벽한 종합 세트',
    regular: '134,400원',
    sale: '94,000원',
    discount: '30%',
};

export default function DetailIChoice() {
  return <ProductChoice product={product} />;
}
