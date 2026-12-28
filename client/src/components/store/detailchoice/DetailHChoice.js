import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 감사 세트 (3종)',
    description: '소중한 사람에게 감사의 마음을 전하는 특별한 세트',
    regular: '71,700원',
    sale: '53,000원',
    discount: '26%',
};

export default function DetailHChoice() {
  return <ProductChoice product={product} />;
}
