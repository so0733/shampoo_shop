import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 스타일링 포마드',
    description: '완벽한 스타일링을 위한 필수 아이템',
    regular: '18,900원',
    sale: '16,400원',
    discount: '13%',
};

export default function DetailFChoice() {
  return <ProductChoice product={product} />;
}
