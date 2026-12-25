export type StyleValue = string | number;

export interface IRStyleBlock {
  [prop: string]: StyleValue | Record<string, StyleValue> | undefined;
  $web?: Record<string, StyleValue>;
  $rn?: Record<string, StyleValue>;
}

export interface ComponentRecipe {
  scope: string;
  parts: Record<string, IRStyleBlock>;
  variants?: Record<string, Record<string, Record<string, IRStyleBlock>>>;
  states?: Record<string, Record<string, IRStyleBlock>>;
}

export interface SplitNativeStyle {
  containerStyle: Record<string, string | number | object>;
  textStyle: Record<string, string | number>;
}
