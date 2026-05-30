import { SelectWrapper } from "./SelectWrapper";
import {
  Root,
  Content,
  Group,
  GroupLabel,
  Item,
  ItemIcon,
  Separator,
  Trigger,
  TriggerIcon,
  Value,
} from "./Select";

export const SelectBase = {
  Root,
  Content,
  Group,
  GroupLabel,
  Item,
  ItemIcon,
  Separator,
  Trigger,
  TriggerIcon,
  Value,
};

export const Select = Object.assign(SelectWrapper, SelectBase);
export { selectVariants } from "./Select";
