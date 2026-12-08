declare module "@eval-candidate" {
  import type { ComponentType } from "react";

  export interface EvalTaskProps {
    locale?: "en" | "ko";
  }

  export const Task1SettingsForm: ComponentType<EvalTaskProps>;
  export const Task2StaffQueue: ComponentType<EvalTaskProps>;
  export const Task3ConfirmDelete: ComponentType<EvalTaskProps>;
  export const Task4StateViews: ComponentType<EvalTaskProps>;
  export const Task5AppShell: ComponentType<EvalTaskProps>;
}
