// Единый общий Input проекта (AlignUI compound, один размер lg).
// Использование:
//   <Input.Root><Input.Wrapper><Input.Input .../></Input.Wrapper></Input.Root>
import {
  Root,
  Wrapper,
  Input as InputEl,
  Icon,
  Affix,
  InlineAffix,
} from "./Input";

export const Input = {
  Root,
  Wrapper,
  Input: InputEl,
  Icon,
  Affix,
  InlineAffix,
};

export { inputVariants } from "./Input";
