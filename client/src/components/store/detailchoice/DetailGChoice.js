import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 두피 케어 세트 (2종)',
    description: '특별한 두피 케어로 건강한 머릿결 완성',
    regular: '52,800원',
    sale: '36,900원',
    discount: '30%',
};

export default function DetailGChoice() {
  return <ProductChoice product={product} />;
}
