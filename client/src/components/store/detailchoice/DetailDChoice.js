import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 헤어 모이스처 세럼 70ml',
    description: '건강하고 화려한 머릿결을 위한 완벽한 선택',
    regular: '19,900원',
    sale: '15,900원',
    discount: '20%',
};

export default function DetailDChoice() {
  return <ProductChoice product={product} />;
}
