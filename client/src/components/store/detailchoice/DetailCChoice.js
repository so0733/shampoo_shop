import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 두피진정 헤어토닉 50ml',
    description: '민감한 두피를 진정시켜주는 특별한 케어',
    regular: '22,900원',
    sale: '17,400원',
    discount: '24%',
};

export default function DetailCChoice() {
  return <ProductChoice product={product} />;
}
