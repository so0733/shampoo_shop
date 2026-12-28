import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 두피청정 헤어에센스 70ml',
    description: '깨끗하고 상쾌한 두피로 건강한 머리결을 위해',
    regular: '19,900원',
    sale: '15,900원',
    discount: '20%',
};

export default function DetailEChoice() {
  return <ProductChoice product={product} />;
}
