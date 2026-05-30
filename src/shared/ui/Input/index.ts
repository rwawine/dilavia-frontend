// Единый общий Input проекта (AlignUI compound, один размер lg).
// Использование:
//   <Input.Root><Input.Wrapper><Input.Input .../></Input.Wrapper></Input.Root>
import { InputWrapper } from "./InputWrapper";
import { Root, Wrapper, Input as InputEl, Icon, Affix, InlineAffix } from "./Input";

export const InputBase = { Root, Wrapper, Input: InputEl, Icon, Affix, InlineAffix };
export const Input = Object.assign(InputWrapper, InputBase);

export { inputVariants } from "./Input";
