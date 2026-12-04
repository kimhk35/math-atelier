// 자동 판정을 손으로 고친 항목.
//   null  = 해당 없음(직각삼각형·세 정사각형을 칠하지 않는다)
//   객체  = 패널 0 의 역할 { right, a:[직각,끝], b:[직각,끝], c:[끝,끝], hypName, squares:{a,b,c} }
//   배열  = 패널별 역할(null 가능)
export const ROLE_OVERRIDES = {};
